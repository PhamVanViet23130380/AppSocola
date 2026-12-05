import { useState } from "react";
import {Link, useNavigate} from "react-router";
import "./ProductCard.css";
import type {Product} from "../../data/products";
import { getDiscountPercent, getProductPrice } from "../../utils/productPrice";
import useWishlist from "../../hooks/useWishlist";

export type ProductCardVariant = "default" | "sale" | "new" | "hot" | "recommend";

type ProductCardProps = {
  product: Product;
  onAddToCart?: (product: Product) => void;
  variant?: ProductCardVariant;
  showAddButton?: boolean;
};


type CartItem = {
  id: number
  quantity: number
  sale?: boolean
}

const formatPrice = (price: number) => `${Number(price).toLocaleString("vi-VN")}đ`;

function ProductCard({product, onAddToCart, variant = "default", showAddButton = true,}: ProductCardProps) {
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const { favoriteIds, toggleFavorite } = useWishlist();

  if (!product) return null;

  const isFavorite = favoriteIds.includes(product.id);
  const discountPercent = getDiscountPercent(product);
  const isSale = discountPercent > 0;
  const price = getProductPrice(product);
  const badge = isSale ? `-${discountPercent}%` : variant === "new" ? "NEW" : variant === "hot" ? "HOT" : "";
  const detailUrl = `/san-pham/${product.slug}`;

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(product);
      setMessage("Đã thêm vào giỏ hàng");
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem("chocoluxe-cart") || "[]");
      const cart: CartItem[] = Array.isArray(saved) ? saved : [];
      const existing = cart.find((item) => item.id === product.id && Boolean(item.sale) === isSale
      );

      if (existing) {
        existing.quantity += 1;
      } else {
        cart.push(isSale
            ? { id: product.id, quantity: 1, sale: true }
            : { id: product.id, quantity: 1 });
      }

      localStorage.setItem("chocoluxe-cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("chocoluxe-cart-updated"));
      setMessage("Đã thêm vào giỏ hàng");
    } catch {
      setMessage("Không thể lưu giỏ hàng");
    }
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

          <Link className="product-card-detail-button" to={detailUrl}>
            Xem chi tiết
          </Link>

          {showAddButton && (
              <>
                <button type="button" className="product-card-button" onClick={handleAddToCart}>
                  Thêm vào giỏ hàng
                </button>
                <p className="product-card-feedback" role="status" aria-live="polite">
                  {message || "\u00a0"}
                </p>
              </>
          )}
        </div>
      </article>
  );
}

export default ProductCard;
