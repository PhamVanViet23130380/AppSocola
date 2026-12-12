export type OrderItem = {
    productId: number
    productName: string
    productImage: string
    unitPrice: number
    quantity: number
}

export type Order = {
    id: number
    userId: number | string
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
    stockDeducted?: boolean
    receivedAt?: string
}
