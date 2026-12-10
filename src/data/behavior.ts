import { getSupabase, useSupabase } from "../api/supabase";
import { layCurrentUser } from "./users";
import { historyDays, historyLimit, validHistory, type Behavior, type BehaviorAction, type Category } from "../ai/personalization";

type State = { scope: string; enabled: boolean; events: Behavior[]; busy: boolean; error: string };
const initial: State = { scope: "", enabled: false, events: [], busy: true, error: "" };
let state = initial;
let revision = 0;
let queue = Promise.resolve();
const listeners = new Set<() => void>();
const scope = () => `${useSupabase ? "online" : "dev"}:${layCurrentUser()?.id ?? "guest"}`;
const key = (s: string) => `chocoluxe-behavior-v1:${s}`;
const account = () => useSupabase ? layCurrentUser()?.id ?? null : null;
const publish = (next: State) => { state = next; listeners.forEach(fn => fn()); };
const current = (s: string, r: number) => scope() === s && state.scope === s && revision === r;
const enqueue = (fn: () => Promise<void>) => { queue = queue.then(fn, fn).catch(() => {}); return queue; };
export const subscribeBehavior = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const getBehavior = () => state;

function readLocal(s: string) {
    const raw = localStorage.getItem(key(s));
    const data = raw ? JSON.parse(raw) : null;
    return { enabled: data?.enabled === true, events: validHistory(Array.isArray(data?.events) ? data.events : []) };
}
function saveLocal(s: string, enabled: boolean, events: Behavior[]) {
    localStorage.setItem(key(s), JSON.stringify({ enabled, events: validHistory(events) }));
}

async function readCloud(id: number | string) {
    const client = getSupabase();
    const setting = await client.from("recommendation_settings").select("enabled").eq("user_id", id).maybeSingle();
    if (setting.error) throw setting.error;
    if (!setting.data?.enabled) return { enabled: false, events: [] as Behavior[] };
    const result = await client.from("user_behaviors").select("id,action,product_id,category,created_at")
        .eq("user_id", id).gte("created_at", new Date(Date.now() - historyDays * 86400000).toISOString())
        .order("created_at", { ascending: false }).limit(historyLimit);
    if (result.error) throw result.error;
    return { enabled: true, events: validHistory(result.data as Behavior[]) };
}

export function refreshBehavior() {
    const s = scope(), id = account();
    if (state.scope !== s) {
        revision++;
        publish({ ...initial, scope: s });
    }
    const r = revision;
    return enqueue(async () => {
        if (!current(s, r)) return;
        try {
            const data = id === null ? readLocal(s) : await readCloud(id);
            if (current(s, r)) publish({ scope: s, ...data, busy: false, error: "" });
        } catch {
            if (current(s, r)) publish({ ...initial, scope: s, busy: false, error: "Không thể tải tùy chọn cá nhân hóa. Hãy thử lại." });
        }
    });
}

export function startBehavior() {
    const auth = () => { if (state.scope !== scope()) void refreshBehavior(); };
    const focus = () => { void refreshBehavior(); };
    const storage = (e: StorageEvent) => { if (e.key === key(scope()) || e.key === null) focus(); else auth(); };
    window.addEventListener("auth-change", auth);
    window.addEventListener("focus", focus);
    window.addEventListener("storage", storage);
    void refreshBehavior();
    return () => {
        window.removeEventListener("auth-change", auth);
        window.removeEventListener("focus", focus);
        window.removeEventListener("storage", storage);
    };
}

export function setPersonalization(enabled: boolean) {
    if (state.busy || state.scope !== scope()) return Promise.resolve();
    const s = scope(), id = account(), r = ++revision;
    publish({ ...state, busy: true, error: "" });
    return enqueue(async () => {
        if (!current(s, r)) return;
        try {
            if (id === null) {
                const data = readLocal(s);
                saveLocal(s, enabled, data.events);
                if (current(s, r)) publish({ scope: s, enabled, events: enabled ? data.events : [], busy: false, error: "" });
            } else {
                const client = getSupabase();
                const updated = await client.from("recommendation_settings").update({ enabled }).eq("user_id", id).select("enabled").maybeSingle();
                if (updated.error) throw updated.error;
                if (!updated.data) {
                    const inserted = await client.from("recommendation_settings").insert({ user_id: id, enabled });
                    if (inserted.error) throw inserted.error;
                }
                if (!current(s, r)) return;
                const data = await readCloud(id);
                if (current(s, r)) publish({ scope: s, ...data, busy: false, error: "" });
            }
        } catch {
            if (current(s, r)) publish({ ...initial, scope: s, busy: false, error: "Không thể lưu tùy chọn. Hãy thử lại." });
        }
    });
}

export function clearBehavior() {
    if (state.busy || state.scope !== scope()) return Promise.resolve();
    const s = scope(), id = account(), r = ++revision;
    publish({ ...state, busy: true, error: "" });
    return enqueue(async () => {
        if (!current(s, r)) return;
        try {
            if (id === null) saveLocal(s, readLocal(s).enabled, []);
            else {
                const result = await getSupabase().from("user_behaviors").delete().eq("user_id", id);
                if (result.error) throw result.error;
            }
            if (current(s, r)) publish({ ...state, events: [], busy: false, error: "" });
        } catch {
            if (current(s, r)) publish({ ...state, busy: false, error: "Không thể xóa lịch sử. Hãy thử lại." });
        }
    });
}

function record(action: BehaviorAction, product_id: number | null, category: Category | null, orderId?: number) {
    const s = scope(), id = account(), r = revision;
    if (state.scope !== s || !state.enabled || state.busy || state.error) return;
    void enqueue(async () => {
        if (!current(s, r) || !state.enabled || state.busy || state.error) return;
        const now = Date.now();
        const cooldown = action === "view" || action === "search" ? 600000 : 30000;
        const eventId = orderId !== undefined ? `purchase:${orderId}:${product_id}` : crypto.randomUUID();
        const duplicate = state.events.some(e => e.id === eventId || (action !== "purchase" && e.action === action && e.product_id === product_id && e.category === category && now - Date.parse(e.created_at) < cooldown));
        if (duplicate) return;
        const event: Behavior = { id: eventId, action, product_id, category, created_at: new Date(now).toISOString() };
        try {
            if (id === null) {
                const data = readLocal(s);
                if (!data.enabled) return;
                const events = validHistory([event, ...data.events.filter(e => e.id !== eventId)]);
                saveLocal(s, true, events);
                if (current(s, r)) publish({ ...state, events });
            } else {
                const { created_at: _created, ...row } = event;
                const result = await getSupabase().from("user_behaviors").insert({ ...row, user_id: id }).select("id,action,product_id,category,created_at").single();
                if (result.error?.code === "23505") return;
                if (result.error) throw result.error;
                if (current(s, r)) publish({ ...state, events: validHistory([result.data as Behavior, ...state.events]) });
            }
        } catch {
            if (current(s, r)) publish({ ...state, error: "Không thể lưu hành vi. Hãy tải lại tùy chọn cá nhân hóa." });
        }
    });
}

export function recordProduct(action: Exclude<BehaviorAction, "search">, productId: number, orderId?: number) {
    if (Number.isSafeInteger(productId) && productId > 0) record(action, productId, null, orderId);
}
export function recordSearch(category: Category) { record("search", null, category); }
