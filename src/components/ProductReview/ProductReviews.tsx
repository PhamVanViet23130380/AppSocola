import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { useSearchParams } from "react-router";
import { createProductReview, checkReviewPermission, type Review } from "../../api/reviewApi";
import { API_BASE_URL } from "../../api/apiConfig";
import { layCurrentUser } from "../../api/authApi";
import useAPI from "../../hooks/useAPI";
import "./ProductReviews.css";

const REVIEWS_URL = `${API_BASE_URL}/reviews`;

export type ReviewSummary = {
    averageRating: number;
    count: number;
    loading: boolean;
    error: string;
};

type ProductReviewsProps = {
    productId: number;
    productName: string;
    onSummaryChange: (summary: ReviewSummary) => void;
};


function ProductReviews({productId, productName, onSummaryChange,}: ProductReviewsProps) {
    const [params] = useSearchParams();
    const fromOrder = params.get("review") === "1";
    const sectionRef = useRef<HTMLElement>(null);
    const [showForm, setShowForm] = useState(false);
    const [checking, setChecking] = useState(fromOrder);
    const [rating, setRating] = useState(0);
    const [content, setContent] = useState("");
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newReviews, setNewReviews] = useState<Review[]>([]);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const { data, loading, error: loadError } = useAPI<Review[]>(
        `${REVIEWS_URL}?productId=${productId}`
    );
    const reviews = [...newReviews, ...(data ?? []).filter(review => !newReviews.some(saved => saved.id === review.id))]
        .filter(review => Number(review.productId) === productId)
        .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0) || Number(b.id) - Number(a.id));

    useEffect(() => {
        if (!fromOrder) return;
        let active = true;
        sectionRef.current?.scrollIntoView({ block: "start" });
        checkReviewPermission(productId).then(() => {
            if (active) setShowForm(true);
        }).catch(err => {
            if (active) setError(err instanceof Error ? err.message : "Không thể kiểm tra quyền đánh giá.");
        }).finally(() => {
            if (active) setChecking(false);
        });
        return () => { active = false; };
    }, [fromOrder, productId]);

    async function toggleForm() {
        if (showForm) {
            setShowForm(false);
            setError("");
            return;
        }
        setChecking(true);
        setError("");
        try {
            await checkReviewPermission(productId);
            setShowForm(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Không thể kiểm tra quyền đánh giá.");
        } finally {
            setChecking(false);
        }
    }

    const ratingLabels = [
        "Rất không hài lòng",
        "Không hài lòng",
        "Bình thường",
        "Hài lòng",
        "Rất hài lòng"
    ];
    const averageRating = reviews.length > 0 ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length : 0;

    const reviewCount = reviews.length;

    useEffect(() => {onSummaryChange({
            averageRating,
            count: reviewCount,
            loading,
            error: loadError,
        });
    }, [onSummaryChange, averageRating, reviewCount, loading, loadError]);

    async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting || loading || loadError) return;

        const currentUser = layCurrentUser();
        if (!currentUser) {
            setError("Bạn cần đăng nhập để gửi đánh giá.");
            return;
        }

        if (rating === 0) {
            setError("Bạn hãy chọn số sao.");
            return;
        }

        const reviewContent = content.trim();
        if (!reviewContent) {
            setError("Bạn hãy nhập nội dung đánh giá.");
            return;
        }

        setError("");
        setIsSubmitting(true);

        try {
            const savedReview = await createProductReview(productId, rating, reviewContent, imageFiles);
            setNewReviews((previous) => [savedReview, ...previous]);
            setRating(0);
            setContent("");
            setImageFiles([]);
            setShowForm(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Chưa lưu được đánh giá. Bạn thử lại nhé.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <section className="product-reviews" id="product-reviews" ref={sectionRef}>
            <h2 className="product-reviews-title">
                Đánh giá và bình luận
            </h2>

            <div className="product-reviews-panel">
                <div className="product-reviews-summary">
                    <div>
                        <p className="product-reviews-stars" aria-hidden="true">
                            {"★".repeat(Math.round(averageRating))}
                            {"☆".repeat(5 - Math.round(averageRating))}
                        </p>

                        {!loading && !loadError && (
                            <p className="product-reviews-count">
                                {reviews.length > 0 ? `${averageRating.toFixed(1)}/5 từ ${reviews.length} đánh giá` : "Chưa có đánh giá"}
                            </p>)}

                    </div>

                    <button type="button" className="product-reviews-write-button" aria-expanded={showForm} onClick={toggleForm} disabled={checking || isSubmitting} aria-controls="product-review-form">
                        {showForm ? "Đóng form đánh giá" : "Viết đánh giá"}
                    </button>
                </div>

                {!showForm && error && <p className="product-review-error" role="alert">{error}</p>}

                {showForm && (
                    <form id="product-review-form" className="product-review-form" onSubmit={handleSubmit}>
                        <h3>Đánh giá {productName}</h3>

                        {error && (
                            <p className="product-review-error" role="alert">
                                {error}
                            </p>
                        )}

                        <fieldset className="product-review-rating">
                            <legend>Mức độ hài lòng của bạn</legend>

                            <div className="product-review-star-options">
                                {[1, 2, 3, 4, 5].map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        className={value <= rating ? "is-selected" : ""}
                                        aria-label={`${value} sao: ${ratingLabels[value - 1]}`}
                                        aria-pressed={rating === value}
                                        onClick={() => setRating(value)}
                                    >
                                        <span aria-hidden="true">
                                            {value <= rating ? "★" : "☆"}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            <p className="product-review-rating-text">
                                {rating > 0
                                    ? ratingLabels[rating - 1]
                                    : "Chọn số sao để đánh giá"}
                            </p>
                        </fieldset>

                        <div className="product-review-field">
                            <label htmlFor="review-content">
                                Nội dung đánh giá
                            </label>

                            <textarea id="review-content" name="content" rows={5} placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                                value={content} onChange={(event) =>
                                setContent(event.target.value)} maxLength={1000} required aria-describedby="review-content-count"/>

                            <p className="product-review-character-count">
                                {content.length}/1000 ký tự
                            </p>
                        </div>


                        <div className="product-review-field">
                            <p className="review-photo-heading">
                                <strong>Ảnh đính kèm</strong>
                                <span> {imageFiles.length}/5 ảnh</span>
                            </p>

                            <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden disabled={isSubmitting}
                                onChange={(event) => {
                                    const selectedFiles = Array.from(event.currentTarget.files ?? []);
                                    event.currentTarget.value = "";

                                    if (imageFiles.length + selectedFiles.length > 5) {
                                        setError("Bạn chỉ được đính kèm tối đa 5 ảnh.");
                                        return;
                                    }

                                    setError("");
                                    setImageFiles([...imageFiles, ...selectedFiles]);
                                }}
                            />

                            <div className="review-photo-list">
                                {imageFiles.map((file, index) => (
                                    <div className="review-photo-preview" key={`${file.name}-${index}`}>
                                        <img alt={file.name} style={{width: 75, height: 75, objectFit: "cover", borderRadius: 6,}}
                                             ref={(element) => {
                                                 if (!element) return;
                                                 const previewUrl = URL.createObjectURL(file);
                                                 element.src = previewUrl;
                                                 return () => URL.revokeObjectURL(previewUrl);
                                             }}
                                        />

                                        <button type="button" className="delete-image-btn" aria-label={`Bỏ ảnh ${index + 1}`} disabled={isSubmitting}
                                                onClick={() => {
                                                    setImageFiles(previous =>
                                                        previous.filter((_, fileIndex) => fileIndex !== index)
                                                    );
                                                    setError("");
                                                }}
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {imageFiles.length < 5 && (
                                <button type="button" className="review-photo-add" disabled={isSubmitting} onClick={() => imageInputRef.current?.click()}>
                                    <span aria-hidden="true">+ </span>
                                    Thêm ảnh
                                </button>
                            )}


                        </div>

                        <div className="product-review-form-actions">
                            <button type="button" className="product-review-cancel-button" onClick={() => setShowForm(false)}>
                                Hủy
                            </button>

                            <button type="submit" className="product-review-submit-button" disabled={isSubmitting || loading || Boolean(loadError)}>
                                {isSubmitting ? "Đang gửi…" : "Gửi đánh giá"}
                            </button>
                        </div>
                    </form>
                )}

                {loading ? (
                    <p role="status">Đang tải đánh giá…</p>
                ) : loadError ? (
                    <p role="alert">Chưa tải được đánh giá. Hãy tải lại trang để thử lại.</p>
                ) : reviews.length === 0 ? (
                    <div className="product-reviews-empty">
                        <i className="fa-regular fa-comments"></i>
                        <h3>Chưa có bình luận nào</h3>
                        <p>Hãy là người đầu tiên chia sẻ cảm nhận về sản phẩm này.</p>
                    </div>
                ) : (
                    <div className="product-reviews-list">
                        {reviews.map((review) => (
                            <article key={review.id} className="product-review-item">
                                <h3>{review.userName}</h3>
                                <p className="product-review-item-stars" aria-label={`${review.rating} trên 5 sao`}>
                                    <span aria-hidden="true">
                                        {"★".repeat(review.rating)}
                                        {"☆".repeat(5 - review.rating)}
                                    </span>
                                </p>

                                <p className="product-review-item-content">
                                    {review.content}
                                </p>

                                {(review.images ?? []).map((url) => (
                                    <img key={url} src={url} width={75} height={75} style={{ marginRight: "10px", objectFit: "cover" }} loading="lazy"/>
                                ))}
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default ProductReviews;
