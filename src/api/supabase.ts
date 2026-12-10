import { createClient } from "@supabase/supabase-js";

export const useSupabase = !import.meta.env.DEV;
const url = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "").trim();
const rememberKey = "chocoluxe-auth-remember";

export function setRememberSession(remember: boolean) {
    if (remember) sessionStorage.removeItem(rememberKey);
    else sessionStorage.setItem(rememberKey, "session");
}

const storage = {
    getItem(name: string) {
        return sessionStorage.getItem(rememberKey) === "session"
            ? sessionStorage.getItem(name) : localStorage.getItem(name);
    },
    setItem(name: string, value: string) {
        if (sessionStorage.getItem(rememberKey) === "session") {
            localStorage.removeItem(name);
            sessionStorage.setItem(name, value);
        } else {
            sessionStorage.removeItem(name);
            localStorage.setItem(name, value);
        }
    },
    removeItem(name: string) {
        sessionStorage.removeItem(name);
        localStorage.removeItem(name);
    }
};

const client = useSupabase && url && key.startsWith("sb_publishable_")
    ? createClient(url, key, { auth: { storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
    : null;

export function getSupabase() {
    if (!client) throw new Error("Chưa cấu hình Supabase URL và Publishable Key.");
    return client;
}

export async function callRpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
    const { data, error } = await getSupabase().rpc(name, args);
    if (error) throw new Error(error.message);
    return data as T;
}
