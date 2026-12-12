import { PRODUCTS_API } from "../../api/productApi";
import { Link } from "react-router";
import ProductCard from "../../components/ProductCard/ProductCard";
import type { Product } from "../../types/product";
import useAPI from "../../hooks/useAPI";
import useWishlist from "../../hooks/useWishlist";
import "../Products/Products.css";
import { logout } from "../../api/authApi";

function Wishlist() {
    const { favoriteIds, wishlistLoading, wishlistError } = useWishlist();
    const { data, loading, error } = useAPI<Product[]>(
        PRODUCTS_API
    );

    const favoriteProducts = (data ?? []).filter((product) =>
        favoriteIds.includes(product.id)
    );

    return (
        <main className="profilePage">
            <div className="profileLayout">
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
                    <Link to="/profile/orders" className="profileMenuLink">
                        <i className="fa-solid fa-receipt" aria-hidden="true"></i>
                        <span>Đơn hàng của tôi</span>
                    </Link>
                    <Link to="/profile/yeu-thich" className="profileMenuLink profileMenuActive">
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

                <section className="profileContent">
                    <h1>Sản phẩm yêu thích</h1>

                    {loading || wishlistLoading ? (
                        <p>Đang tải sản phẩm yêu thích...</p>
                    ) : error || wishlistError ? (
                        <p role="alert">{wishlistError || "Không thể tải sản phẩm."}</p>
                    ) : favoriteProducts.length === 0 ? (
                        <div>
                            <p>Bạn chưa có sản phẩm yêu thích.</p>
                            <Link to="/san-pham" className="wishlist-explore-button">Khám phá sản phẩm</Link>
                        </div>
                    ) : (
                        <div className="wishlist-list">
                            {favoriteProducts.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>

    );
}

export default Wishlist;