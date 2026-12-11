import { recordProduct } from "../../data/behavior";
import useBehavior from "../../hooks/useBehavior";
import { rankProducts } from "../../ai/personalization";
import { PRODUCTS_API, getProductBySlugUrl } from "../../api/productApi";
import {Link, useParams} from "react-router";
import { useEffect, useState } from "react";
import { MAX_CART_QUANTITY } from "../../data/cart";
import { getStockText, getStockClass } from "../../data/stock";
import type { Product } from "../../data/products";
import useAddToCart from "../../hooks/useAddToCart";
import useAPI from "../../hooks/useAPI";
import { getDiscountPercent, getProductPrice } from "../../utils/productPrice";
import ProductReviews, {type ReviewSummary,} from "../../components/ProductReview/ProductReviews";
import ProductCarousel from "../../components/ProductCarousel/ProductCarousel";
import "./ProductDetail.css"
import useWishlist from "../../hooks/useWishlist";

function ProductDetail() {
    const { slug } = useParams<"slug">();
    return <ProductDetailContent key={slug} slug={slug || ""} />;
}

function ProductDetailContent({ slug }: { slug: string }) {
    const { data, loading, error } = useAPI<Product[]>(
        getProductBySlugUrl(slug)
    );
    const { data: productsData, loading: recommendationsLoading, error: recommendationsError } = useAPI<Product[]>(
        PRODUCTS_API
    );
    const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
    const [selectedQuantity, setSelectedQuantity] = useState<{ slug: string; value: number } | null>(null);
    const [cartNotice, setCartNotice] = useState<{ slug: string; message: string } | null>(null);
    const isDescriptionExpanded = expandedSlug === slug;
    const product = data?.[0];
    const maxQuantity = Math.min(MAX_CART_QUANTITY, Math.max(0, product && Number.isInteger(product.stock) ? product.stock : 0));
    const quantity = Math.min(maxQuantity, selectedQuantity && selectedQuantity.slug === slug ? selectedQuantity.value : 1);
    const cartMessage = cartNotice && cartNotice.slug === slug ? cartNotice.message : "";

    const { addProduct, cartBusy } = useAddToCart();
    const { favoriteIds, toggleFavorite } = useWishlist();

    const [reviewSummary, setReviewSummary] = useState<ReviewSummary | null>(null);

    const behavior = useBehavior();
    const productId = product?.id;
    useEffect(() => {
        if (!loading && !error && productId && behavior.enabled && !behavior.busy) recordProduct("view", productId);
    }, [productId, loading, error, behavior.scope, behavior.enabled, behavior.busy]);

    if (loading) {
        return (
            <main className="product-detail product-detail-empty">
                <p>Đang tải sản phẩm...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="product-detail product-detail-empty">
                <h1>Không thể tải sản phẩm</h1>
                <p>{error}. Hãy kiểm tra JSON Server.</p>
                <Link to="/san-pham">Quay lại Sản phẩm</Link>
            </main>
        );
    }

    if (!product) {
        return (
            <main className="product-detail product-detail-empty">
                <h1>Không tìm thấy sản phẩm</h1>
                <p>Sản phẩm bạn đang tìm không tồn tại.</p>
                <Link to="/">Về trang chủ</Link>
            </main>
        );
    }

    const isFavorite = favoriteIds.includes(product.id);
    const isSale = getDiscountPercent(product) > 0;

    const changeQuantity = (amount: number) => {
        setSelectedQuantity((current) => ({
            slug: product.slug,
            value: Math.min(maxQuantity, Math.max(1, (current?.slug === product.slug ? current.value : 1) + amount)),
        }));
        setCartNotice(null);
    };

    const handleAddToCart = async () => {
        setCartNotice(null);
        const message = await addProduct(product, quantity);
        if (message) setCartNotice({ slug: product.slug, message });
    };

    const recommendedProducts = rankProducts(productsData || [], behavior.enabled ? behavior.events : [], [product], [], 5);

    return (
        <main className="product-detail">
            <nav className="product-detail-breadcrumb" aria-label="Đường dẫn trang">
                <Link to="/">Trang chủ</Link>
                <span aria-hidden="true">›</span>

                <Link to="/san-pham">Sản phẩm</Link>
                <span aria-hidden="true">›</span>

                <span aria-current="page">{product.name}</span>
            </nav>

            <section className="product-detail-main">
                <div className="product-detail-img">
                    <img src={product.image} alt= {product.name} />
                </div>


                <div className="product-detail-info">
                    <div className="product-detail-title-row">
                        <h1 className="product-detail-name">{product.name}</h1>

                        <button type="button" className="product-detail-favorite" aria-label={`Yêu thích ${product.name}`} aria-pressed={isFavorite}
                                onClick={() => toggleFavorite(product.id)}>
                            <i className={isFavorite ? "fa-solid fa-heart" : "fa-regular fa-heart"} aria-hidden="true"/>
                        </button>
                    </div>


                    <div className="product-detail-rating">
                        {!reviewSummary || reviewSummary.loading ? (
                            <span>Đang tải đánh giá...</span>
                        ) : reviewSummary.error ? (
                            <span>Không thể tải đánh giá</span>
                        ) : reviewSummary.count === 0 ? (
                            <span>Chưa có đánh giá</span>
                        ) : (
                            <>
                                <span className="product-detail-stars" aria-hidden="true">
                                    {"★".repeat(Math.round(reviewSummary.averageRating))}
                                    {"☆".repeat(5 - Math.round(reviewSummary.averageRating))}
                                </span>
                                <span>
                                    {reviewSummary.averageRating.toFixed(1)}/5 · {reviewSummary.count} đánh giá
                                </span>
                            </>
                        )}
                    </div>

                    <p className="product-detail-price">
                        {getProductPrice(product).toLocaleString("vi-VN")} đ
                        {isSale && (
                            <del className="product-detail-original-price">{product.price.toLocaleString("vi-VN")} đ</del>
                        )}
                    </p>


                    <div className="product-detail-specs">
                        <div className="product-detail-spec-row">
                            <span>Khối lượng</span>
                            <strong>{product.weightGrams}g</strong>
                        </div>

                        {product.cocoaPercent != null && (
                            <div className="product-detail-spec-row">
                                <span>Tỷ lệ cacao</span>
                                <strong>{product.cocoaPercent}%</strong>
                            </div>
                        )}
                    </div>


                    <p className={getStockClass(product.stock)}>{getStockText(product.stock)}</p>

                    <div className="product-detail-purchase">
                        <p className="product-detail-quantity-label">
                            Số lượng
                        </p>

                        <div className="product-detail-actions">
                            <div className="product-detail-quantity-control">
                                <button
                                    type="button"
                                    aria-label="Giảm số lượng"
                                    onClick={() => changeQuantity(-1)}
                                    disabled={quantity <= 1 || cartBusy}
                                >
                                    −
                                </button>

                                <span aria-live="polite">{quantity}</span>

                                <button
                                    type="button"
                                    aria-label="Tăng số lượng"
                                    onClick={() => changeQuantity(1)}
                                    disabled={quantity >= maxQuantity || cartBusy}
                                >
                                    +
                                </button>
                            </div>

                            <button
                                type="button"
                                className="product-detail-add-button"
                                onClick={handleAddToCart}
                                disabled={cartBusy || maxQuantity === 0}
                            >
                                {maxQuantity === 0 ? "Hết hàng" : "Thêm vào giỏ hàng"}
                            </button>
                        </div>
                        <div role="status" aria-live="polite">{cartMessage}</div>
                    </div>

                    <div className="product-detail-support">
                        <div className="product-detail-support-row">
                            <i className="fa-regular fa-comments" aria-hidden="true"></i>
                            <div>
                                <h3>Cần tư vấn chọn socola?</h3>
                                <p>
                                    <Link to="/lien-he">Liên hệ ChocoLuxe</Link>
                                    {" "}để được hỗ trợ chọn sản phẩm và quà tặng.
                                </p>
                            </div>
                        </div>

                        <div className="product-detail-support-row">
                            <i className="fa-solid fa-box-open" aria-hidden="true"></i>
                            <div>
                                <h3>Lưu ý bảo quản</h3>
                                <p>
                                    Để nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.
                                    Tham khảo hướng dẫn trên bao bì sản phẩm.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>


            <section className="product-detail-description" aria-labelledby="product-description-heading">
                <h2 id="product-description-heading" className="product-detail-description-heading">
                    Mô tả chi tiết
                </h2>

                <div className="product-detail-description-panel">
                    <div id="product-description-content" className={`product-detail-description-content ${
                            isDescriptionExpanded ? "is-expanded" : ""
                        }`}>
                        {product.description.split("\n\n").map((block, index) => {
                            const [heading, ...content] = block.split("\n");

                            return (
                                <div
                                    className="product-detail-description-block"
                                    key={index}
                                >
                                    <h3>{heading}</h3>
                                    <p>{content.join("\n")}</p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="product-detail-description-actions">
                        <button type="button" className="product-detail-description-toggle" aria-expanded={isDescriptionExpanded} aria-controls="product-description-content"
                            onClick={() =>
                                setExpandedSlug(
                                    isDescriptionExpanded ? null : product.slug
                                )
                            }
                        >
                            {isDescriptionExpanded ? "Rút gọn" : "Xem thêm"}

                            <i className={`fa-solid ${isDescriptionExpanded ? "fa-chevron-up" : "fa-chevron-down"}`}
                               aria-hidden="true"
                            ></i>
                        </button>
                    </div>
                </div>
            </section>

            <ProductReviews
                productId={product.id}
                productName={product.name}
                onSummaryChange={setReviewSummary}
            />

            <section className="product-detail-recommendations">
                <div className="product-detail-recommendations-header">
                    <p>KHÁM PHÁ THÊM</p>
                    <h2>Có thể bạn sẽ thích</h2>
                    <span>Khám phá thêm những hương vị socola dành riêng cho bạn.</span>
                </div>

                {recommendationsLoading ? (
                    <p>Đang tải sản phẩm đề xuất...</p>
                ) : recommendationsError ? (
                    <p>Không thể tải sản phẩm đề xuất.</p>
                ) : recommendedProducts.length === 0 ? (
                    <p>Hiện chưa có sản phẩm đề xuất còn hàng.</p>
                ) : (
                    <ProductCarousel
                        key={recommendedProducts.map(p => p.id).join("-")}
                        products={recommendedProducts}
                        variant="recommend"
                        showAddButton={false}
                    />
                )}
            </section>
        </main>
    );
}

export default ProductDetail;
