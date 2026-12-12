import { useState } from "react";
import { Link } from "react-router";
import "./ProductCard.css";
import type {Product} from "../../types/product";
import { getDiscountPercent, getProductPrice } from "../../utils/productPrice";
import { getStockText, getStockClass } from "../../utils/stock";
import useAddToCart from "../../hooks/useAddToCart";
import useWishlist from "../../hooks/useWishlist";

export type ProductCardVariant = "default" | "sale" | "new" | "hot" | "recommend";

type ProductCardProps = {
  product: Product;
  variant?: ProductCardVariant;
  showAddButton?: boolean;
};


const formatPrice = (price: number) => `${Number(price).toLocaleString("vi-VN")}đ`;

function ProductCard({ product, variant = "default", showAddButton = true }: ProductCardProps) {
  const [cartError, setCartError] = useState("");
  const { addProduct, cartBusy } = useAddToCart();
  const { favoriteIds, toggleFavorite } = useWishlist();

  if (!product) return null;

  const isFavorite = favoriteIds.includes(product.id);
  const discountPercent = getDiscountPercent(product);
  const isSale = discountPercent > 0;
  const price = getProductPrice(product);
  const badge = isSale ? `-${discountPercent}%` : variant === "new" ? "NEW" : variant === "hot" ? "HOT" : "";
  const detailUrl = `/san-pham/${product.slug}`;

  const handleAddToCart = async () => {
    setCartError("");
    setCartError(await addProduct(product));
  };

  return (
      <article className="product-card">

        <div className="product-card-media">
          <Link className="product-card-image" to={detailUrl}>
            <img src={product.image} alt={product.name} loading="lazy" />
            {badge && <span className="product-card-badge">{badge}</span>}
          </Link>

          <button type="button" className="product-card-favorite" aria-label={`Yêu thích ${product.name}`} aria-pressed={isFavorite}
              onClick={() => toggleFavorite(product.id)}>
            <i className={isFavorite ? "fa-solid fa-heart" : "fa-regular fa-heart"} aria-hidden="true"/>
          </button>
        </div>


        <div className="product-card-info">
          <h3 className="product-card-name">
            <Link to={detailUrl}>{product.name}</Link>
          </h3>

          <p className="product-card-price">
            {formatPrice(price)}
            {isSale && <> <del>{formatPrice(product.price)}</del></>}
          </p>

          <p className={getStockClass(product.stock)}>{getStockText(product.stock)}</p>

          <Link className="product-card-detail-button" to={detailUrl}>
            Xem chi tiết
          </Link>

          {showAddButton && (
              <>
                <button type="button" className="product-card-button" onClick={handleAddToCart} disabled={cartBusy || !Number.isInteger(product.stock) || product.stock <= 0}>
                  {!Number.isInteger(product.stock) || product.stock <= 0 ? "Hết hàng" : "Thêm vào giỏ hàng"}
                </button>
                {cartError && <p className="product-card-feedback" role="alert">{cartError}</p>}
              </>
          )}
        </div>
      </article>
  );
}

export default ProductCard;
