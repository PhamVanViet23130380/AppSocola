const id = Number(process.argv[2]);
const mode = process.argv[3] || "--local";
if (!Number.isSafeInteger(id) || id < 1 || !["--local", "--online"].includes(mode) || process.argv.length > 4) {
    console.error("Cách chạy: node scripts/demo-order-shipping.mjs <id đơn hàng> [--local|--online]");
    process.exit(1);
}

const paymentMethod = "Thanh toán khi nhận hàng (COD)";
function checkOrder(order) {
    if (order.status !== "Chờ xác nhận" || order.paymentMethod !== paymentMethod || order.stockDeducted !== true || !Array.isArray(order.items) || order.items.length === 0) {
        throw new Error("Chỉ mô phỏng giao hàng cho đơn COD đã trừ kho, đang chờ xác nhận.");
    }
}

async function shipLocal() {
    const url = `http://localhost:3000/orders/${id}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Không tìm thấy đơn hàng hoặc JSON Server chưa chạy.");
    checkOrder(await response.json());
    const updated = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Đang giao" })
    });
    if (!updated.ok) throw new Error("Không cập nhật được đơn hàng.");
}

async function shipOnline() {
    const url = process.env.SUPABASE_URL?.trim();
    const key = process.env.SUPABASE_SECRET_KEY?.trim();
    if (!url || !key) throw new Error("Thiếu SUPABASE_URL hoặc SUPABASE_SECRET_KEY trong .env.shipping.local.");
    if (!url.startsWith("https://")) throw new Error("SUPABASE_URL phải dùng HTTPS.");
    let legacyRole = "";
    try {
        legacyRole = JSON.parse(Buffer.from(key.split(".")[1], "base64url").toString()).role;
    } catch {}
    if (!key.startsWith("sb_secret_") && legacyRole !== "service_role") {
        throw new Error("Chế độ online cần khóa quản trị Supabase, không dùng Publishable Key.");
    }
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    const { data: order, error } = await supabase.from("orders")
        .select("id,status,paymentMethod,stockDeducted,items")
        .eq("id", id).single();
    if (error) throw new Error(`${error.code || ""}: ${error.message}`);
    if (!order) throw new Error("Không tìm thấy đơn hàng.");    checkOrder(order);
    const { data: updated, error: updateError } = await supabase.from("orders")
        .update({ status: "Đang giao" })
        .eq("id", id)
        .eq("status", "Chờ xác nhận")
        .eq("paymentMethod", paymentMethod)
        .eq("stockDeducted", true)
        .select("id,status").maybeSingle();
    if (updateError || !updated) throw new Error("Không cập nhật được đơn hoặc trạng thái đơn đã thay đổi.");
}

try {
    if (mode === "--online") await shipOnline();
    else await shipLocal();
    console.log(`Đơn #${id} đã chuyển sang Đang giao (mô phỏng ${mode === "--online" ? "online" : "local"}).`);
} catch (err) {
    console.error(err.message);
    process.exitCode = 1;
}
