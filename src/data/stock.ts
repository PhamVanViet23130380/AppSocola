import { getProducts, getProductById, updateProduct } from "../api/productApi"
import type { Product } from "./products"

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

type StockItem = { productId: number; quantity: number }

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

export async function changeOrderStock(items: StockItem[], direction: -1 | 1) {
    if (direction === -1) checkOrderStock(items, await getProducts())
    const changed: { id: number; stock: number }[] = []
    try {
        for (const item of items) {
            const product = await getProductById(item.productId)
            if (!Number.isInteger(item.quantity) || item.quantity < 1) throw new Error("Số lượng không hợp lệ.")
            checkProductStock(product, direction === -1 ? item.quantity : 0)
            await updateProduct(product.id, { stock: product.stock + direction * item.quantity })
            changed.push({ id: product.id, stock: product.stock })
        }
    } catch (err) {
        try {
            for (const product of changed.reverse()) {
                await updateProduct(product.id, { stock: product.stock })
            }
        } catch {
            throw new Error("Không thể khôi phục tồn kho. Vui lòng kiểm tra dữ liệu trước khi thử lại.")
        }
        window.dispatchEvent(new Event("stock-change"))
        throw err
    }
    window.dispatchEvent(new Event("stock-change"))
}
