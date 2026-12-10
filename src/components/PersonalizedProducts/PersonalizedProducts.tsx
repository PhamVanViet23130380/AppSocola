import { useState } from "react";
import { createPortal } from "react-dom";
import type { Product } from "../../data/products";
import { buildProfile, rankProducts } from "../../ai/personalization";
import { clearBehavior, getBehavior, refreshBehavior, setPersonalization } from "../../data/behavior";
import useBehavior from "../../hooks/useBehavior";
import ProductCarousel from "../ProductCarousel/ProductCarousel";
import ConfirmModal from "../common/ConfirmModal";
import NoticeModal from "../common/NoticeModal";
import "./PersonalizedProducts.css";

type Props = { products: Product[]; loading: boolean; error: string };

export default function PersonalizedProducts({ products, loading, error }: Props) {
    const behavior = useBehavior();
    const [confirmScope, setConfirmScope] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [notice, setNotice] = useState<{ scope: string; message: string; type: "success" | "error" } | null>(null);

    async function handleClearHistory() {
        const before = getBehavior();
        if (deleting || before.busy || confirmScope !== before.scope) return;
        setDeleting(true);
        try {
            await clearBehavior();
            const after = getBehavior();
            if (after.scope !== before.scope) return;
            if (after.error || after.busy) {
                setNotice({ scope: before.scope, message: after.error || "Không thể xác nhận kết quả xóa lịch sử. Hãy thử lại.", type: "error" });
            } else {
                setNotice({ scope: before.scope, message: "Đã xóa lịch sử gợi ý thành công.", type: "success" });
            }
        } catch {
            setNotice({ scope: before.scope, message: "Không thể xóa lịch sử. Hãy thử lại.", type: "error" });
        } finally {
            setDeleting(false);
            setConfirmScope(null);
        }
    }

    const events = behavior.enabled ? behavior.events : [];
    const personalized = buildProfile(products, events).total > 0;
    const recommended = rankProducts(products, events);
    return (
        <section className="personalized-products" aria-labelledby="personalized-title">
            <div className="personalized-header">
                <p>KHÁM PHÁ HƯƠNG VỊ</p>
                <h2 id="personalized-title">{personalized ? "Dành riêng cho bạn" : "Gợi ý dành cho bạn"}</h2>
                <p>{personalized ? "Lựa chọn dựa trên những sản phẩm bạn đã quan tâm." : "Khám phá các sản phẩm nổi bật của ChocoLuxe."}</p>
                <div className="personalized-controls">
                    <label><input type="checkbox" checked={behavior.enabled} disabled={behavior.busy} onChange={e => void setPersonalization(e.target.checked)} /> Bật gợi ý cá nhân hóa</label>
                    <button type="button" disabled={behavior.busy || deleting} onClick={() => setConfirmScope(behavior.scope)}>Xóa lịch sử gợi ý</button>
                    {behavior.error && <button type="button" onClick={() => void refreshBehavior()}>Thử lại</button>}
                </div>
                <p className="personalized-note">Khi bật, website lưu lượt xem, nhóm tìm kiếm, yêu thích, thêm giỏ và đơn đã nhận. Bạn có thể tắt hoặc xóa lịch sử bất cứ lúc nào.</p>
                {behavior.error && <p role="alert">{behavior.error}</p>}
            </div>
            {loading ? <p>Đang tải sản phẩm...</p> : error ? <p>Không thể tải sản phẩm.</p> : recommended.length ? <ProductCarousel key={recommended.map(p => p.id).join("-")} products={recommended} variant="recommend" /> : <p>Hiện chưa có sản phẩm còn hàng.</p>}
            {createPortal(
                <>
                    <ConfirmModal
                        open={confirmScope !== null && confirmScope === behavior.scope}
                        title="Xác nhận xóa lịch sử"
                        message="Bạn có chắc muốn xóa lịch sử gợi ý của tài khoản hoặc trình duyệt hiện tại không?"
                        confirmText="Xóa lịch sử"
                        cancelText="Quay lại"
                        onConfirm={() => void handleClearHistory()}
                        onCancel={() => setConfirmScope(null)}
                        danger
                        loading={deleting || behavior.busy}
                    />
                    <NoticeModal
                        open={notice !== null && notice.scope === behavior.scope}
                        title={notice?.type === "success" ? "Thành công" : "Không thể xóa lịch sử"}
                        message={notice?.message ?? ""}
                        type={notice?.type ?? "info"}
                        onClose={() => setNotice(null)}
                    />
                </>,
                document.body
            )}
        </section>
    );
}
