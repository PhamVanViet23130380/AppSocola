import { apiRequest } from "../api/apiConfig"
import { layCurrentUser } from "./users"

export type OrderItem = {
    productId: number
    productName: string
    productImage: string
    unitPrice: number
    quantity: number
}

export type Order = {
    id: number
    userId: number
    date: string
    status: string
    items: OrderItem[]
    subtotal: number
    shippingFee: number
    discount?: number
    voucherCode?: string
    total: number
    recipient: string
    phone: string
    address: string
    deliveryDate: string
    paymentMethod: string
    paymentStatus: string
    note: string
}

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
    const order = await getMyOrder(id)
    if (order.status !== "Chờ xác nhận") throw new Error("Chỉ được hủy đơn đang chờ xác nhận.")
    if (currentOrderUser() !== order.userId) throw new Error("Tài khoản đã thay đổi.")
    return apiRequest<Order>(`/orders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Đã hủy" })
    })
}
