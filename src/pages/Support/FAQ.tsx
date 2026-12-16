import { Link } from "react-router";
import "./support.css";

function FAQ() {
    return (
        <main className="support-page support-faq">
            <h1>Câu hỏi thường gặp</h1>

            <section>
                <h2>Vận chuyển</h2>

                <details>
                    <summary>Bao lâu thì tôi nhận được hàng?</summary>
                    <p>Thời gian giao hàng dự kiến là 1–2 ngày làm việc.</p>
                </details>

                <details>
                    <summary>Phí giao hàng là bao nhiêu?</summary>
                    <p>
                        Phí giao hàng cơ bản là <strong>30.000 đ</strong>. Bạn có thể xem mức phí tại trang thanh toán trước khi
                        xác nhận đơn hoặc đọc thêm ở trang<Link to="/chinh-sach-giao-hang"> Chính sách giao hàng</Link>.
                    </p>
                </details>
            </section>

            <section>
                <h2>Đơn hàng</h2>
                <details>
                    <summary>Tôi có thể thanh toán bằng cách nào?</summary>
                    <p>ChocoLuxe hỗ trợ thanh toán khi nhận hàng (COD).</p>
                </details>

                <details>
                    <summary>Tôi theo dõi đơn hàng ở đâu?</summary>
                    <p>
                        Đăng nhập và vào<Link to="/profile/orders"> Đơn hàng của tôi</Link>{" "}để xem trạng thái đơn.
                        Chọn <strong>Xem chi tiết </strong> để kiểm tra thông tin đơn hàng.
                    </p>
                </details>

                <details>
                    <summary>Tôi có thể hủy đơn hàng không?</summary>
                    <p>
                        Bạn có thể bấm <strong>Hủy đơn</strong> khi đơn đang ở trạng thái <strong>Chờ xác nhận</strong>.
                    </p>
                </details>

                <details>
                    <summary>Tôi cần làm gì nếu nhận sai hoặc thiếu sản phẩm?</summary>
                    <p>
                        Vào trang <Link to="/lien-he">Liên hệ</Link> và gửi kèm mã đơn hàng, mô tả vấn đề và ảnh sản phẩm nếu có để ChocoLuxe kiểm tra.
                    </p>
                </details>
            </section>

            <section>
                <h2>Sản phẩm</h2>
                <details>
                    <summary>Tôi có thể xem tỷ lệ cacao ở đâu?</summary>
                    <p>
                        Vào trang <Link to="/san-pham">Sản phẩm</Link> và chọn loại socola bạn quan tâm để xem tỷ lệ cacao trong phần thông tin chi tiết.
                    </p>
                </details>

                <details>
                    <summary>Tôi nên bảo quản socola như thế nào?</summary>
                    <p>
                        Bảo quản socola ở nơi khô ráo, thoáng mát và tránh ánh nắng trực tiếp. Xem thêm mục<strong> Lưu ý bảo quản</strong> trên trang chi tiết của từng sản phẩm.
                    </p>
                </details>
            </section>
        </main>
    );
}
export default FAQ;