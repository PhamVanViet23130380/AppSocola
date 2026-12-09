import { apiRequest } from "../api/apiConfig"

export type Voucher = {
    id: number
    code: string
    type: "percent" | "shipping"
    value: number
    minSubtotal: number
    active: boolean
}

export function calculateVoucher(voucher: Voucher, subtotal: number, shippingFee: number) {
    if (!voucher.active) throw new Error("Mã giảm giá không còn hiệu lực.")
    if (subtotal < voucher.minSubtotal) {
        throw new Error(`Đơn hàng phải từ ${voucher.minSubtotal.toLocaleString("vi-VN")} đ để áp dụng mã.`)
    }
    if (voucher.type === "percent" && voucher.value > 0 && voucher.value <= 100) {
        return { discount: Math.min(subtotal, Math.round(subtotal * voucher.value / 100)), shippingFee }
    }
    if (voucher.type === "shipping") return { discount: 0, shippingFee: 0 }
    throw new Error("Mã giảm giá không hợp lệ.")
}

export async function getVoucher(code: string): Promise<Voucher> {
    const normalized = code.trim().toUpperCase()
    if (!normalized) throw new Error("Vui lòng nhập mã giảm giá.")
    const vouchers = await apiRequest<Voucher[]>(`/vouchers?code=${encodeURIComponent(normalized)}`)
    const voucher = vouchers.find(item => item.code === normalized)
    if (!voucher) throw new Error("Mã giảm giá không tồn tại.")
    if (!voucher.active) throw new Error("Mã giảm giá không còn hiệu lực.")
    return voucher
}
