const configuredUrl = import.meta.env.VITE_API_URL?.trim();

export const API_BASE_URL = (configuredUrl || (import.meta.env.DEV ? "http://localhost:3000" : "")).replace(/\/+$/, "");

export async function apiFetch(url: string, options?: RequestInit): Promise<Response> {
    if (!API_BASE_URL) {
        throw new Error("Chưa cấu hình VITE_API_URL");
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
