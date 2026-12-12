import { searchCategory } from "../../ai/personalization";
import { recordSearch } from "../../api/behaviorApi";
import useBehavior from "../../hooks/useBehavior";
import { PRODUCTS_API } from "../../api/productApi";
import { useEffect } from "react";
import {Link, useSearchParams} from "react-router";
import ProductCard from "../../components/ProductCard/ProductCard";
import Pagination from "../../components/common/Pagination";
import type { Product } from "../../types/product";
import useAPI from "../../hooks/useAPI";
import "../Products/Products.css";

const PAGE_SIZE = 8;

function SearchResults() {
    const [searchParams, setSearchParams] = useSearchParams();
    const keyword = searchParams.get("search")?.trim() ?? "";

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
    const { data, loading, error } = useAPI<Product[]>(PRODUCTS_API);

    const searchTerm = keyword.toLowerCase();
    const products = (data ?? []).filter((product) =>
        product.name.toLowerCase().includes(searchTerm)
    );
    const behavior = useBehavior();
    const category = searchCategory(products);
    useEffect(() => {
        if (keyword && category && !loading && !error && behavior.enabled && !behavior.busy) recordSearch(category);
    }, [keyword, category, loading, error, behavior.scope, behavior.enabled, behavior.busy]);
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

                        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} label="Phân trang kết quả" />
                    </>
                )}
            </div>
        </main>
    );
}
export default SearchResults;
