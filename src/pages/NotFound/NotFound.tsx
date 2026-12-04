import { Link } from "react-router";
import "./NotFound.css"

function NotFound() {
    return (
        <main className="not-found">
            <h1>404</h1>
            <h2>Không tìm thấy trang</h2>
            <p>Đường dẫn bạn truy cập có thể đã thay đổi.</p>
            <Link to="/">Về trang chủ</Link>
        </main>
    );
}

export default NotFound;