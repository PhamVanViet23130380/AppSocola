import "@fortawesome/fontawesome-free/css/all.min.css"
import "./Header.css"
import { useEffect, useState } from "react"
import {Link, useNavigate} from "react-router"
import type { Product } from "../../data/products"
import { layCurrentUser, logout } from "../../data/users"
import useAPI from "../../hooks/useAPI"
import { getProductPrice } from "../../utils/productPrice"
import Cart from "../Cart/Cart"

type CartItem = { id: number; quantity: number; sale?: boolean }

function readCart(): CartItem[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem("chocoluxe-cart") || "[]")
        if (!Array.isArray(saved)) return []
        return saved.filter((item): item is CartItem =>
            typeof item === "object" && item !== null &&
            typeof item.id === "number" && Number.isInteger(item.id) &&
            typeof item.quantity === "number" && Number.isInteger(item.quantity) &&
            item.quantity > 0 && (item.sale === undefined || typeof item.sale === "boolean")
        )
    } catch {
        return []
    }
}

function Header() {
    const [searchOpen, setSearchOpen] = useState(false)
    const [cartOpen, setCartOpen] = useState(false)
    const [cartItems, setCartItems] = useState<CartItem[]>(readCart)
    const [isHeaderHidden, setIsHeaderHidden] = useState(false)
    const [searchText, setSearchText] = useState("")
    const [currentUser, setCurrentUser] = useState(layCurrentUser)
    const { data, loading, error } = useAPI<Product[]>("http://localhost:3000/products")
    const products = data ?? []
    const validIds = new Set(products.map((product) => product.id))
    const cartQuantity = cartItems.reduce(
        (total, item) => total + (validIds.has(item.id) ? item.quantity : 0),
        0
    )
    const popularProducts = products.filter((product) => product.category === "gift")

    const navigate = useNavigate()

    function xulyLogout() {
        logout()
        navigate("/", { replace: true })
    }

    useEffect(() => {
        function capNhatTaiKhoan() {
            setCurrentUser(layCurrentUser())
        }

        window.addEventListener("auth-change", capNhatTaiKhoan)
        window.addEventListener("storage", capNhatTaiKhoan)
        return () => {
            window.removeEventListener("auth-change", capNhatTaiKhoan)
            window.removeEventListener("storage", capNhatTaiKhoan)
        }
    }, [])

    useEffect(() => {
        if (!searchOpen && !cartOpen) return

        const page = document.documentElement
        const oldOverflow = page.style.overflow
        page.style.overflow = "hidden"

        return () => {
            page.style.overflow = oldOverflow
        }
    }, [searchOpen, cartOpen])

    useEffect(() => {
        let lastY = window.scrollY
        const handleScroll = () => {
            const currentY = Math.max(0, window.scrollY)

            if (currentY === 0) {
                setIsHeaderHidden(false)
                lastY = 0
                return
            }

            if (Math.abs(currentY - lastY) < 6) return

            setIsHeaderHidden(currentY < lastY)
            lastY = currentY
        }

        window.addEventListener("scroll", handleScroll, { passive: true })
        return () => window.removeEventListener("scroll", handleScroll)
    }, [])

    useEffect(() => {
        const updateCartQuantity = () => setCartItems(readCart())
        const onStorageChange = (event: StorageEvent) => {
            if (event.key === "chocoluxe-cart" || event.key === null) updateCartQuantity()
        }

        window.addEventListener("chocoluxe-cart-updated", updateCartQuantity)
        window.addEventListener("storage", onStorageChange)
        return () => {
            window.removeEventListener("chocoluxe-cart-updated", updateCartQuantity)
            window.removeEventListener("storage", onStorageChange)
        }
    }, [])

    return (
        <header className={isHeaderHidden && !searchOpen && !cartOpen ? "header header--hidden" : "header"} onFocus={() => setIsHeaderHidden(false)}>
            <a className="logoWeb" href="/" aria-label="ChocoLuxe - Trang chủ">
                <img src="/favicon.svg" alt="" />
                <span>ChocoLuxe</span>
            </a>

            <nav className="menuHeader" aria-label="Menu chính">
                <a href="/">Trang chủ</a>
                <a href="/gioi-thieu">Giới thiệu</a>
                <Link to="/san-pham">
                    Sản phẩm <span className="arrowMenu" aria-hidden="true"></span>
                </Link>
                <a href="/bo-suu-tap">
                    Sô cô la quà tặng <span className="arrowMenu" aria-hidden="true"></span>
                </a>
                <Link to="/uu-dai">Ưu đãi</Link>
                <Link to="/tin-tuc">Tin tức</Link>
            </nav>

            <div className="iconsHeader">
                <button
                    type="button"
                    aria-label={searchOpen ? "Đóng tìm kiếm" : "Mở tìm kiếm"}
                    aria-expanded={searchOpen}
                    aria-controls="searchPanel"
                    onClick={() => {
                        setCartOpen(false)
                        setSearchOpen(!searchOpen)
                    }}>
                    <i className={searchOpen ? "fa-solid fa-xmark" : "fa-solid fa-magnifying-glass"} aria-hidden="true"></i>
                </button>
                <div className="header-account-menu">
                    {currentUser ? (
                        <Link className="header-account" to="/profile" aria-label={`Thông tin cá nhân của ${currentUser.fullName}`}>
                            <i className="fa-solid fa-user" aria-hidden="true"></i>
                            <span>{currentUser.fullName}</span>
                        </Link>
                    ) : (
                        <Link to="/login" aria-label="Đăng nhập">
                            <i className="fa-regular fa-user" aria-hidden="true"></i>
                        </Link>
                    )}
                    <div className="header-account-links">
                        {currentUser ? (
                            <>
                                <Link to="/profile">Thông tin cá nhân</Link>
                                <button type="button" onClick={xulyLogout}>Đăng xuất</button>
                            </>
                        ) : (
                            <>
                                <Link to="/login">Đăng nhập</Link>
                                <Link to="/register">Đăng ký</Link>
                            </>
                        )}
                    </div>
                </div>
                <button
                    type="button"
                    className="header-cart-trigger"
                    aria-label={cartQuantity > 0 ? `Giỏ hàng, ${cartQuantity} sản phẩm` : "Giỏ hàng"}
                    onClick={() => {
                        setSearchOpen(false)
                        setCartOpen(true)
                    }}>
                    <i className="fa-solid fa-cart-shopping" aria-hidden="true"></i>
                    {cartQuantity > 0 && (
                        <span className="header-cart-count" aria-hidden="true">
                            {cartQuantity > 99 ? "99+" : cartQuantity}
                        </span>
                    )}
                </button>
            </div>

            {searchOpen && (
                <button
                    className="searchBackdrop"
                    type="button"
                    aria-label="Đóng tìm kiếm"
                    onClick={() => setSearchOpen(false)}
                />
            )}

            {searchOpen && (
                <div className="searchPanel" id="searchPanel" role="search">
                    <div className="searchHeading">
                        <h2>TÌM KIẾM</h2>
                        <button className="searchPanelClose" type="button" onClick={() => setSearchOpen(false)} aria-label="Đóng tìm kiếm">
                            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        </button>
                    </div>

                    <form className="searchForm" onSubmit={(event) => {event.preventDefault();
                        const keyword = searchText.trim();
                        if (!keyword) return;

                        const params = new URLSearchParams({ search: keyword });

                        setSearchOpen(false);
                        navigate(`/tim-kiem?${params.toString()}`);
                    }}
                    >
                        <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                        <input className="searchInput" type="text" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Tìm kiếm..." aria-label="Nhập nội dung cần tìm" />
                    </form>

                    {loading ? (
                        <p className="searchEmpty">Đang tải sản phẩm...</p>
                    ) : error ? (
                        <p className="searchEmpty">Không thể kết nối API. Hãy kiểm tra JSON Server.</p>
                    ) : searchText.trim() ? (
                        <p className="searchEmpty" aria-live="polite">Không tìm thấy sản phẩm</p>
                    ) : (
                        <>
                            <div className="popularSearches">
                                <h3>PHỔ BIẾN</h3>
                                <button type="button" onClick={() => setSearchText("Mừng Lễ Giáng Sinh")}>Mừng Lễ Giáng Sinh</button>
                                <button type="button" onClick={() => setSearchText("Sản Phẩm Bán Chạy")}>Sản Phẩm Bán Chạy</button>
                                <button type="button" onClick={() => setSearchText("Quà Tặng")}>Quà Tặng</button>
                                <button type="button" onClick={() => setSearchText("Đạt Giải Thưởng")}>Đạt Giải Thưởng</button>
                            </div>

                            <div className="searchProducts">
                                {popularProducts.map((product) => (
                                    <article className="searchProduct" key={product.id}>
                                        <div className="searchProductImage">
                                            <span className="searchProductBadge">BÁN CHẠY</span>
                                            <img src={product.image} alt={product.name} />
                                        </div>
                                        <h3>{product.name}</h3>
                                        <p>{getProductPrice(product).toLocaleString("vi-VN")} Đ</p>
                                    </article>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            )}
            {cartOpen && <Cart onClose={() => setCartOpen(false)} />}
        </header>
    )
}

export default Header
