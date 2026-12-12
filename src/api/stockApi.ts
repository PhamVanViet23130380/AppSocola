import { getProducts, getProductById, updateProduct } from "./productApi";
import { checkOrderStock, checkProductStock, type StockItem } from "../utils/stock";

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
