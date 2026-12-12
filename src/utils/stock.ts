import type { Product } from "../types/product"

export function getStockText(stock: number) {
    if (!Number.isInteger(stock) || stock < 0) return "Chưa có dữ liệu tồn kho"
    if (stock === 0) return "Hết hàng"
    if (stock <= 5) return `Sắp hết hàng - còn ${stock} sản phẩm`
    return `Còn hàng - ${stock} sản phẩm`
}

export function getStockClass(stock: number) {
    if (!Number.isInteger(stock) || stock <= 0) return "stock-status stock-empty"
    if (stock <= 5) return "stock-status stock-low"
    return "stock-status"
}

export function checkProductStock(product: Product, quantity: number) {
    if (!Number.isInteger(product.stock) || product.stock < 0) {
        throw new Error(`Chưa có dữ liệu tồn kho của ${product.name}.`)
    }
    if (quantity > product.stock) {
        throw new Error(`${product.name} chỉ còn ${product.stock} sản phẩm trong kho.`)
    }
}

export type StockItem = { productId: number; quantity: number }

export function checkOrderStock(items: StockItem[], products: Product[]) {
    const quantities: Record<number, number> = {}
    for (const item of items) {
        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            throw new Error("Số lượng sản phẩm không hợp lệ.")
        }
        quantities[item.productId] = (quantities[item.productId] || 0) + item.quantity
    }
    for (const id of Object.keys(quantities)) {
        const product = products.find(item => item.id === Number(id))
        if (!product) throw new Error("Sản phẩm không còn tồn tại.")
        checkProductStock(product, quantities[Number(id)])
    }
}
