import { useState } from "react"
import { Link, useParams } from "react-router"
import useAPI from "../../hooks/useAPI"
import OrderDetail from "./OrderDetail"
import type { Order } from "../../data/orders"
import { layCurrentUser, logout } from "../../data/users"
import { API_BASE_URL } from "../../api/apiConfig"
import "./Profile.css"
import "./Orders.css"

const statuses = ["Tất cả", "Chờ xác nhận", "Đang giao", "Đã giao"]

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
    const userId = layCurrentUser()?.id
    const { data, loading, error } = useAPI<Order[]>(`${API_BASE_URL}/orders?userId=${encodeURIComponent(String(userId))}`)
    const orders = (data ?? []).filter(order => userId !== undefined && order.userId === userId && Array.isArray(order.items))
    orders.sort((firstOrder, secondOrder) => secondOrder.id - firstOrder.id)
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
                <p className="ordersEmpty">Không thể tải danh sách đơn hàng</p>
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
                                    <span className={order.status === "Đã giao" ? "orderStatus orderDelivered" : "orderStatus"}>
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
                                </div>
                            </article>
                        )
                    })}
                </>
            )}
        </>
    )
}

export default Orders
