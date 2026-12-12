import { rankProducts } from "../../ai/personalization";
import useBehavior from "../../hooks/useBehavior";
import { getProductPrice } from "../../utils/productPrice";
import { useEffect, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useLocation } from "react-router"
import { PRODUCTS_API } from "../../api/productApi"
import type { Product } from "../../types/product"
import useAPI from "../../hooks/useAPI"
import { getStockText, getStockClass } from "../../utils/stock"
import { MAX_CART_QUANTITY } from "../../api/cartApi"
import { changeQuantity, loadCart, removeFromCart, toggleAll, toggleItem } from "../../store/cartSlice"
import type { AppDispatch, RootState } from "../../store/store"
import "./Cart.css"

type CartProps = {
    onClose: () => void;
};

function formatPrice(price: number) {
    return `${price.toLocaleString("vi-VN")} đ`;
}

function Cart({ onClose }: CartProps) {
    const dispatch = useDispatch<AppDispatch>();
    const location = useLocation();
    const { items, selectedIds, userId, status, saving, error } = useSelector((state: RootState) => state.cart);
    const selectAllRef = useRef<HTMLInputElement>(null);
    const selectedItems = items.filter((item) => selectedIds.includes(item.id));
    const { data: products, loading: stockLoading, error: stockError } = useAPI<Product[]>(PRODUCTS_API);
    const behavior = useBehavior();
    const cartProductIds = items.map(item => item.productId);
    const context = (products ?? []).filter(product => cartProductIds.includes(product.id));
    const suggested = rankProducts(products ?? [], behavior.enabled ? behavior.events : [], context, cartProductIds, 2);
    function getStock(productId: number) {
        const stock = products?.find(product => product.id === productId)?.stock;
        return Number.isInteger(stock) && stock !== undefined ? Math.max(0, stock) : 0;
    }
    const invalidSelection = selectedItems.some(item => item.quantity > getStock(item.productId));
    const selectedQuantity = selectedItems.reduce((total, item) => total + item.quantity, 0);
    const subtotal = selectedItems.reduce((total, item) => total + item.price * item.quantity, 0);
    const allSelected = items.length > 0 && selectedItems.length === items.length;
    const partlySelected = selectedItems.length > 0 && !allSelected;

    useEffect(() => {
        if (selectAllRef.current) {
            selectAllRef.current.indeterminate = partlySelected;
        }
    }, [partlySelected]);

    return (
        <div className="cartOverlay">
            <button
                className="cartBackdrop"
                type="button"
                aria-label="Đóng giỏ hàng"
                onClick={onClose}></button>

            <aside className="cartPanel" id="cartPanel" role="dialog" aria-modal="true" aria-labelledby="cartTitle">
                <div className="cartHeader">
                    <div className="cartTitleRow">
                        <h2 id="cartTitle">GIỎ HÀNG</h2>
                    </div>
                    <button className="cartCloseButton" type="button" aria-label="Đóng giỏ hàng" onClick={onClose}>
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                    </button>
                </div>

                {userId === null ? (
                    <div className="cartEmptyState">
                        <p>Vui lòng đăng nhập để xem giỏ hàng.</p>
                        <Link className="cartShopButton" to="/login"
                              state={{ from: location.pathname + location.search + location.hash }} onClick={onClose}>
                            Đăng nhập
                        </Link>
                    </div>
                ) : status === "idle" || status === "loading" ? (
                    <div className="cartEmptyState">
                        <p role="status">Đang tải giỏ hàng...</p>
                    </div>
                ) : status === "error" ? (
                    <div className="cartEmptyState">
                        <p role="alert">{error}</p>
                        <button className="cartShopButton" type="button" onClick={() => dispatch(loadCart(userId))}>Thử lại</button>
                    </div>
                ) : items.length === 0 ? (
                    <div className="cartEmptyState">
                        <div className="cartEmptyIcon" aria-hidden="true">
                            <i className="fa-solid fa-cart-shopping"></i>
                            <i className="fa-solid fa-circle-xmark"></i>
                        </div>
                        <p>Giỏ hàng của bạn hiện đang trống.</p>
                        <Link className="cartShopButton" to="/san-pham" onClick={onClose}>BẮT ĐẦU MUA SẮM</Link>
                    </div>
                ) : (
                    <>
                        <div className="cartItems">
                            <label className="cartSelectAll">
                                <input ref={selectAllRef} type="checkbox" checked={allSelected}
                                       onChange={() => dispatch(toggleAll())} />
                                Chọn tất cả
                            </label>
                            {items.map((item) => (
                                <article className="cartItem" key={item.id}>
                                    <input className="cartSelectItem" type="checkbox" checked={selectedIds.includes(item.id)} onChange={() => dispatch(toggleItem(item.id))} aria-label={`Chọn ${item.name}`} />
                                    <Link className="cartItemImage" to={`/san-pham/${item.slug}`} onClick={onClose}>
                                        <img src={item.image} alt={item.name} />
                                    </Link>
                                    <div className="cartItemInfo">
                                        <Link className="cartItemName" to={`/san-pham/${item.slug}`} onClick={onClose}>
                                            {item.name}
                                        </Link>
                                        <p className="cartItemPrice">
                                            {item.weightGrams > 0 && <>Khối lượng {item.weightGrams} g<br /></>}
                                            Đơn giá <span className="cartPriceValue">{formatPrice(item.price)}</span>
                                            {item.price < item.originalPrice && <> <del>{formatPrice(item.originalPrice)}</del></>}
                                            <br />
                                            Thành tiền <strong className="cartPriceValue">{formatPrice(item.price * item.quantity)}</strong>
                                        </p>
                                        {!stockLoading && !stockError && <p className={getStockClass(getStock(item.productId))}>{getStockText(getStock(item.productId))}</p>}
                                        {!stockLoading && !stockError && item.quantity > getStock(item.productId) && <p className="stock-status stock-empty">Vui lòng giảm số lượng hoặc bỏ chọn sản phẩm.</p>}
                                        <div className="cartItemQuantity" aria-label={`Số lượng ${item.name}`}>
                                            <button type="button" disabled={item.quantity <= 1} aria-disabled={saving || undefined} onClick={() => {if (!saving) dispatch(changeQuantity({ id: item.id, quantity: item.quantity - 1 }));}} aria-label={`Giảm số lượng ${item.name}`}>−</button>
                                            <span>{item.quantity}</span>
                                            <button type="button" disabled={stockLoading || !!stockError || item.quantity >= Math.min(MAX_CART_QUANTITY, getStock(item.productId))} aria-disabled={saving || undefined} onClick={() => {if (!saving) dispatch(changeQuantity({ id: item.id, quantity: item.quantity + 1 }));}} aria-label={`Tăng số lượng ${item.name}`}>+</button>
                                        </div>
                                    </div>
                                    <button type="button" className="cartItemRemove" aria-disabled={saving || undefined} onClick={() => {if (!saving) dispatch(removeFromCart(item.id));}} aria-label={`Xóa ${item.name} khỏi giỏ hàng`}><i className="fa-solid fa-trash" aria-hidden="true"></i></button>
                                </article>
                            ))}
                            {!stockLoading && !stockError && suggested.length > 0 && (
                                <section className="cartRecommendations">
                                    <h3>Gợi ý mua thêm</h3>
                                    {suggested.map(product => (
                                        <Link key={product.id} to={`/san-pham/${product.slug}`} onClick={onClose}>
                                            <img src={product.image} alt="" loading="lazy" />
                                            <span>{product.name}<small>{formatPrice(getProductPrice(product))}</small></span>
                                        </Link>
                                    ))}
                                </section>
                            )}
                        </div>
                        <div className="cartSummary">
                            <div className="cartSubtotal">
                                <span>Tạm tính ({selectedQuantity} sản phẩm đã chọn)</span>
                                <strong className="cartPriceValue">{formatPrice(subtotal)}</strong>
                            </div>
                            {stockLoading && <p>Đang kiểm tra tồn kho...</p>}
                            {stockError && <p className="stock-status stock-empty">Không thể kiểm tra tồn kho. Vui lòng mở lại giỏ hàng.</p>}
                            {invalidSelection && !stockLoading && !stockError && <p className="stock-status stock-empty">Sản phẩm đã chọn vượt quá tồn kho.</p>}
                            <div className="cartActions">
                                <Link className="cartContinue" to="/san-pham" onClick={onClose}>Tiếp tục mua sắm</Link>
                                {selectedIds.length > 0 && !stockLoading && !stockError && !invalidSelection ? (
                                    <Link className="cartCheckout" to="/order" state={{ userId, cartItemIds: selectedIds }} aria-disabled={saving || undefined} onClick={(event) => {
                                        if (saving) {
                                            event.preventDefault();
                                            return;
                                        }
                                        onClose();
                                    }}>Đặt hàng</Link>
                                ) : (
                                    <button className="cartCheckout" type="button" disabled>Đặt hàng</button>
                                )}
                            </div>
                        </div>
                    </>
                )}
                {status === "ready" && error && userId !== null && (
                    <div className="cartError">
                        <p role="alert">{error}</p>
                        <button className="cartContinue" type="button" onClick={() => dispatch(loadCart(userId))}>
                            Tải lại giỏ hàng
                        </button>
                    </div>
                )}
            </aside>
        </div>
    );
}

export default Cart
