# Cấu hình môi trường AppSocola

Bản cập nhật này chuẩn hóa URL REST API và cấu hình định tuyến SPA trên Vercel. Không tạo server hoặc database trực tuyến.

## Chạy local

- `npm install` nếu chưa cài dependencies.
- `npm run api` tại terminal 1.
- `npm run dev` tại terminal 2.
- Mặc định API khi chạy Vite dev là `http://localhost:3000`.
- Nếu cần ghi đè, thêm `VITE_API_URL=http://localhost:3000` vào `.env.local` (giữ nguyên biến Cloudinary đã có).
- `npm run build` kiểm tra build. Nếu muốn dùng `npm run preview` với API local, cấu hình `VITE_API_URL=http://localhost:3000` trong `.env.local` trước khi build lại.

## Vercel

- Framework: Vite; build: `npm run build`; output: `dist`.
- Sau khi có API HTTPS tương thích REST hiện tại và đã bảo vệ dữ liệu, vào Project Settings → Environment Variables, thêm `VITE_API_URL` với URL gốc của API. Không dùng localhost. Chọn Production (và Preview nếu có môi trường API phù hợp).
- Redeploy sau khi đổi biến môi trường. Nếu chưa có biến, các request API bị chặn ở frontend, thay vì gọi localhost.
- `vercel.json` hỗ trợ tải lại route SPA. Nếu bổ sung Vercel Functions, kiểm tra lại quy tắc định tuyến API.
- Không đặt mật khẩu, token, khóa service-role hoặc API secret vào biến `VITE_` vì chúng được nhúng vào frontend.

## Trước khi triển khai API

- Không đưa nguyên `db.json` đang dùng lên API công khai: có tài khoản, mật khẩu dạng rõ, địa chỉ, đơn hàng và liên hệ. Không dùng thông tin cá nhân thật trong môi trường demo.
- JSON Server hiện tại không xác thực hay phân quyền phía server; lọc userId trên frontend không phải bảo mật. Cần API có xác thực và kiểm tra quyền phía server, lưu mật khẩu dạng hash hoặc dùng dịch vụ Auth. Cần kiểm tra giá, tồn kho, voucher và cập nhật đơn hàng phía server.
- Nếu dữ liệu/khóa thật từng được commit, đổi thông tin đăng nhập/thu hồi khóa, xử lý lịch sử Git cùng nhóm. `.gitignore` không xóa file đã được theo dõi.
- Script `scripts/demo-order-shipping.mjs` vẫn chỉ phục vụ localhost. Không đưa endpoint sửa trạng thái đơn hàng không xác thực ra Internet.
- Không ghi đè `db.json` của nhóm bằng dữ liệu thử nghiệm.
