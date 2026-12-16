import { PRODUCTS_API } from "../../api/productApi";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { Product } from "../../types/product";
import { productCategories } from "../../constants/productCategories";
import ProductCard from "../../components/ProductCard/ProductCard";
import useAPI from "../../hooks/useAPI";
import { getDiscountPercent, getProductPrice } from "../../utils/productPrice";
import "./Offers.css";

import { apiRequest } from "../../api/apiConfig";
import { layCurrentUser } from "../../api/authApi";
import type { Voucher } from "../../types/voucher";

function VoucherList() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [status, setStatus] = useState("Đang tải mã giảm giá…");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let current = true;
    async function load() {
      try {
        const data = await apiRequest<Voucher[]>("/vouchers");
        if (!current) return;
        const active = data.filter(v => v.active && v.code.trim() &&
          (v.type === "shipping" || (v.type === "percent" && v.value > 0 && v.value <= 100)));
        setVouchers(active);
        setStatus(active.length ? "" : "Chưa có mã giảm giá khả dụng.");
      } catch {
        if (current) setStatus("Không tải được mã giảm giá. Vui lòng tải lại trang.");
      }
    }
    void load();
    return () => { current = false; };
  }, []);

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Đã sao chép mã " + code + ". Bạn có thể dán mã khi thanh toán.");
    } catch {
      setMessage("Hãy nhấn vào ô mã " + code + " để chọn, rồi sao chép thủ công.");
    }
  }

  return (
    <section className="offers-vouchers" aria-labelledby="voucher-title">
      <h2 id="voucher-title">Mã giảm giá</h2>
      {status ? <p role="status">{status} {!layCurrentUser() && !status.startsWith("Đang") &&
        <Link to="/login">Đăng nhập để kiểm tra mã</Link>}</p> : (
        <>
          <div className="offers-voucher-grid">
            {vouchers.map(v => (
              <article className="offers-ticket" key={v.id}>
                <div>
                  <h3>{v.type === "shipping" ? "Miễn phí vận chuyển" : "Giảm " + v.value + "%"}</h3>
                  <span>{v.minSubtotal > 0 ? "Đơn từ " + v.minSubtotal.toLocaleString("vi-VN") + " đ" : "Không yêu cầu giá trị đơn tối thiểu"}</span>
                </div>
                <div className="offers-ticket-code">
                  <input readOnly value={v.code} aria-label={"Mã " + v.code}
                    onClick={event => event.currentTarget.select()} onFocus={event => event.currentTarget.select()} />
                  <button type="button" onClick={() => void copyCode(v.code)}>Sao chép mã</button>
                </div>
              </article>
            ))}
          </div>
          <p role="status">{message}</p>
        </>
      )}
    </section>
  );
}

function Offers() {
  const { data, loading, error } = useAPI<Product[]>(PRODUCTS_API);
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const saleProducts = (data ?? []).filter((product) => getDiscountPercent(product) > 0);
  const maxDiscount = Math.max(0, ...saleProducts.map((product) => getDiscountPercent(product)));
  const filteredProducts = saleProducts.filter((product) => category === "all" || product.category === category);
  const sortedProducts = [...filteredProducts];

  if (sortBy === "price-asc") {
    sortedProducts.sort((a, b) => getProductPrice(a) - getProductPrice(b));
  }
  if (sortBy === "price-desc") {
    sortedProducts.sort((a, b) => getProductPrice(b) - getProductPrice(a));
  }
  if (sortBy === "discount-desc") {
    sortedProducts.sort((a, b) => getDiscountPercent(b) - getDiscountPercent(a));
  }

  return (
    <main className="offers-page">
      <div className="offers-container">
        <nav className="offers-breadcrumb" aria-label="Đường dẫn trang">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <span>Ưu đãi</span>
        </nav>

        <section className="offers-hero">
          <div className="offers-hero-info">
            <p className="offers-eyebrow">CHOCOLUXE · ƯU ĐÃI ĐẶC BIỆT</p>
            <h1>Thêm một chút ngọt ngào, tiết kiệm nhiều hơn</h1>
            <p className="offers-hero-text">Khám phá những sản phẩm socola đang có giá ưu đãi. Chọn hương vị bạn thích và thêm ngay vào giỏ hàng.</p>
            <div className="offers-hero-bottom">
              <span className="offers-sale-highlight">
                {maxDiscount > 0 ? `GIẢM ĐẾN ${maxDiscount}%` : "GIÁ ƯU ĐÃI"}
              </span>
              <a href="#danh-sach-uu-dai" className="offers-explore">Xem sản phẩm ưu đãi →</a>
            </div>
          </div>
          <div className="offers-hero-image">
            <img src="https://res.cloudinary.com/oudlwfka/image/upload/v1796739109/chocoluxe/products/socola-den-70.jpg" alt="Socola đen ChocoLuxe" />
            <span className="offers-image-label">CHOCOLUXE SPECIAL</span>
          </div>
        </section>

        <VoucherList />

        <section className="offers-main" id="danh-sach-uu-dai">
          <div className="offers-heading">
            <div>
              <p className="offers-section-label">MUA SẮM TIẾT KIỆM</p>
              <h2>Sản phẩm đang ưu đãi</h2>
            </div>
            <Link to="/san-pham" className="offers-all-link">Xem tất cả sản phẩm →</Link>
          </div>

          <div className="offers-toolbar">
            <label>
              <span>Danh mục</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {productCategories.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Sắp xếp theo</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <option value="default">Mặc định</option>
                <option value="price-asc">Giá ưu đãi tăng dần</option>
                <option value="price-desc">Giá ưu đãi giảm dần</option>
                <option value="discount-desc">Mức giảm cao nhất</option>
              </select>
            </label>
          </div>

          {loading ? (
            <p className="offers-message">Đang tải sản phẩm ưu đãi...</p>
          ) : error ? (
            <p className="offers-message">Không thể kết nối API. Vui lòng thử lại.</p>
          ) : (
            <>
              <p className="offers-count">Có {sortedProducts.length} sản phẩm ưu đãi phù hợp</p>
              {sortedProducts.length > 0 ? (
                <div className="offers-grid">
                  {sortedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} variant="sale" />
                  ))}
                </div>
              ) : (
                <p className="offers-message">Chưa có sản phẩm ưu đãi trong danh mục này.</p>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Offers;

