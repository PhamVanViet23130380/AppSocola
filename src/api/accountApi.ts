import { API_BASE_URL } from "./apiConfig";

export const ADDRESSES_API = `${API_BASE_URL}/addresses`;

export function getAddressUrl(id: number | string): string {
    return `${ADDRESSES_API}/${encodeURIComponent(String(id))}`;
}
