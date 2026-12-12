import { getCartItems, type CartItem } from "./cartApi"
import { checkOrderStock } from "../utils/stock"
import { getProducts } from "./productApi"
import { getProductPrice } from "../utils/productPrice"
import type { AddressEntry } from "./accountApi"

export function formatPrice(price: number) {
    return price.toLocaleString("vi-VN") + " đ"
}

export function formatAddress(address: AddressEntry) {
    return [address.detailAddress, address.ward, address.district, address.province].filter(Boolean).join(", ")
}

export async function getCheckoutItems(userId: number | string, ids: number[]): Promise<CartItem[]> {
    const uniqueIds = [...new Set(ids)]
    if (uniqueIds.length === 0) throw new Error("Chưa chọn sản phẩm cần thanh toán.")
    const [cart, products] = await Promise.all([getCartItems(userId), getProducts()])
    const selected = uniqueIds.map(id => cart.find(item => item.id === id))
    if (selected.some(item => !item)) throw new Error("Giỏ hàng đã thay đổi. Vui lòng chọn lại sản phẩm.")
    const checkoutItems = selected.map(item => {
        if (!item) throw new Error("Không tìm thấy sản phẩm trong giỏ hàng.")
        const product = products.find(product => product.id === item.productId)
        if (!product) throw new Error(`Sản phẩm ${item.name} không còn được bán.`)
        if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) throw new Error("Số lượng sản phẩm không hợp lệ.")
        return { ...item, name: product.name, image: product.image, price: getProductPrice(product), originalPrice: product.price }
    })
    checkOrderStock(checkoutItems, products)
    return checkoutItems
}
