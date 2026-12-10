import { getProductById } from "../api/productApi";
import { checkProductStock } from "./stock";
import { apiRequest } from "../api/apiConfig";
import { getProductPrice } from "../utils/productPrice";
import type { Product } from "./products";
import { layCurrentUser } from "./users";

export const MAX_CART_QUANTITY = 99;

export type CartItem = {
    id: number;
    userId: number | string;
    productId: number;
    name: string;
    slug: string;
    image: string;
    price: number;
    originalPrice: number;
    weightGrams: number;
    quantity: number;
};

function currentCartUserId() {
    const user = layCurrentUser();
    if (!user) throw new Error("Vui lòng đăng nhập để sử dụng giỏ hàng.");
    return user.id;
}

function checkCartUser(userId: number | string) {
    if (layCurrentUser()?.id !== userId) {
        throw new Error("Tài khoản đã thay đổi. Vui lòng thử lại.");
    }
}

function checkQuantity(quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_CART_QUANTITY) {
        throw new Error("Số lượng mỗi sản phẩm trong giỏ hàng phải từ 1 đến 99.");
    }
}

async function cartRequest<T>(path: string, message: string, options?: RequestInit) {
    try {
        return await apiRequest<T>(`/cartItems${path}`, options);
    } catch {
        throw new Error(message);
    }
}

export async function getCartItems(userId: number | string) {
    checkCartUser(userId);
    const items = await cartRequest<CartItem[]>(
        `?userId=${encodeURIComponent(userId)}`,
        "Không thể tải giỏ hàng. Vui lòng kiểm tra kết nối API."
    );
    checkCartUser(userId);
    return items.filter((item) => item.userId === userId);
}

async function getOwnedItem(id: number, userId: number | string) {
    checkCartUser(userId);
    const item = await cartRequest<CartItem>(`/${id}`, "Không thể tải sản phẩm trong giỏ hàng.");
    checkCartUser(userId);
    if (item.userId !== userId) throw new Error("Không tìm thấy sản phẩm trong giỏ hàng của bạn.");
    return item;
}

async function patchQuantity(id: number, quantity: number, userId: number | string) {
    checkQuantity(quantity);
    checkCartUser(userId);
    const item = await cartRequest<CartItem>(`/${id}`, "Không thể cập nhật số lượng.", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
    });
    checkCartUser(userId);
    return item;
}

export async function addCartItem(product: Product, quantity: number) {
    const userId = currentCartUserId();
    checkQuantity(quantity);
    const items = await getCartItems(userId);
    const existing = items.find((item) => item.productId === product.id);

    const latestProduct = await getProductById(product.id);
    checkProductStock(latestProduct, (existing?.quantity ?? 0) + quantity);
    if (existing) return patchQuantity(existing.id, existing.quantity + quantity, userId);

    checkCartUser(userId);
    const item = await cartRequest<CartItem>("", "Không thể thêm sản phẩm vào giỏ hàng.", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            userId,
            productId: product.id,
            name: product.name,
            slug: product.slug,
            image: product.image,
            price: getProductPrice(product),
            originalPrice: product.price,
            weightGrams: product.weightGrams,
            quantity,
        }),
    });
    checkCartUser(userId);
    return item;
}

export async function updateCartQuantity(id: number, quantity: number) {
    const userId = currentCartUserId();
    checkQuantity(quantity);
    const item = await getOwnedItem(id, userId);
    if (quantity > item.quantity) {
        const product = await getProductById(item.productId);
        checkProductStock(product, quantity);
    }
    return patchQuantity(id, quantity, userId);
}

export async function deleteCartItem(id: number) {
    const userId = currentCartUserId();
    await getOwnedItem(id, userId);
    checkCartUser(userId);
    await cartRequest<void>(`/${id}`, "Không thể xóa sản phẩm khỏi giỏ hàng.", { method: "DELETE" });
    checkCartUser(userId);
    return id;
}
