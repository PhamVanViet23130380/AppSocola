import useBestSellers from "../../hooks/useBestSellers";
import PersonalizedProducts from "../../components/PersonalizedProducts/PersonalizedProducts";
import { CATEGORIES_API, PRODUCTS_API, type Category } from "../../api/productApi";
import {Link} from "react-router";
import "./Home.css";
import type { Product } from "../../types/product";
import useAPI from "../../hooks/useAPI";
import { getDiscountPercent } from "../../utils/productPrice";
import ProductCarousel from "../../components/ProductCarousel/ProductCarousel";
import { websiteImages } from "../../constants/websiteImages";

const bannerHome = websiteImages.homeBanner;

function Home() {
    const { data, loading, error } = useAPI<Product[]>(PRODUCTS_API);

    const {data: categories, loading: categoriesLoading, error: categoriesError,} = useAPI<Category[]>(CATEGORIES_API);

    const products = data || [];

    const { data: bestSellerStats, loading: ordersLoading, error: ordersError } = useBestSellers();
    const soldByProduct = new Map(bestSellerStats.map(item => [Number(item.product_id), Number(item.sold_quantity)]));
    const bestSellerProducts = products
        .filter(product => (soldByProduct.get(Number(product.id)) ?? 0) > 0)
        .sort((a, b) => (soldByProduct.get(Number(b.id)) ?? 0) - (soldByProduct.get(Number(a.id)) ?? 0) || Number(a.id) - Number(b.id))
        .slice(0, 5);

    const flashSaleProducts = products.filter((product) => getDiscountPercent(product) > 0).slice(0, 5);
    const newProducts = products.map((product) => ({product, createdTime: Date.parse(product.createdAt ?? ""),}))
        .filter(({ createdTime }) => Number.isFinite(createdTime))
        .sort((a, b) => b.createdTime - a.createdTime)
        .slice(0, 6)
        .map(({ product }) => product);

    return (
        <main className="home-page">
            <section className="home-banner">
                <div className="banner-content">
                    <p className="banner-shop-name">ChocoLuxe</p>
                    <h1 className="banner-title">
                        Một chút ngọt ngào,
                        <span>Ngàn lời yêu thương.</span>
                    </h1>
                    <p className="banner-description">
                        Khám phá thế giới socola tinh tế, nơi mỗi hương vị là một câu chuyện và mỗi món quà là một cách
                        gửi trao cảm xúc.
                    </p>

                    <div className="banner-actions">
                        <Link to="/san-pham" className="home-button banner-explore-btn">
                            Khám phá sản phẩm
                        </Link>

                        <Link to="/bo-suu-tap" className="home-button collection-btn">
                            Bộ sưu tập quà tặng
                        </Link>
                    </div>
                </div>



                <div className="banner-visual">
                    <img className="banner-real-photo" src={bannerHome} alt="Socola ChocoLuxe" />
                </div>

            </section>



            <section className="home-category">
                <div className="category-header">
                    <p>KHÁM PHÁ CHOCOLUXE</p>
                    <h2>Danh mục sản phẩm</h2>
                    <p>Chọn hương vị socola dành riêng cho bạn</p>
                </div>

                <div className="category-grid">
                    {categoriesLoading ? (
                        <p>Đang tải danh mục...</p>
                    ) : categoriesError ? (
                        <p role="alert">Không thể tải danh mục sản phẩm.</p>
                    ) : (
                        (categories ?? []).map((category) => (
                            <Link key={category.id} to={`/san-pham?category=${encodeURIComponent(category.slug)}`} className="category-card">
                                <div className="category-image">
                                    <img src={category.image} alt="" />
                                </div>
                                <h3>{category.name}</h3>
                                <span>Khám phá danh mục</span>
                            </Link>
                        ))
                    )}
                </div>

                <div className="category-all">
                    <Link to="/san-pham" className="category-all-button">
                        Xem tất cả sản phẩm
                    </Link>
                </div>
            </section>



            <section className="home-flashsale">
                <div className="flashsale-header">
                    <div className="flashsale-heading">
                        <p>Ưu đãi giới hạn</p>
                        <h2>Flash Sale</h2>
                        <p>Ngọt ngào trong từng hương vị, nhẹ nhàng trong từng mức giá.</p>
                    </div>

                    <div className="flashsale-time">
                        <span>Kết thúc sau</span>
                        <strong>02 : 15 : 30</strong>
                    </div>
                </div>

                <div className="flashsale-products">
                    {loading ? (
                        <p>Đang tải sản phẩm...</p>
                    ) : error ? (
                        <p>Không thể tải sản phẩm. Vui lòng thử lại.</p>
                    ) : flashSaleProducts.length === 0 ? (
                        <p>Chưa có sản phẩm.</p>
                    ) : (
                        <ProductCarousel products={flashSaleProducts} variant="sale" />
                    )}
                </div>

            </section>




            <section className="home-new-products">
                <div className="new-products-header">
                    <p>KHÁM PHÁ HƯƠNG VỊ MỚI</p>
                    <h2>Sản phẩm mới</h2>
                    <p>Những hương vị mới, mang đến trải nghiệm ngọt ngào đầy cảm hứng.</p>
                </div>

                {loading ? (
                    <p>Đang tải sản phẩm...</p>
                ) : error ? (
                    <p>Không thể tải sản phẩm. Vui lòng thử lại.</p>
                ) : newProducts.length === 0 ? (
                    <p>Chưa có sản phẩm mới.</p>
                ) : (
                    <ProductCarousel products={newProducts} variant="new" />
                )}
            </section>



            <section className="home-bestseller">
                <div className="bestseller-header">
                    <p>HƯƠNG VỊ ĐƯỢC YÊU THÍCH</p>
                    <h2>Sản phẩm bán chạy</h2>
                    <p>Những hương vị được yêu thích và lựa chọn nhiều nhất tại ChocoLuxe.</p>
                </div>

                {loading || ordersLoading ? (
                    <p>Đang tải sản phẩm bán chạy...</p>
                ) : error || ordersError ? (
                    <p role="alert">
                        Không thể tải sản phẩm bán chạy. Vui lòng thử lại.
                    </p>
                ) : bestSellerProducts.length === 0 ? (
                    <p>Chưa có sản phẩm bán chạy.</p>
                ) : (
                    <ProductCarousel key={bestSellerProducts.map(product => product.id).join("-")} products={bestSellerProducts} variant="hot" />
                )}
            </section>

            <PersonalizedProducts products={products} loading={loading} error={error} />
        </main>
    )
}

export default Home
