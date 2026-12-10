import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import OrderDetail from "./OrderDetail"
import ConfirmModal from "../../components/common/ConfirmModal"
import NoticeModal from "../../components/common/NoticeModal"
import { cancelMyOrder, getMyOrders, type Order } from "../../data/orders"
import { logout } from "../../data/users"
import "./Profile.css"
import "./Orders.css"

const statuses = ["Tất cả", "Chờ xác nhận", "Đang giao", "Đã giao", "Đã hủy"]

function Orders() {
    const { id } = useParams()

    return (
        <main className="profilePage">
            <div className="profileLayout ordersLayout">
                <aside className="profileMenu">
                    <h2>Tài khoản</h2>
                    <Link to="/profile" className="profileMenuLink">
                        <i className="fa-solid fa-user" aria-hidden="true"></i>
                        <span>Thông tin cá nhân</span>
                    </Link>
                    <Link to="/profile/address" className="profileMenuLink">
                        <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
                        <span>Địa chỉ của tôi</span>
                    </Link>
                    <Link to="/profile/orders" className="profileMenuLink profileMenuActive" aria-current={id ? undefined : "page"}>
                        <i className="fa-solid fa-receipt" aria-hidden="true"></i>
                        <span>Đơn hàng của tôi</span>
                    </Link>
                    <Link to="/profile/yeu-thich" className="profileMenuLink">
                        <i className="fa-regular fa-heart" aria-hidden="true"></i>
                        Sản phẩm yêu thích
                    </Link>
                    <Link to="/profile/password" className="profileMenuLink">
                        <i className="fa-solid fa-lock" aria-hidden="true"></i>
                        <span>Đổi mật khẩu</span>
                    </Link>
                    <button className="profileMenuLink profileLogout" type="button" onClick={logout}>
                        <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                        <span>Đăng xuất</span>
                    </button>
                </aside>

                <section className="profileContent ordersContent">
                    {id ? <OrderDetail key={id} id={id} /> : <OrdersList />}
                </section>
            </div>
        </main>
    )
}

function OrdersList() {
    const [selectedStatus, setSelectedStatus] = useState("Tất cả")
    const [data, setData] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [cancelId, setCancelId] = useState<number | null>(null)
    const [notice, setNotice] = useState<{ title: string; message: string; type: "success" | "error" } | null>(null)
    const [cancelling, setCancelling] = useState<number | null>(null)
    const [reload, setReload] = useState(0)

    useEffect(() => {
        let active = true
        getMyOrders().then(orders => {
            if (active) setData(orders)
        }).catch(err => {
            if (active) setError(err instanceof Error ? err.message : "Không thể tải đơn hàng.")
        }).finally(() => {
            if (active) setLoading(false)
        })
        return () => { active = false }
    }, [reload])

    async function handleCancel() {
        if (cancelId === null || cancelling !== null) return
        const id = cancelId
        setCancelling(id)
        try {
            const updated = await cancelMyOrder(id)
            setData(orders => orders.map(order => order.id === id ? updated : order))
            setNotice({ title: "Hủy đơn thành công", message: `Đơn hàng #${id} đã được hủy.`, type: "success" })
        } catch (err) {
            setNotice({ title: "Không thể hủy đơn", message: err instanceof Error ? err.message : "Vui lòng thử lại.", type: "error" })
        } finally {
            setCancelling(null)
            setCancelId(null)
        }
    }

    const orders = data.slice().sort((first, second) => second.id - first.id)
    const locOrders = selectedStatus === "Tất cả" ? orders : orders.filter((order) => order.status === selectedStatus)

    return (
        <>
            <h1>Đơn hàng của tôi</h1>

            <div className="orderFilters" role="group" aria-label="Lọc đơn hàng theo trạng thái">
                {statuses.map((status) => (
                    <button key={status} className={selectedStatus === status ? "orderFilterButton orderFilterActive" : "orderFilterButton"} type="button" aria-pressed={selectedStatus === status} onClick={() => setSelectedStatus(status)}>
                        {status}
                    </button>
                ))}
            </div>

            {loading ? (<p className="ordersEmpty">Đang tải đơn hàng...</p>) : error ? (
                <div className="ordersEmpty" role="alert">{error} <button className="orderFilterButton" type="button" onClick={() => { setLoading(true); setError(""); setReload(value => value + 1) }}>Thử lại</button></div>
            ) : locOrders.length === 0 ? (
                <p className="ordersEmpty">
                    {selectedStatus === "Tất cả" ? "Bạn chưa có đơn hàng nào." : "Không có đơn hàng ở trạng thái này."}
                </p>) : (
                <>
                    {locOrders.map((order) => {
                        const total = order.total

                        return (
                            <article className="orderCard" key={order.id}>
                                <div className="orderCardHeader">
                                    <div>
                                        <h2>Đơn hàng #{order.id}</h2>
                                        <p className="orderDate">Ngày đặt: {order.date}</p>
                                    </div>
                                    <span className={order.status === "Đã hủy" ? "orderStatus orderCancelled" : order.status === "Đã giao" ? "orderStatus orderDelivered" : "orderStatus"}>
                                        {order.status}
                                    </span>
                                </div>

                                {order.items.map(item => <div className="orderProduct" key={item.productId}>
                                    <img src={item.productImage} alt={item.productName} />
                                    <div><strong>{item.productName}</strong><p>Số lượng: {item.quantity}</p></div>
                                </div>)}

                                <div className="orderTotal">
                                    <span>Tổng tiền</span>
                                    <strong>{total.toLocaleString("vi-VN")} đ</strong>
                                </div>

                                <div className="orderCardActions">
                                    <Link to={`/profile/orders/${order.id}`} className="orderDetailsLink">Xem chi tiết</Link>
                                    {order.status === "Chờ xác nhận" && <button type="button" className="orderCancelButton" disabled={cancelling !== null} onClick={() => setCancelId(order.id)}>{cancelling === order.id ? "Đang hủy..." : "Hủy đơn"}</button>}
                                </div>
                            </article>
                        )
                    })}
                </>
            )}

            <ConfirmModal
                open={cancelId !== null}
                title="Xác nhận hủy đơn"
                message={`Bạn có chắc muốn hủy đơn hàng #${cancelId ?? ""}?`}
                confirmText="Hủy đơn"
                cancelText="Quay lại"
                onConfirm={handleCancel}
                onCancel={() => { if (cancelling === null) setCancelId(null) }}
                danger
                loading={cancelling !== null}
            />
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

export default Orders
