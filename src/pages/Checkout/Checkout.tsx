import { useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { useDispatch } from "react-redux"
import type { AppDispatch } from "../../store/store"
import { loadCart } from "../../store/cartSlice"
import { deleteCartItem } from "../../data/cart"
import { createOrder } from "../../api/orderApi"
import { getAddresses, type AddressEntry } from "../../data/account"
import { layCurrentUser } from "../../data/users"
import { getCheckoutItems, formatAddress, formatPrice } from "../../data/checkout"
import type { CartItem } from "../../data/cart"
import "./Checkout.css"

function Checkout() {
    const user = layCurrentUser()
    const userId = user?.id
    const location = useLocation()
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>()
    const submitting = useRef(false)
    const [saving, setSaving] = useState(false)
    const [submitError, setSubmitError] = useState("")
    const selection = location.state as { userId?: number; cartItemIds?: number[] } | null
    const idsKey = selection?.userId === userId && Array.isArray(selection?.cartItemIds)
        ? selection.cartItemIds.filter(Number.isInteger).join(",") : ""
    const [items, setItems] = useState<CartItem[]>([])
    const [addresses, setAddresses] = useState<AddressEntry[]>([])
    const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
    const [showAddresses, setShowAddresses] = useState(false)
    const [note, setNote] = useState("")
    const [payment, setPayment] = useState("cod")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [reload, setReload] = useState(0)

    useEffect(() => { window.scrollTo(0, 0) }, [])

    useEffect(() => {
        let active = true
        async function load() {
            setLoading(true)
            setError("")
            try {
                if (userId === undefined || !idsKey) throw new Error("Vui lòng chọn sản phẩm trong giỏ hàng trước khi thanh toán.")
                const [cart, savedAddresses] = await Promise.all([
                    getCheckoutItems(userId, idsKey.split(",").map(Number)),
                    getAddresses()
                ])
                if (!active) return
                setItems(cart)
                setAddresses(savedAddresses)
                setSelectedAddressId((savedAddresses.find(item => item.isDefault) ?? savedAddresses[0])?.id ?? null)
            } catch (err) {
                if (active) setError(err instanceof Error ? err.message : "Không thể tải thông tin thanh toán.")
            } finally {
                if (active) setLoading(false)
            }
        }
        void load()
        return () => { active = false }
    }, [userId, idsKey, reload])

    const selectedAddress = addresses.find(item => item.id === selectedAddressId)
    const productTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const shippingFee = items.length > 0 ? 30000 : 0
    const total = productTotal + shippingFee

    async function handleOrder() {
        if (submitting.current || userId === undefined || !selectedAddress || items.length === 0) return
        submitting.current = true
        setSaving(true)
        setSubmitError("")
        try {
            const [latestItems, latestAddresses] = await Promise.all([
                getCheckoutItems(userId, items.map(item => item.id)), getAddresses()
            ])
            const address = latestAddresses.find(item => item.id === selectedAddress.id)
            if (!address) throw new Error("Địa chỉ đã thay đổi. Vui lòng tải lại trang.")
            if (latestItems.some((item, index) => item.quantity !== items[index].quantity || item.price !== items[index].price)) {
                setItems(latestItems)
                throw new Error("Giá hoặc số lượng đã thay đổi. Vui lòng kiểm tra lại trước khi đặt hàng.")
            }
            if (layCurrentUser()?.id !== userId) throw new Error("Tài khoản đã thay đổi.")
            const method = payment === "vnpay" ? "VNPay (mô phỏng)" : payment === "momo" ? "MoMo (mô phỏng)" : "Thanh toán khi nhận hàng (COD)"
            const order = await createOrder({
                userId,
                date: new Date().toLocaleDateString("vi-VN"),
                status: "Chờ xác nhận",
                items: latestItems.map(item => ({ productId: item.productId, productName: item.name, productImage: item.image, unitPrice: item.price, quantity: item.quantity })),
                subtotal: productTotal,
                shippingFee,
                total,
                recipient: address.receiverName,
                phone: address.receiverPhone,
                address: formatAddress(address),
                deliveryDate: "Dự kiến 1–2 ngày làm việc",
                paymentMethod: method,
                paymentStatus: payment === "cod" ? "Chưa thanh toán" : "Thanh toán mô phỏng (không thu tiền)",
                note: note.trim()
            })
            let cartWarning = ""
            for (const item of latestItems) {
                try {
                    if (layCurrentUser()?.id !== userId) throw new Error("Tài khoản đã thay đổi.")
                    await deleteCartItem(item.id)
                } catch {
                    cartWarning = "Đơn hàng đã được lưu nhưng một số sản phẩm chưa xóa khỏi giỏ. Vui lòng kiểm tra giỏ hàng, không đặt lại đơn này."
                }
            }
            if (layCurrentUser()?.id === userId) {
                const result = await dispatch(loadCart(userId))
                if (!loadCart.fulfilled.match(result)) cartWarning = "Đơn hàng đã lưu. Vui lòng tải lại giỏ hàng để đồng bộ dữ liệu."
                navigate(`/order/success?id=${order.id}`, { replace: true, state: { cartWarning } })
            }
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : "Không thể đặt hàng. Vui lòng kiểm tra lịch sử đơn hàng trước khi thử lại.")
            submitting.current = false
            setSaving(false)
        }
    }

    return (
        <main className="checkoutPage">
            <div className="checkoutLayout">
                {loading ? <p role="status">Đang tải thông tin thanh toán...</p> : error ? (
                    <section className="checkoutDelivery">
                        <p role="alert">{error}</p>
                        {idsKey && <button className="checkoutAddAddress" onClick={() => setReload(value => value + 1)}>Thử lại</button>}
                        <Link to="/san-pham">Quay lại mua sắm</Link>
                    </section>
                ) : <>
                <section className="checkoutDelivery">
                    <h1>Thông tin giao hàng</h1>
                    <div className="checkoutBox checkoutAccount">
                        <span className="checkoutAvatar" aria-hidden="true">{user?.fullName.charAt(0).toUpperCase()}</span>
                        <span>{user?.email}</span>
                    </div>
                    <div className="checkoutBox">
                        <button className="checkoutAddressToggle" type="button" onClick={() => setShowAddresses(!showAddresses)} aria-expanded={showAddresses}>
                            Vận chuyển đến
                            <i className={showAddresses ? "fa-solid fa-chevron-up" : "fa-solid fa-chevron-down"} aria-hidden="true"></i>
                        </button>
                        {showAddresses && <div className="checkoutAddressList">
                            {addresses.map(item => (
                                <label className={selectedAddressId === item.id ? "checkoutAddressOption checkoutAddressSelected" : "checkoutAddressOption"} key={item.id}>
                                    <input type="radio" name="deliveryAddress" checked={selectedAddressId === item.id} disabled={saving} onChange={() => setSelectedAddressId(item.id)} />
                                    <span><strong>{item.receiverName} · {item.receiverPhone}</strong>
                                        <span className="checkoutAddressText">{formatAddress(item)}</span>
                                        {item.isDefault && <span className="checkoutAddressDefault">Mặc định</span>}
                                    </span>
                                </label>
                            ))}
                        </div>}
                        {!showAddresses && selectedAddress && <div><strong>{selectedAddress.receiverName} · {selectedAddress.receiverPhone}</strong><p className="checkoutNote">{formatAddress(selectedAddress)}</p></div>}
                        {!selectedAddress && <p role="alert">Bạn chưa có địa chỉ giao hàng. Hãy thêm địa chỉ trước khi đặt hàng.</p>}
                        <Link className="checkoutAddAddress" to="/profile/address">Quản lý địa chỉ giao hàng</Link>
                        <input className="checkoutInput" type="text" placeholder="Nhập ghi chú (nếu có)" aria-label="Ghi chú giao hàng" value={note} onChange={event => setNote(event.target.value)} maxLength={300} disabled={saving} />
                    </div>
                    <div className="checkoutBox">
                        <h2>Phương thức vận chuyển</h2>
                        <div className="checkoutShipping"><div><strong>Giao hàng nhanh</strong><p className="checkoutNote">Dự kiến 1–2 ngày làm việc</p></div><strong className="checkoutPrice">{formatPrice(shippingFee)}</strong></div>
                    </div>
                    <fieldset className="checkoutBox checkoutPayment">
                        <legend>Thanh toán</legend>
                        <label><input type="radio" name="payment" value="vnpay" disabled={saving} checked={payment === "vnpay"} onChange={() => setPayment("vnpay")} />VNPay (mô phỏng)</label>
                        <label><input type="radio" name="payment" value="momo" disabled={saving} checked={payment === "momo"} onChange={() => setPayment("momo")} />MoMo (mô phỏng)</label>
                        <label><input type="radio" name="payment" value="cod" disabled={saving} checked={payment === "cod"} onChange={() => setPayment("cod")} />Thanh toán khi nhận hàng (COD)</label>
                    </fieldset>
                </section>
                <aside className="checkoutOrder">
                    <h2>Đơn hàng của bạn</h2>
                    <p className="checkoutNote">{items.reduce((sum, item) => sum + item.quantity, 0)} sản phẩm</p>
                    {items.map(item => <div className="checkoutProduct" key={item.id}>
                        <img src={item.image} alt={item.name} />
                        <div><strong>{item.name}</strong><p className="checkoutNote">Số lượng: {item.quantity}</p></div>
                        <strong className="checkoutPrice">{formatPrice(item.price * item.quantity)}</strong>
                    </div>)}
                    <div className="checkoutBox checkoutTotals">
                        <h3>Chi tiết thanh toán</h3>
                        <div className="checkoutAmount"><span>Tổng tiền sản phẩm</span><span>{formatPrice(productTotal)}</span></div>
                        <div className="checkoutAmount"><span>Phí vận chuyển</span><span>{formatPrice(shippingFee)}</span></div>
                        <div className="checkoutAmount checkoutTotal"><strong>Tổng thanh toán</strong><strong className="checkoutPrice">{formatPrice(total)}</strong></div>
                    </div>
                    {submitError && <p role="alert" className="checkoutNote">{submitError}</p>}
                    <button className="checkoutButton" type="button" disabled={saving || !selectedAddress || !items.length} onClick={handleOrder}>{saving ? "ĐANG ĐẶT HÀNG..." : "XÁC NHẬN ĐẶT HÀNG"}</button>
                </aside>
                </>}
            </div>
        </main>
    )
}

export default Checkout
