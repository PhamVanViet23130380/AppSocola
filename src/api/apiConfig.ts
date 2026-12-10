import { getSupabase, useSupabase } from "./supabase";

const configuredUrl = import.meta.env.VITE_API_URL?.trim();
export const API_BASE_URL = useSupabase ? "" : (configuredUrl || "http://localhost:3000").replace(/\/+$/, "");

const rules: Record<string, { methods: string[]; filters: string[] }> = {
    products: { methods: ["GET"], filters: ["slug"] },
    news: { methods: ["GET"], filters: ["slug"] },
    collections: { methods: ["GET"], filters: [] },
    categories: { methods: ["GET"], filters: ["slug"] },
    profiles: { methods: ["GET", "PATCH"], filters: [] },
    addresses: { methods: ["GET", "POST", "PATCH", "DELETE"], filters: ["userId"] },
    cartItems: { methods: ["GET", "POST", "PATCH", "DELETE"], filters: ["userId"] },
    wishlist: { methods: ["GET", "POST", "DELETE"], filters: ["userId"] },
    orders: { methods: ["GET"], filters: ["userId"] },
    vouchers: { methods: ["GET"], filters: ["code"] },
    reviews: { methods: ["GET"], filters: ["userId", "productId"] },
    contact: { methods: ["POST"], filters: [] }
};

async function onlineFetch(path: string, options?: RequestInit): Promise<Response> {
    const request = new URL(path, "https://api.invalid");
    const match = request.pathname.match(/^\/([A-Za-z]+)(?:\/([A-Za-z0-9-]+))?$/);
    const method = (options?.method || "GET").toUpperCase();
    const table = match?.[1];
    const id = match?.[2];
    const rule = table && Object.hasOwn(rules, table) ? rules[table] : undefined;
    if (request.origin !== "https://api.invalid" || !table || !rule || !rule.methods.includes(method)) {
        throw new Error("Chức năng này không được phép gọi qua API trực tuyến.");
    }
    for (const name of request.searchParams.keys()) {
        if (!rule.filters.includes(name)) throw new Error("Bộ lọc API chưa được hỗ trợ.");
    }
    if ((method === "PATCH" || method === "DELETE") && !id) throw new Error("Thiếu mã bản ghi.");
    const source = getSupabase().from(table);
    const body = typeof options?.body === "string" ? JSON.parse(options.body) : undefined;
    if (table === "contact") {
        const { error } = await source.insert(body);
        return error ? Response.json({ message: error.message }, { status: 400 }) : new Response(null, { status: 204 });
    }
    let query = method === "GET" ? source.select("*")
        : method === "POST" ? source.insert(body).select("*")
        : method === "PATCH" ? source.update(body).select("*")
        : source.delete().select("*");
    if (id) query = query.eq("id", id);
    for (const [name, value] of request.searchParams) query = query.eq(name, value);
    if (method === "GET" && !id) query = query.order("id", { ascending: true });
    if (options?.signal) query = query.abortSignal(options.signal);
    const { data, error } = await (id || method === "POST" ? query.single() : query);
    if (error) return Response.json({ message: error.message }, { status: 400 });
    if (method === "DELETE") return new Response(null, { status: 204 });
    return Response.json(data);
}

export async function apiFetch(url: string, options?: RequestInit): Promise<Response> {
    return useSupabase ? onlineFetch(url, options) : fetch(url, options);
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await apiFetch(`${API_BASE_URL}${path}`, options);
    if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || "Không thể kết nối hoặc xử lý API");
    }
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
}
