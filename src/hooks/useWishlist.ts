import { createContext, useContext } from "react";

type WishlistState = {
    favoriteIds: number[];
    toggleFavorite: (productId: number) => Promise<void>;
    wishlistLoading: boolean;
    wishlistError: string;
};

export const WishlistContext = createContext<WishlistState | null>(null);

function useWishlist() {
    const wishlist = useContext(WishlistContext);

    if (!wishlist) {
        throw new Error("useWishlist phải được dùng trong WishlistProvider.");
    }

    return wishlist;
}

export default useWishlist;