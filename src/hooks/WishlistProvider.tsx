import { recordProduct } from "../api/behaviorApi";
import {useEffect, useRef, useState, useSyncExternalStore, type ReactNode,} from "react";
import { useLocation, useNavigate } from "react-router";
import { layCurrentUser } from "../api/authApi";
import {
    getWishlist,
    addWishlistItem,
    removeWishlistItem,
    type WishlistItem,
} from "../api/wishlistApi";
import { WishlistContext } from "./useWishlist";
import NoticeModal from "../components/common/NoticeModal";

function subscribeToAuth(onChange: () => void) {
    window.addEventListener("auth-change", onChange);
    window.addEventListener("storage", onChange);

    return () => {
        window.removeEventListener("auth-change", onChange);
        window.removeEventListener("storage", onChange);
    };
}

function getUserId() {
    return layCurrentUser()?.id ?? null;
}

export default function WishlistProvider({ children }: { children: ReactNode }) {
    const userId = useSyncExternalStore(subscribeToAuth, getUserId);

    return (
        <AccountWishlist key={userId ?? "guest"} userId={userId}>
        {children}
        </AccountWishlist>
);
}

function AccountWishlist({userId, children,}: {
    userId: number | string | null;
    children: ReactNode;
}) {
    const [items, setItems] = useState<WishlistItem[] | null>(null);
    const [wishlistError, setWishlistError] = useState("");
    const [noticeMessage, setNoticeMessage] = useState("");
    const saving = useRef(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (userId === null) return;

        let active = true;

        getWishlist(userId)
            .then((data) => {
                if (active) setItems(data);
            })
            .catch(() => {
                if (active) setWishlistError("Không thể tải danh sách yêu thích.");
            });

        return () => {
            active = false;
        };
    }, [userId]);

    async function toggleFavorite(productId: number) {
        if (userId === null) {
            navigate("/login", {
                state: {
                    from: location.pathname + location.search + location.hash,
                },
            });
            return;
        }

        if (getUserId() !== userId || saving.current) return;

        if (!items) {
            if (wishlistError) setNoticeMessage(wishlistError);
            return;
        }

        saving.current = true;

        try {
            const existingItem = items.find((item) => item.productId === productId);

            if (existingItem) {
                await removeWishlistItem(existingItem.id);
                setItems((current) =>
                    current?.filter((item) => item.id !== existingItem.id) ?? null
                );
            } else {
                const newItem = await addWishlistItem(userId, productId);
                if (getUserId() === userId) recordProduct("favorite", productId);
                setItems((current) => [...(current ?? []), newItem]);
            }
        } catch {
            if (getUserId() === userId) {
                setNoticeMessage("Không thể cập nhật sản phẩm yêu thích. Vui lòng thử lại.");
            }
        } finally {
            saving.current = false;
        }
    }

    return (
        <WishlistContext.Provider value={{
        favoriteIds: items?.map((item) => item.productId) ?? [],
            toggleFavorite,
            wishlistLoading: userId !== null && items === null && !wishlistError,
            wishlistError,
    }}>
    {children}
    <NoticeModal
        open={noticeMessage !== ""}
        title="Không thể cập nhật yêu thích"
        message={noticeMessage}
        type="error"
        onClose={() => setNoticeMessage("")}
    />
    </WishlistContext.Provider>
);
}