import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router";
import type { Product } from "../types/product";
import { layCurrentUser } from "../api/authApi";
import { addToCart } from "../store/cartSlice";
import type { AppDispatch, RootState } from "../store/store";

export default function useAddToCart() {
    const dispatch = useDispatch<AppDispatch>();
    const { userId, status, saving } = useSelector((state: RootState) => state.cart);
    const location = useLocation();
    const navigate = useNavigate();

    async function addProduct(product: Product, quantity = 1) {
        const currentUser = layCurrentUser();
        if (!currentUser) {
            navigate("/login", {
                state: { from: location.pathname + location.search + location.hash },
            });
            return "";
        }

        if (status === "error") return "Không tải được giỏ hàng. Hãy mở giỏ và bấm Thử lại.";

        const result = await dispatch(addToCart({ product, quantity }));
        if (layCurrentUser()?.id !== currentUser.id) return "";
        if (addToCart.rejected.match(result)) {
            return result.meta.condition ? "" : result.error.message || "Không thể thêm sản phẩm vào giỏ hàng.";
        }
        return "";
    }

    const cartBusy = userId !== null && (status === "loading" || status === "idle" || saving);
    return { addProduct, cartBusy };
}
