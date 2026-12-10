import { Fragment } from "react";

type PaginationProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    label: string;
};

function Pagination({ currentPage, totalPages, onPageChange, label }: PaginationProps) {
    if (totalPages <= 1) return null;

    let firstPage = 2;
    let lastPage = totalPages - 1;

    if (totalPages > 7) {
        if (currentPage <= 4) {
            lastPage = 5;
        } else if (currentPage >= totalPages - 3) {
            firstPage = totalPages - 4;
        } else {
            firstPage = currentPage - 1;
            lastPage = currentPage + 1;
        }
    }

    const pages = [1];
    for (let page = firstPage; page <= lastPage; page++) {
        pages.push(page);
    }
    pages.push(totalPages);

    return (
        <nav className="products-pagination" aria-label={label}>
            <button type="button" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
                Trước
            </button>
            {pages.map((page, index) => (
                <Fragment key={page}>
                    {index > 0 && page > pages[index - 1] + 1 && (
                        <span className="paginationDots" aria-hidden="true">…</span>
                    )}
                    <button
                        type="button"
                        className={currentPage === page ? "is-active" : undefined}
                        aria-current={currentPage === page ? "page" : undefined}
                        onClick={() => onPageChange(page)}
                    >
                        {page}
                    </button>
                </Fragment>
            ))}
            <button type="button" disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
                Sau
            </button>
        </nav>
    );
}

export default Pagination;
