import { Link } from "react-router";
import "./Support.css";

function BuyingGuide() {
    return (
        <main className="support-page">
            <h1>Hướng dẫn mua hàng tại ChocoLuxe</h1>

            <section>
                <h2>Bước 1. Tìm và chọn sản phẩm</h2>
                <p>
                    Vào trang <Link to="/san-pham">Sản phẩm</Link> để xem các loại socola hoặc nhập tên sản phẩm vào thanh tìm kiếm.
                    Bấm vào sản phẩm để xem thông tin chi tiết và giá bán. Sau đó, chọn số lượng và thêm vào giỏ hàng.
                </p>
            </section>

            <section>
                <h2>Bước 2. Kiểm tra giỏ hàng</h2>
                <p>
                    Bấm vào biểu tượng <strong>Giỏ hàng</strong> để xem các sản phẩm đã thêm. Bạn có thể thay đổi số lượng hoặc xóa sản
                    phẩm. Đánh dấu các sản phẩm muốn mua rồi bấm <strong>Đặt hàng</strong>.
                </p>
            </section>

            <section>
                <h2>Bước 3. Chọn địa chỉ giao hàng</h2>
                <p>
                    Đăng nhập nếu website yêu cầu. Tại trang đặt hàng, chọn địa chỉ đã lưu hoặc thêm địa chỉ mới. Kiểm tra lại tên người nhận, số điện thoại và địa chỉ giao hàng.
                </p>
            </section>

            <section>
                <h2>Bước 4. Kiểm tra và xác nhận đơn hàng</h2>
                <p>
                    Nhập mã giảm giá nếu có. Kiểm tra lại danh sách sản phẩm, phí vận chuyển và tổng tiền, sau đó bấm <strong> Xác nhận đặt hàng</strong>.
                </p>
            </section>

            <section>
                <h2>Bước 5. Theo dõi đơn hàng</h2>
                <p>
                    Sau khi đặt hàng thành công, vào<Link to="/profile/orders"> Đơn hàng của tôi</Link> để xem trạng thái và chi tiết đơn.
                    Nếu cần hỗ trợ, vui lòng vào trang <Link to="/lien-he">Liên hệ</Link> và gửi kèm mã đơn hàng.
                </p>
            </section>
        </main>
    );
}

export default BuyingGuide;