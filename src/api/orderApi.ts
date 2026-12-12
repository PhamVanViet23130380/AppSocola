import type { Order } from "../types/order";
export type { OrderItem, Order } from "../types/order";
import { recordProduct } from "./behaviorApi";
import { callRpc, useSupabase } from "./supabase";
import { changeOrderStock } from "./stockApi"
import { API_BASE_URL, apiRequest } from "./apiConfig"
import { layCurrentUser } from "./authApi"

function currentOrderUser() {
    const user = layCurrentUser()
    if (!user) throw new Error("Vui lòng đăng nhập.")
    return user.id
}

export async function getMyOrders(): Promise<Order[]> {
    const userId = currentOrderUser()
    const orders = await apiRequest<Order[]>(`/orders?userId=${encodeURIComponent(userId)}`)
    if (currentOrderUser() !== userId) throw new Error("Tài khoản đã thay đổi.")
    return orders.filter(order => order.userId === userId && Array.isArray(order.items))
}

export async function getMyOrder(id: string | number): Promise<Order> {
    const userId = currentOrderUser()
    const order = await apiRequest<Order>(`/orders/${encodeURIComponent(id)}`)
    if (currentOrderUser() !== userId || order.userId !== userId || !Array.isArray(order.items)) {
        throw new Error("Không tìm thấy đơn hàng của bạn.")
    }
    return order
}

export async function cancelMyOrder(id: number): Promise<Order> {
    if (useSupabase) {
        const order = await callRpc<Order>("chocoluxe_cancel", { order_id: id });
        window.dispatchEvent(new Event("stock-change"));
        return order;
    }
    const order = await getMyOrder(id)
    if (order.status !== "Chờ xác nhận") throw new Error("Chỉ được hủy đơn đang chờ xác nhận.")
    if (currentOrderUser() !== order.userId) throw new Error("Tài khoản đã thay đổi.")
    if (order.stockDeducted) await changeOrderStock(order.items, 1)
    try {
        if (currentOrderUser() !== order.userId) throw new Error("Tài khoản đã thay đổi.")
        return await apiRequest<Order>(`/orders/${encodeURIComponent(id)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "Đã hủy", stockDeducted: false })
        })
    } catch (err) {
        if (order.stockDeducted) {
            try {
                await changeOrderStock(order.items, -1)
            } catch {
                throw new Error("Không thể khôi phục tồn kho. Vui lòng kiểm tra dữ liệu đơn hàng.")
            }
        }
        throw err
    }
}

export async function createOrderWithStock(order: Omit<Order, "id">, cartIds?: number[], addressId?: number): Promise<Order> {
    if (useSupabase) {
        if (!cartIds?.length || !addressId) throw new Error("Thiếu giỏ hàng hoặc địa chỉ.");
        const result = await callRpc<Order>("chocoluxe_checkout", { cart_ids: cartIds, address_id: addressId, voucher_code: order.voucherCode || "", order_note: order.note, expected_total: order.total });
        window.dispatchEvent(new Event("stock-change"));
        return result;
    }
    if (currentOrderUser() !== order.userId) throw new Error("Tài khoản đã thay đổi.")
    await changeOrderStock(order.items, -1)
    try {
        if (currentOrderUser() !== order.userId) throw new Error("Tài khoản đã thay đổi.")
        return await createOrder({ ...order, stockDeducted: true })
    } catch (err) {
        try {
            await changeOrderStock(order.items, 1)
        } catch {
            throw new Error("Không thể khôi phục tồn kho. Vui lòng kiểm tra dữ liệu đơn hàng.")
        }
        throw err
    }
}

export function canConfirmReceived(order: Order) {
    return order.status === "Đang giao" && order.paymentMethod === "Thanh toán khi nhận hàng (COD)"
}

export async function confirmMyOrderReceived(id: number): Promise<Order> {
    const userId = currentOrderUser();
    if (useSupabase) {
        const received = await callRpc<Order>("chocoluxe_receive", { order_id: id });
        recordReceived(received, userId);
        return received;
    }
    const order = await getMyOrder(id)
    if (!canConfirmReceived(order)) throw new Error("Chỉ xác nhận nhận hàng đối với đơn COD đang giao.")
    if (currentOrderUser() !== order.userId) throw new Error("Tài khoản đã thay đổi.")
    const received = await apiRequest<Order>(`/orders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Đã giao", paymentStatus: "Đã thanh toán", receivedAt: new Date().toISOString() })
    });
    recordReceived(received, userId);
    return received;
}

function recordReceived(order: Order, userId: number | string) {
    if (layCurrentUser()?.id === userId && order.userId === userId && order.status === "Đã giao" && Array.isArray(order.items)) {
        for (const item of order.items) recordProduct("purchase", item.productId, order.id);
    }
}

export function canBuyAgain(order: Order) {
    return order.status === "Đã giao" || order.status === "Đã hủy"
}

export const ORDERS_API = `${API_BASE_URL}/orders`;

export function getOrderUrl(id: number | string): string {
    return `${ORDERS_API}/${encodeURIComponent(String(id))}`;
}

export function getOrders(): Promise<Order[]> {
    return apiRequest<Order[]>("/orders");
}

export function getOrder(id: number | string): Promise<Order> {
    return apiRequest<Order>(`/orders/${encodeURIComponent(String(id))}`);
}

export function createOrder(order: Omit<Order, "id">): Promise<Order> {
    return apiRequest<Order>("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
    });
}

export function updateOrder(id: number | string, values: Partial<Omit<Order, "id">>): Promise<Order> {
    return apiRequest<Order>(`/orders/${encodeURIComponent(String(id))}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
    });
}
