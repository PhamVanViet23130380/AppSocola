import type { WishlistItem } from "../types/wishlist";
export type { WishlistItem } from "../types/wishlist";
import { apiRequest } from "./apiConfig";

export function getWishlist(userId: number | string) {
    return apiRequest<WishlistItem[]>(`/wishlist?userId=${userId}`);
}

export function addWishlistItem(userId: number | string, productId: number) {
    return apiRequest<WishlistItem>("/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, productId }),
    });
}

export function removeWishlistItem(id: number) {
    return apiRequest<void>(`/wishlist/${id}`, {
        method: "DELETE",
    });
}