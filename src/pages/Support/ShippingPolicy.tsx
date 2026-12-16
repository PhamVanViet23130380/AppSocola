import { Link } from "react-router";
import "./support.css";

function ShippingPolicy() {
    return (
        <main className="support-page">
            <h1>Chính sách giao hàng</h1>

            <section>
                <h2>Địa chỉ nhận hàng</h2>
                <p>
                    Đơn hàng được giao đến địa chỉ bạn chọn khi đặt hàng. Vui lòng kiểm tra tên người nhận, số điện thoại và địa chỉ trước khi xác nhận đơn.
                </p>
            </section>

            <section>
                <h2>Thời gian giao hàng</h2>
                <p>
                    Thời gian giao hàng dự kiến là<strong> 1–2 ngày</strong>. Bạn có thể vào
                    <Link to="/profile/orders"> Đơn hàng của tôi</Link> để theo dõi trạng thái đơn.
                </p>
            </section>

            <section>
                <h2>Phí giao hàng</h2>
                <p>
                    Phí giao hàng cơ bản là <strong>30.000 đ</strong>. Mức phí có thể tăng hoặc giảm tùy theo khoảng cách giao hàng.
                    Bạn có thể kiểm tra phí vận chuyển thực tế tại trang thanh toán trước khi xác nhận đơn.
                </p>
            </section>

            <p>
                Nếu có thắc mắc về việc giao hàng, vui lòng vào trang <Link to="/lien-he"> Liên hệ</Link> và gửi kèm mã đơn nếu đã đặt hàng.
            </p>
        </main>
    );
}

export default ShippingPolicy;