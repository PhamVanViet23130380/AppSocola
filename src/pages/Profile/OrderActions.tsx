import { useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { getProducts } from "../../api/productApi"
import { cancelMyOrder, canBuyAgain, canConfirmReceived, confirmMyOrderReceived, getMyOrder, type Order } from "../../api/orderApi"
import { layCurrentUser } from "../../api/authApi"
import { addToCart } from "../../store/cartSlice"
import type { AppDispatch, RootState } from "../../store/store"
import ConfirmModal from "../../components/common/ConfirmModal"
import NoticeModal from "../../components/common/NoticeModal"

function OrderActions({ order, onUpdated }: { order: Order; onUpdated: (order: Order) => void }) {
    const dispatch = useDispatch<AppDispatch>()
    const cart = useSelector((state: RootState) => state.cart)
    const [action, setAction] = useState<"cancel" | "receive" | "buy" | null>(null)
    const [busy, setBusy] = useState(false)
    const [notice, setNotice] = useState<{ title: string; message: string; type: "success" | "error" | "info" } | null>(null)

    async function handleConfirm() {
        if (!action || busy) return
        setBusy(true)
        try {
            if (action === "cancel" || action === "receive") {
                const updated = action === "cancel" ? await cancelMyOrder(order.id) : await confirmMyOrderReceived(order.id)
                onUpdated(updated)
                setNotice({ title: "Thành công", message: action === "cancel" ? "Đã hủy đơn hàng." : "Đã xác nhận nhận hàng và thanh toán COD.", type: "success" })
            } else {
                const latest = await getMyOrder(order.id)
                if (!canBuyAgain(latest)) throw new Error("Đơn hàng chưa thể mua lại.")
                if (cart.status !== "ready" || cart.saving || cart.userId !== latest.userId) throw new Error("Giỏ hàng chưa sẵn sàng. Vui lòng mở giỏ hàng và thử lại.")
                const products = await getProducts()
                let added = 0
                const failed: string[] = []
                for (const item of latest.items) {
                    if (layCurrentUser()?.id !== latest.userId) throw new Error("Tài khoản đã thay đổi.")
                    const product = products.find(p => p.id === item.productId)
                    if (!product) {
                        failed.push(`${item.productName}: không còn được bán.`)
                        continue
                    }
                    const result = await dispatch(addToCart({ product, quantity: item.quantity }))
                    if (addToCart.fulfilled.match(result)) added++
                    else failed.push(`${item.productName}: ${result.meta.condition ? "Giỏ hàng đang bận." : result.error.message || "Không thể thêm."}`)
                }
                setNotice({ title: "Kết quả mua lại", message: `Đã thêm ${added}/${latest.items.length} dòng sản phẩm vào giỏ hàng.${failed.length ? " Không thêm được: " + failed.join("; ") : " Bạn có thể mở giỏ hàng để tiếp tục mua."}`, type: failed.length ? "info" : "success" })
            }
        } catch (err) {
            setNotice({ title: "Không thể thực hiện", message: err instanceof Error ? err.message : "Vui lòng thử lại.", type: "error" })
        } finally {
            setBusy(false)
            setAction(null)
        }
    }

    return (
        <>
            {order.status === "Chờ xác nhận" && <button type="button" className="orderCancelButton" disabled={busy} onClick={() => setAction("cancel")}>Hủy đơn</button>}
            {canConfirmReceived(order) && <button type="button" className="orderPrimaryButton" disabled={busy} onClick={() => setAction("receive")}>Đã nhận hàng</button>}
            {canBuyAgain(order) && <button type="button" className="orderPrimaryButton" disabled={busy || cart.saving} onClick={() => setAction("buy")}>Mua lại</button>}
            <ConfirmModal
                open={action !== null}
                title={action === "cancel" ? "Xác nhận hủy đơn" : action === "receive" ? "Xác nhận nhận hàng" : "Mua lại đơn hàng"}
                message={action === "cancel" ? `Bạn có chắc muốn hủy đơn #${order.id}?` : action === "receive" ? "Chỉ xác nhận khi bạn đã nhận đủ hàng và thanh toán COD." : "Thêm lại sản phẩm còn đủ tồn kho vào giỏ theo giá hiện tại?"}
                confirmText={action === "cancel" ? "Hủy đơn" : action === "receive" ? "Đã nhận và thanh toán" : "Thêm vào giỏ"}
                cancelText="Quay lại"
                onConfirm={handleConfirm}
                onCancel={() => { if (!busy) setAction(null) }}
                danger={action === "cancel"}
                loading={busy}
            />
            <NoticeModal open={notice !== null} title={notice?.title ?? ""} message={notice?.message ?? ""} type={notice?.type ?? "info"} onClose={() => setNotice(null)} />
        </>
    )
}

export default OrderActions
