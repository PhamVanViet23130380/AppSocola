import { API_BASE_URL } from "./apiConfig";

export const USERS_API = `${API_BASE_URL}/users`;

export function getUserUrl(id: number | string): string {
    return `${USERS_API}/${encodeURIComponent(String(id))}`;
}
