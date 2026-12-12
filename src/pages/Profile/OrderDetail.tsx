import { useState } from "react"
import { Link, useNavigate } from "react-router"
import OrderActions from "./OrderActions"
import { getProductById } from "../../api/productApi"
import NoticeModal from "../../components/common/NoticeModal"
import useAPI from "../../hooks/useAPI"
import { type Order } from "../../api/orderApi"
import { layCurrentUser } from "../../api/authApi"
import { API_BASE_URL } from "../../api/apiConfig"
import "./OrderDetail.css"

function formatPrice(price: number) {
    return price.toLocaleString("vi-VN") + " đ"
}

function OrderDetail({ id }: { id: string }) {
    const { data, loading, error } = useAPI<Order>(`${API_BASE_URL}/orders/${encodeURIComponent(id)}`)
    const userId = layCurrentUser()?.id
    const [updatedOrder, setUpdatedOrder] = useState<Order | null>(null)
    const navigate = useNavigate()
    const [openingReview, setOpeningReview] = useState(false)
    const [notice, setNotice] = useState<{ title: string; message: string; type: "success" | "error" } | null>(null)
    const currentOrder = updatedOrder ?? data
    const order = userId !== undefined && currentOrder?.userId === userId && Array.isArray(currentOrder.items) ? currentOrder : null
    const subtotal = order?.subtotal ?? 0
    const highlightDelivered = order?.status === "Đã giao"
    const highlightShipping = order?.status === "Đang giao" || highlightDelivered
    const highlightConfirmation = order?.status === "Chờ xác nhận" || highlightShipping

    async function openReview(productId: number) {
        if (openingReview) return
        setOpeningReview(true)
        try {
            const product = await getProductById(productId)
            navigate(`/san-pham/${product.slug}?review=1#product-reviews`)
        } catch {
            setNotice({ title: "Không thể mở sản phẩm", message: "Sản phẩm không còn tồn tại hoặc API đang lỗi.", type: "error" })
        } finally {
            setOpeningReview(false)
        }
    }

    return (
        <>
            <div className="orderDetailHeader">
                <h1>Chi tiết đơn hàng #{id}</h1>
                <Link to="/profile/orders" className="orderDetailsLink">Quay lại</Link>
            </div>

            {loading ? (<p className="ordersEmpty">Đang tải đơn hàng...</p>) : error || !order ? (<p className="ordersEmpty">Không thể tải đơn hàng.</p>) : (
                <>
                    {order.status === "Đã hủy" ? <p className="ordersEmpty">Đơn hàng đã bị hủy.</p> : <div className="orderProgress" role="group" aria-label={"Trạng thái đơn hàng: " + order.status}>
                        <div className={highlightConfirmation ? "orderStep orderStepActive" : "orderStep"}>
                            <i className="fa-solid fa-clock" aria-hidden="true"></i>
                            <span>Chờ xác nhận</span>
                        </div>
                        <span className="orderStepLine" aria-hidden="true"></span>
                        <div className={highlightShipping ? "orderStep orderStepActive" : "orderStep"}>
                            <i className="fa-solid fa-truck" aria-hidden="true"></i>
                            <span>Đang giao</span>
                        </div>
                        <span className="orderStepLine" aria-hidden="true"></span>
                        <div className={highlightDelivered ? "orderStep orderStepActive" : "orderStep"}>
                            <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                            <span>Đã giao</span>
                        </div>
                    </div>}

                    <div className="orderInfoBoxes">
                        <section className="orderDetailBox">
                            <h2>Thông tin giao hàng</h2>
                            <dl className="orderInfoList">
                                <div className="orderInfoRow">
                                    <dt>Người nhận</dt>
                                    <dd>{order.recipient}</dd>
                                </div>
                                <div className="orderInfoRow">
                                    <dt>Số điện thoại</dt>
                                    <dd>{order.phone}</dd>
                                </div>
                                <div className="orderInfoRow">
                                    <dt>Địa chỉ giao</dt>
                                    <dd>{order.address}</dd>
                                </div>
                                <div className="orderInfoRow">
                                    <dt>Dự kiến giao</dt>
                                    <dd>{order.status === "Đã hủy" ? "Không giao hàng" : order.deliveryDate}</dd>
                                </div>
                                {order.note && <div className="orderInfoRow"><dt>Ghi chú</dt><dd>{order.note}</dd></div>}
                            </dl>
                        </section>

                        <section className="orderDetailBox">
                            <h2>Thông tin thanh toán</h2>
                            <dl className="orderInfoList">
                                <div className="orderInfoRow">
                                    <dt>Hình thức</dt>
                                    <dd>{order.paymentMethod}</dd>
                                </div>
                                <div className="orderInfoRow">
                                    <dt>Thanh toán</dt>
                                    <dd>{order.paymentStatus}</dd>
                                </div>
                                <div className="orderInfoRow">
                                    <dt>Ngày đặt</dt>
                                    <dd>{order.date}</dd>
                                </div>
                                {order.receivedAt && <div className="orderInfoRow"><dt>Ngày nhận</dt><dd>{new Date(order.receivedAt).toLocaleString("vi-VN")}</dd></div>}
                                <div className="orderInfoRow">
                                    <dt>Trạng thái đơn</dt>
                                    <dd>{order.status}</dd>
                                </div>
                            </dl>
                        </section>
                    </div>

                    <section className="orderDetailBox">
                        <h2>Sản phẩm trong đơn</h2>
                        {order.items.map(item => <div className="orderProduct orderDetailProduct" key={item.productId}>
                            <img src={item.productImage} alt={item.productName} />
                            <div className="orderProductName"><strong>{item.productName}</strong><p>Số lượng: {item.quantity}</p></div>
                            <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
                            {order.status === "Đã giao" && <button className="orderDetailsLink" type="button" disabled={openingReview} onClick={() => openReview(item.productId)}>Đánh giá</button>}
                        </div>)}
                    </section>

                    <section className="orderDetailBox orderSummary" aria-label="Tổng tiền đơn hàng">
                        <div className="orderSummaryRow">
                            <span>Tạm tính</span>
                            <span>{formatPrice(subtotal)}</span>
                        </div>
                        <div className="orderSummaryRow">
                            <span>Phí vận chuyển</span>
                            <span>{formatPrice(order.shippingFee)}</span>
                        </div>
                        {order.voucherCode && <div className="orderSummaryRow"><span>Giảm giá ({order.voucherCode})</span><span>{(order.discount ?? 0) > 0 ? "−" + formatPrice(order.discount ?? 0) : "Miễn phí vận chuyển"}</span></div>}
                        <div className="orderTotal">
                            <strong>Tổng cộng</strong>
                            <strong>{formatPrice(order.total)}</strong>
                        </div>
                    </section>

                    <div className="orderCardActions">
                        <OrderActions order={order} onUpdated={setUpdatedOrder} />
                    </div>
                </>
            )}

            <NoticeModal
                open={notice !== null}
                title={notice?.title ?? ""}
                message={notice?.message ?? ""}
                type={notice?.type ?? "info"}
                onClose={() => setNotice(null)}
            />
        </>
    )
}

export default OrderDetail
