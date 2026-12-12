import { PRODUCTS_API } from "../../api/productApi";
import { Link, useSearchParams } from "react-router";
import type { Product } from "../../types/product";
import { productCategories } from "../../constants/productCategories";
import useAPI from "../../hooks/useAPI";
import { getProductPrice } from "../../utils/productPrice";
import ProductCard from "../../components/ProductCard/ProductCard";
import Pagination from "../../components/common/Pagination";
import "./Products.css";

function Products() {
  const { data, loading, error } = useAPI<Product[]>(PRODUCTS_API);
  const products = data || [];
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get("category") ?? "all";
  const priceRange = searchParams.get("price") ?? "all";
  const sortBy = searchParams.get("sort") ?? "default";

  const requestedPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  function setPage(value: number) {
    const params = new URLSearchParams(searchParams);

    if (value === 1) {
      params.delete("page");
    } else {
      params.set("page", String(value));
    }

    setSearchParams(params);
  }

  function updateFilters(values: Record<string, string>) {
    const params = new URLSearchParams(searchParams);

    for (const [key, value] of Object.entries(values)) {
      if (value === "all" || value === "default") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    params.delete("page");
    setSearchParams(params);
  }

  const filteredProducts = products.filter((product) => {
    const matchCategory = category === "all" || product.category === category;
    const price = getProductPrice(product);
    const matchPrice = priceRange === "all"
        || (priceRange === "under-150" && price < 150000)
        || (priceRange === "150-250" && price >= 150000 && price < 250000)
        || (priceRange === "over-250" && price >= 250000);
    return matchCategory && matchPrice;
  });

  const sortedProducts = [...filteredProducts];
  if (sortBy === "price-asc") sortedProducts.sort((a, b) => getProductPrice(a) - getProductPrice(b));
  if (sortBy === "price-desc") sortedProducts.sort((a, b) => getProductPrice(b) - getProductPrice(a));

  const PAGE_SIZE = 8;
  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleProducts = sortedProducts.slice(firstIndex, firstIndex + PAGE_SIZE);

  return (
    <main className="products-page">
      <div className="products-container">
        <nav className="products-breadcrumb" aria-label="Đường dẫn trang">
          <Link to="/">Trang chủ</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Sản phẩm</span>
        </nav>

        <header className="products-heading">
          <p className="products-eyebrow">CHOCOLUXE</p>
          <h1>Sản phẩm socola</h1>
          <p>Khám phá những hương vị socola dành cho bạn và người thân.</p>
        </header>
        <section className="products-toolbar" aria-label="Bộ lọc sản phẩm">
          <label className="products-filter">
            <span>Danh mục</span>
            <select value={category} onChange={(event) => updateFilters({ category: event.target.value })}>
              {productCategories.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </label>

          <label className="products-filter">
            <span>Khoảng giá</span>
            <select value={priceRange} onChange={(event) => updateFilters({ price: event.target.value })}>
              <option value="all">Tất cả mức giá</option>
              <option value="under-150">Dưới 150.000đ</option>
              <option value="150-250">Từ 150.000đ đến dưới 250.000đ</option>
              <option value="over-250">Từ 250.000đ trở lên</option>
            </select>
          </label>

          <label className="products-filter">
            <span>Sắp xếp theo</span>
            <select value={sortBy} onChange={(event) => updateFilters({ sort: event.target.value })}>
              <option value="default">Mặc định</option>
              <option value="price-asc">Giá thấp đến cao</option>
              <option value="price-desc">Giá cao đến thấp</option>
            </select>
          </label>

          {(category !== "all" || priceRange !== "all") && (
            <button type="button" className="products-clear-filters" onClick={() => updateFilters({ category: "all", price: "all" })}>
              Xóa bộ lọc
            </button>
          )}
        </section>

        <section className="products-list" aria-label="Danh sách sản phẩm">
          <div className="products-list-top">
            <h2>Danh sách sản phẩm</h2>
          <p className="products-count">
            {loading
              ? "Đang tải sản phẩm..."
              : error
                ? "Không thể tải sản phẩm"
                : sortedProducts.length === 0
                  ? "Không có sản phẩm phù hợp"
                  : `Hiển thị ${firstIndex + visibleProducts.length} / ${sortedProducts.length} sản phẩm`}
          </p>
          </div>
          {loading ? (
            <p className="products-empty">Đang tải sản phẩm...</p>
          ) : error ? (
            <p className="products-empty">{error}. Vui lòng thử lại.</p>
          ) : visibleProducts.length > 0 ? (
            <div className="products-grid">
              {visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <p className="products-empty">Không có sản phẩm phù hợp. Bạn hãy chọn lại bộ lọc.</p>
          )}

            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} label="Phân trang sản phẩm" />
        </section>
      </div>
    </main>
  );
}

export default Products;
