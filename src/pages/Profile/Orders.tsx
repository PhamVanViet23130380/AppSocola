import { useState } from "react"
import { Link } from "react-router"
import { products } from "../../data/products"
import "./Profile.css"
import "./Orders.css"

const orders = [
    {
        id: 10,
        date: "03/12/2026",
        status: "Chờ xác nhận",
        productSlug: "socola-hanh-nhan",
        quantity: 1,
        shippingFee: 30000
    },
    {
        id: 9,
        date: "28/11/2026",
        status: "Đã giao",
        productSlug: "socola-den-70",
        quantity: 2,
        shippingFee: 30000
    }
]

const statuses = ["Tất cả", "Chờ xác nhận", "Đang giao", "Đã giao"]

function Orders() {
    const [selectedStatus, setSelectedStatus] = useState("Tất cả")
    const locOrders = selectedStatus === "Tất cả"
        ? orders
        : orders.filter((order) => order.status === selectedStatus)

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
                    <Link to="/profile/orders" className="profileMenuLink profileMenuActive" aria-current="page">
                        <i className="fa-solid fa-receipt" aria-hidden="true"></i>
                        <span>Đơn hàng của tôi</span>
                    </Link>
                    <Link to="/profile/password" className="profileMenuLink">
                        <i className="fa-solid fa-lock" aria-hidden="true"></i>
                        <span>Đổi mật khẩu</span>
                    </Link>
                    <button className="profileMenuLink profileLogout" type="button">
                        <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                        <span>Đăng xuất</span>
                    </button>
                </aside>

                <section className="profileContent ordersContent">
                    <h1>Đơn hàng của tôi</h1>

                    <div className="orderFilters" role="group" aria-label="Lọc đơn hàng theo trạng thái">
                        {statuses.map((status) => (
                            <button
                                key={status}
                                className={selectedStatus === status ? "orderFilterButton orderFilterActive" : "orderFilterButton"}
                                type="button"
                                aria-pressed={selectedStatus === status}
                                onClick={() => setSelectedStatus(status)}
                            >
                                {status}
                            </button>
                        ))}
                    </div>

                    {locOrders.length === 0 ? (
                        <p className="ordersEmpty">
                            {selectedStatus === "Tất cả" ? "Bạn chưa có đơn hàng nào." : "Không có đơn hàng ở trạng thái này."}
                        </p>
                    ) : (
                        <>
                            <p className="ordersNote">Đơn hàng mẫu</p>
                            {locOrders.map((order) => {
                                const product = products.find((item) => item.slug === order.productSlug)
                                const total = product ? product.price * order.quantity + order.shippingFee : null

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

                                        {product ? (
                                            <div className="orderProduct">
                                                <img src={product.image} alt="" />
                                                <div>
                                                    <strong>{product.name}</strong>
                                                    <p>Số lượng: {order.quantity}</p>
                                                </div>
                                            </div>
                                        ) : (
                                            <p>Thông tin sản phẩm chưa có.</p>
                                        )}

                                        <div className="orderTotal">
                                            <span>Tổng tiền</span>
                                            <strong>{total === null ? "Chưa có thông tin" : total.toLocaleString("vi-VN") + " đ"}</strong>
                                        </div>
                                    </article>
                                )
                            })}
                        </>
                    )}
                </section>
            </div>
        </main>
    )
}

export default Orders
