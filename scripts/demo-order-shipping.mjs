const id = Number(process.argv[2]);
if (!Number.isInteger(id) || id < 1) {
    console.error("Cách chạy: node scripts/demo-order-shipping.mjs <id đơn hàng>");
    process.exit(1);
}
const url = `http://localhost:3000/orders/${id}`;
try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Không tìm thấy đơn hàng hoặc JSON Server chưa chạy.");
    const order = await response.json();
    if (order.status !== "Chờ xác nhận" || order.paymentMethod !== "Thanh toán khi nhận hàng (COD)" || order.stockDeducted !== true || !Array.isArray(order.items) || order.items.length === 0) {
        throw new Error("Chỉ mô phỏng giao hàng cho đơn COD mới đã trừ kho, đang chờ xác nhận.");
    }
    const updated = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Đang giao" })
    });
    if (!updated.ok) throw new Error("Không cập nhật được đơn hàng.");
    console.log(`Đơn #${id} đã chuyển sang Đang giao (mô phỏng).`);
} catch (err) {
    console.error(err.message);
    process.exitCode = 1;
}
