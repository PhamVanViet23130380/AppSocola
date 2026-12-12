import { useEffect, useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router"
import { getMyOrder, type Order } from "../../api/orderApi"
import { formatPrice } from "../../api/checkoutApi"
import "./Success.css"

function OrderSuccess() {
    const [params] = useSearchParams()
    const id = params.get("id")
    const location = useLocation()
    const cartWarning = (location.state as { cartWarning?: string } | null)?.cartWarning
    const [order, setOrder] = useState<Order | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [copyText, setCopyText] = useState("Sao chép")

    useEffect(() => {
        window.scrollTo(0, 0)
        let active = true
        async function load() {
            setLoading(true)
            setError("")
            try {
                if (!id) throw new Error("Không có mã đơn hàng.")
                const result = await getMyOrder(id)
                if (active) setOrder(result)
            } catch (err) {
                if (active) setError(err instanceof Error ? err.message : "Không thể tải đơn hàng.")
            } finally {
                if (active) setLoading(false)
            }
        }
        void load()
        return () => { active = false }
    }, [id])

    async function copyOrder() {
        if (!order) return
        try {
            await navigator.clipboard.writeText(String(order.id))
            setCopyText("Đã sao chép")
        } catch {
            setCopyText("Không thể sao chép")
        }
    }

    return (
        <main className="orderSuccessPage">
            <div className="orderSuccessLayout">
                {loading ? <p>Đang tải đơn hàng...</p> : error || !order ? <section className="orderSuccessDetails"><p role="alert">{error || "Không tìm thấy đơn hàng."}</p><Link to="/profile/orders">Xem đơn hàng của tôi</Link></section> : <>
                <section className="orderSuccessDetails">
                    <div className="orderSuccessHeading"><i className="fa-solid fa-circle-check orderSuccessIcon" aria-hidden="true"></i><h1>Cảm ơn {order.recipient}!</h1></div>
                    <div className="orderSuccessCodeRow"><p className="orderSuccessCode">Mã đơn hàng <strong>#{order.id}</strong></p><button className="orderSuccessCopy" type="button" onClick={copyOrder}>{copyText}</button></div>
                    <div className="orderSuccessAddress"><p>Địa chỉ nhận hàng</p><strong>{order.address}</strong></div>
                    <h2>Đã ghi nhận đơn hàng</h2>
                    <ul className="orderSuccessDelivery"><li>{order.paymentMethod}</li><li>{order.paymentStatus}</li><li>{order.deliveryDate}</li></ul>
                    <div className="orderSuccessRecipient"><p><strong>Người nhận:</strong> {order.recipient}</p><p><strong>Số điện thoại:</strong> {order.phone}</p>{order.note && <p><strong>Ghi chú:</strong> {order.note}</p>}</div>
                    {cartWarning && <p role="alert">{cartWarning}</p>}
                    <p><Link className="orderSuccessLink" to={`/profile/orders/${order.id}`}>Xem chi tiết đơn hàng</Link></p>
                    <Link className="orderSuccessLink" to="/san-pham">Tiếp tục mua sắm</Link>
                </section>
                <aside className="orderSuccessSummary">
                    <h2>Tóm tắt đơn hàng</h2>
                    {order.items.map(item => <div className="orderSuccessProduct" key={item.productId}><img src={item.productImage} alt={item.productName} /><div><strong>{item.productName}</strong><p>Số lượng: {item.quantity}</p></div><strong className="orderSuccessPrice">{formatPrice(item.unitPrice * item.quantity)}</strong></div>)}
                    <div className="orderSuccessPrices">
                        <div className="orderSuccessAmount"><span>Tạm tính</span><span>{formatPrice(order.subtotal)}</span></div>
                        <div className="orderSuccessAmount"><span>Vận chuyển</span><span>{formatPrice(order.shippingFee)}</span></div>
                        {order.voucherCode && <div className="orderSuccessAmount"><span>Giảm giá ({order.voucherCode})</span><span>{(order.discount ?? 0) > 0 ? "−" + formatPrice(order.discount ?? 0) : "Miễn phí vận chuyển"}</span></div>}
                        <div className="orderSuccessAmount orderSuccessTotal"><strong>Tổng</strong><strong>{formatPrice(order.total)}</strong></div>
                    </div>
                </aside>
                </>}
            </div>
        </main>
    )
}

export default OrderSuccess
