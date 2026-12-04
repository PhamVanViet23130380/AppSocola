import { useState } from "react";
import {Link, useSearchParams} from "react-router";
import ProductCard from "../../components/ProductCard/ProductCard";
import type { Product } from "../../data/products";
import useAPI from "../../hooks/useAPI";
import "../Products/Products.css";

const PAGE_SIZE = 8;

function SearchResults() {
    const [searchParams] = useSearchParams();
    const keyword = searchParams.get("search")?.trim() ?? "";
    const [page, setPage] = useState(1);
    const { data, loading, error } = useAPI<Product[]>("http://localhost:3000/products");

    const searchTerm = keyword.toLowerCase();
    const products = (data ?? []).filter((product) =>
        product.name.toLowerCase().includes(searchTerm)
    );
    const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
    const currentPage = Math.min(page, totalPages);
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const visibleProducts = products.slice(startIndex, startIndex + PAGE_SIZE);

    return (
        <main className="products-page">
            <div className="products-container">
                <nav className="products-breadcrumb" aria-label="Đường dẫn trang">
                    <Link to="/">Trang chủ</Link>
                    <span aria-hidden="true">/</span>
                    <span aria-current="page">Tìm kiếm “{keyword}”</span>
                </nav>

                {loading ? (
                    <p className="products-count">Đang tải sản phẩm...</p>
                ) : error ? (
                    <p className="products-count">Không thể tải sản phẩm.</p>
                ) : (
                    <>
                        <h2>Kết quả tìm kiếm cho: "{keyword}"</h2>
                        <p className="products-count products-count-search">
                            Tìm thấy {products.length} sản phẩm
                        </p>

                        {products.length === 0 ? (
                            <div className="search-empty">
                                <h3>Rất tiếc, không có sản phẩm phù hợp</h3>
                                <Link to="/san-pham" className="search-empty-link">
                                    Khám phá tất cả sản phẩm
                                </Link>
                            </div>
                        ) : (
                            <div className="products-grid">
                                {visibleProducts.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        )}

                        {totalPages > 1 && (
                            <nav className="products-pagination" aria-label="Phân trang kết quả">
                                <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                                    Trước
                                </button>

                                {Array.from({ length: totalPages }, (_, index) => {
                                    const pageNumber = index + 1;

                                    return (
                                        <button key={pageNumber} type="button" className={currentPage === pageNumber ? "is-active" : undefined} aria-current={currentPage === pageNumber ? "page" : undefined} onClick={() => setPage(pageNumber)}>
                                            {pageNumber}
                                        </button>
                                    );
                                })}

                                <button type="button" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}
                                >
                                    Sau
                                </button>
                            </nav>
                        )}
                    </>
                )}
            </div>
        </main>
    );
}
export default SearchResults;