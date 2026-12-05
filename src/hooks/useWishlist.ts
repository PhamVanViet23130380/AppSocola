import { useEffect, useState } from "react";

const STORAGE_KEY = "chocoluxe-wishlist";
const UPDATE_EVENT = "chocoluxe-wishlist-updated";

function readWishlist(): number[] {
    try {
        const saved: unknown = JSON.parse(
            localStorage.getItem(STORAGE_KEY) ?? "[]"
        );

        return Array.isArray(saved)
            ? saved.filter((id): id is number => typeof id === "number")
            : [];
    } catch {
        return [];
    }
}

function useWishlist() {
    const [favoriteIds, setFavoriteIds] = useState(readWishlist);

    useEffect(() => {
        function syncWishlist() {
            setFavoriteIds(readWishlist());
        }

        window.addEventListener(UPDATE_EVENT, syncWishlist);
        return () => window.removeEventListener(UPDATE_EVENT, syncWishlist);
    }, []);

    function toggleFavorite(productId: number) {
        const currentIds = readWishlist();
        const nextIds = currentIds.includes(productId)
            ? currentIds.filter((id) => id !== productId)
            : [...currentIds, productId];

        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
        window.dispatchEvent(new Event(UPDATE_EVENT));
    }

    return { favoriteIds, toggleFavorite };
}

export default useWishlist;