import { apiRequest } from "../api/apiConfig";

export type WishlistItem = {
    id: number;
    userId: number;
    productId: number;
};

export function getWishlist(userId: number) {
    return apiRequest<WishlistItem[]>(`/wishlist?userId=${userId}`);
}

export function addWishlistItem(userId: number, productId: number) {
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