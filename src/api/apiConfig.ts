const configuredUrl = import.meta.env.VITE_API_URL?.trim();
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim().replace(/\/+$/, "");
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "").trim();

export const API_BASE_URL = import.meta.env.DEV
    ? (configuredUrl || "http://localhost:3000").replace(/\/+$/, "")
    : "";

async function catalogFetch(path: string, options?: RequestInit): Promise<Response> {
    const request = new URL(path, "https://catalog.invalid");
    const match = request.pathname.match(/^\/(products|news|collections)(?:\/(\d+))?$/);

    if (request.origin !== "https://catalog.invalid" || !match || (options?.method || "GET").toUpperCase() !== "GET") {
        throw new Error("Chức năng này chưa được kết nối với API trực tuyến.");
    }

    if (!supabaseUrl || !supabaseKey.startsWith("sb_publishable_")) {
        throw new Error("Chưa cấu hình Supabase URL và Publishable Key.");
    }

    const endpoint = new URL(`${supabaseUrl}/rest/v1/${match[1]}`);
    endpoint.searchParams.set("select", "*");
    endpoint.searchParams.set("order", "id.asc");

    const slug = request.searchParams.get("slug");
    if (slug !== null) endpoint.searchParams.set("slug", `eq.${slug}`);
    if (match[2]) endpoint.searchParams.set("id", `eq.${match[2]}`);

    for (const name of request.searchParams.keys()) {
        if (name !== "slug") throw new Error("Bộ lọc API chưa được hỗ trợ.");
    }

    const headers = new Headers(options?.headers);
    headers.set("apikey", supabaseKey);
    headers.set("Accept", match[2] ? "application/vnd.pgrst.object+json" : "application/json");

    return fetch(endpoint.toString(), { ...options, headers });
}

export async function apiFetch(url: string, options?: RequestInit): Promise<Response> {
    if (!import.meta.env.DEV) {
        return catalogFetch(url, options);
    }
    return fetch(url, options);
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await apiFetch(`${API_BASE_URL}${path}`, options);

    if (!response.ok) {
        throw new Error("Không thể kết nối hoặc xử lý API");
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}
