import { useSupabase } from "../../api/supabase";
import { useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { useDispatch } from "react-redux"
import type { AppDispatch } from "../../store/store"
import { loadCart } from "../../store/cartSlice"
import { deleteCartItem } from "../../api/cartApi"
import { createOrderWithStock } from "../../api/orderApi"
import { getAddresses, type AddressEntry } from "../../api/accountApi"
import { layCurrentUser } from "../../api/authApi"
import { getCheckoutItems, formatAddress, formatPrice } from "../../api/checkoutApi"
import type { CartItem } from "../../api/cartApi"
import { calculateVoucher, getVoucher, type Voucher } from "../../api/voucherApi"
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
    const selection = location.state as { userId?: number | string; cartItemIds?: number[] } | null
    const idsKey = selection?.userId === userId && Array.isArray(selection?.cartItemIds)
        ? selection.cartItemIds.filter(Number.isInteger).join(",") : ""
    const [items, setItems] = useState<CartItem[]>([])
    const [addresses, setAddresses] = useState<AddressEntry[]>([])
    const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
    const [showAddresses, setShowAddresses] = useState(false)
    const [note, setNote] = useState("")
    const [voucherInput, setVoucherInput] = useState("")
    const [voucher, setVoucher] = useState<Voucher | null>(null)
    const [voucherError, setVoucherError] = useState("")
    const [applyingVoucher, setApplyingVoucher] = useState(false)
    const applying = useRef(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [reload, setReload] = useState(0)

    useEffect(() => { window.scrollTo(0, 0) }, [])

    useEffect(() => {
        let active = true
        async function load() {
            setLoading(true)
            setError("")
            setVoucher(null)
            setVoucherInput("")
            setVoucherError("")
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
    const baseShippingFee = items.length > 0 ? 30000 : 0
    const validVoucher = voucher && productTotal >= voucher.minSubtotal ? voucher : null
    const amounts = validVoucher ? calculateVoucher(validVoucher, productTotal, baseShippingFee) : { discount: 0, shippingFee: baseShippingFee }
    const { discount, shippingFee } = amounts
    const total = productTotal + shippingFee - discount

    async function handleApplyVoucher() {
        if (applying.current || submitting.current) return
        applying.current = true
        setApplyingVoucher(true)
        setVoucherError("")
        setVoucher(null)
        try {
            const result = await getVoucher(voucherInput)
            calculateVoucher(result, productTotal, baseShippingFee)
            setVoucher(result)
            setVoucherInput(result.code)
        } catch (err) {
            setVoucherError(err instanceof Error ? err.message : "Không thể áp dụng mã giảm giá.")
        } finally {
            applying.current = false
            setApplyingVoucher(false)
        }
    }

    function removeVoucher() {
        setVoucher(null)
        setVoucherInput("")
        setVoucherError("")
    }

    async function handleOrder() {
        if (submitting.current || applying.current || userId === undefined || !selectedAddress || items.length === 0) return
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
                setVoucher(null)
                setVoucherError("Vui lòng áp dụng lại mã giảm giá.")
                throw new Error("Giá hoặc số lượng đã thay đổi. Vui lòng kiểm tra lại trước khi đặt hàng.")
            }
            if (voucher) {
                try {
                    const latestVoucher = await getVoucher(voucher.code)
                    const latestAmounts = calculateVoucher(latestVoucher, productTotal, baseShippingFee)
                    if (latestAmounts.discount !== discount || latestAmounts.shippingFee !== shippingFee) {
                        throw new Error("Điều kiện mã giảm giá đã thay đổi.")
                    }
                } catch (err) {
                    setVoucher(null)
                    setVoucherError(err instanceof Error ? err.message : "Không thể kiểm tra mã giảm giá.")
                    throw new Error("Vui lòng kiểm tra lại mã giảm giá trước khi đặt hàng.")
                }
            }
            if (layCurrentUser()?.id !== userId) throw new Error("Tài khoản đã thay đổi.")
            const order = await createOrderWithStock({
                userId,
                date: new Date().toLocaleDateString("vi-VN"),
                status: "Chờ xác nhận",
                items: latestItems.map(item => ({ productId: item.productId, productName: item.name, productImage: item.image, unitPrice: item.price, quantity: item.quantity })),
                subtotal: productTotal,
                shippingFee,
                discount,
                voucherCode: validVoucher?.code ?? "",
                total,
                recipient: address.receiverName,
                phone: address.receiverPhone,
                address: formatAddress(address),
                deliveryDate: "Dự kiến 1–2 ngày làm việc",
                paymentMethod: "Thanh toán khi nhận hàng (COD)",
                paymentStatus: "Chưa thanh toán",
                note: note.trim()
            }, latestItems.map(item => item.id), address.id)
            let cartWarning = ""
            for (const item of useSupabase ? [] : latestItems) {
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
                        <label><input type="radio" name="payment" value="cod" checked readOnly />Thanh toán khi nhận hàng (COD)</label>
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
                    <div className="checkoutBox checkoutDiscount">
                        <h3>Mã giảm giá</h3>
                        <div className="checkoutVoucherRow">
                            <input className="checkoutInput" placeholder="Nhập mã giảm giá" aria-label="Mã giảm giá" value={voucherInput} disabled={saving || applyingVoucher || !!voucher} onChange={event => { setVoucherInput(event.target.value); setVoucherError("") }} />
                            <button type="button" className="checkoutVoucherButton" disabled={saving || applyingVoucher || !voucherInput.trim()} onClick={voucher ? removeVoucher : handleApplyVoucher}>{voucher ? "Bỏ mã" : applyingVoucher ? "Đang kiểm tra..." : "Áp dụng"}</button>
                        </div>
                        {voucherError && <p className="checkoutVoucherError" role="alert">{voucherError}</p>}
                        {validVoucher && <p className="checkoutVoucherSuccess" role="status">Đã áp dụng {validVoucher.code}</p>}

                    </div>
                    <div className="checkoutBox checkoutTotals">
                        <h3>Chi tiết thanh toán</h3>
                        <div className="checkoutAmount"><span>Tổng tiền sản phẩm</span><span>{formatPrice(productTotal)}</span></div>
                        <div className="checkoutAmount"><span>Phí vận chuyển</span><span>{formatPrice(shippingFee)}</span></div>
                        {validVoucher && <div className="checkoutAmount"><span>Giảm giá ({validVoucher.code})</span><span>{discount > 0 ? "−" + formatPrice(discount) : "Miễn phí vận chuyển"}</span></div>}
                        <div className="checkoutAmount checkoutTotal"><strong>Tổng thanh toán</strong><strong className="checkoutPrice">{formatPrice(total)}</strong></div>
                    </div>
                    {submitError && <p role="alert" className="checkoutNote">{submitError}</p>}
                    <button className="checkoutButton" type="button" disabled={saving || applyingVoucher || !selectedAddress || !items.length} onClick={handleOrder}>{saving ? "ĐANG ĐẶT HÀNG..." : "XÁC NHẬN ĐẶT HÀNG"}</button>
                </aside>
                </>}
            </div>
        </main>
    )
}

export default Checkout
