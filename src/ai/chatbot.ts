import { getProducts } from "../api/productApi";
import { apiRequest } from "../api/apiConfig";
import { layCurrentUser } from "../api/authApi";
import type { Product } from "../types/product";
import type { Voucher } from "../api/voucherApi";
import { getProductPrice } from "../utils/productPrice";
import { normalizeText, predictIntent, type Intent } from "./chatbotModel";

export type ChatLink = { label: string; to: string };
export type BotReply = { text: string; products?: Product[]; links?: ChatLink[] };
const productLink = { label: "Xem tất cả sản phẩm", to: "/san-pham" };
const orderLink = { label: "Đơn hàng của tôi", to: "/profile/orders" };
const contactLink = { label: "Liên hệ cửa hàng", to: "/lien-he" };
const money = (value: number) => `${value.toLocaleString("vi-VN")} đ`;

function contains(text: string, phrase: string) {
    return ` ${text} `.includes(` ${phrase} `);
}

function productText(text: string) {
    return normalizeText(text).replace(/\b(?:so co la|chocolate)\b/g, "socola");
}

function categoryOf(text: string): Product["category"] | undefined {
    if (/\b(qua tang|lam qua|tang nguoi|tang ban|tang sep|hop qua|valentine|sinh nhat|bieu)\b/.test(text)) return "gift";
    if (/\b(hat|hanh nhan|dau phong|hat dieu|hat phi)\b/.test(text)) return "nuts";
    if (/\b(socola den|vi dang|cacao dam|it ngot)\b/.test(text)) return "dark";
    if (/\b(socola sua|socola trang|vi ngot|it dang)\b/.test(text)) return "milk";
    return undefined;
}

export function getBudget(question: string): number | undefined {
    const text = question.toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/\p{M}/gu, "");
    const match = text.match(/(\d+(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(trieu|tr|nghin|ngan|k|vnd|dong|d)(?![a-z])/);
    if (match) {
        const unit = match[2];
        const amount = Number(/^(\d{1,3})([.,]\d{3})+$/.test(match[1]) ? match[1].replace(/[.,]/g, "") : match[1].replace(",", "."));
        const multiplier = unit === "trieu" || unit === "tr" ? 1000000 : ["nghin", "ngan", "k"].includes(unit) ? 1000 : 1;
        if (Number.isFinite(amount) && amount >= 0) return Math.round(amount * multiplier);
    }
    const bare = text.match(/\b(?:duoi|toi da|khong qua|khong vuot qua|ngan sach|khoang|tren|tu|it nhat)\s+(\d{5,9}|\d{1,3}(?:[.,]\d{3})+)\b/);
    return bare ? Number(bare[1].replace(/[.,]/g, "")) : undefined;
}

type PriceFilter = { min?: number; max?: number; strictMin?: boolean; strictMax?: boolean };

function getPriceFilter(question: string): PriceFilter | undefined {
    const text = question.toLowerCase().replace(/đ/g, "d").normalize("NFD").replace(/\p{M}/gu, "");
    const amount = String.raw`(?:\d+(?:[.,]\d+)*\s*(?:trieu|tr|nghin|ngan|k|vnd|dong|d)(?![a-z])|\d{1,3}(?:[.,]\d{3})+|\d{5,9})(?![\d%])`;
    const parse = (value: string) => getBudget(`ngan sach ${value}`);
    const range = text.match(new RegExp(`\\btu\\s+(${amount})\\s+(?:den|toi)\\s+(${amount})`));
    if (range) {
        const min = parse(range[1]);
        const max = parse(range[2]);
        if (min !== undefined && max !== undefined) return { min, max };
    }
    const comparison = text.match(new RegExp(`\\b(khong qua|khong vuot qua|toi da|khong hon|nho hon|duoi|thap hon|lon hon|cao hon|tren|it nhat|tu)\\s+(${amount})`));
    if (comparison) {
        const value = parse(comparison[2]);
        if (value !== undefined) {
            if (["tren", "lon hon", "cao hon"].includes(comparison[1])) return { min: value, strictMin: true };
            if (["tu", "it nhat"].includes(comparison[1])) return { min: value };
            return { max: value, strictMax: ["duoi", "nho hon", "thap hon"].includes(comparison[1]) };
        }
    }
    const budget = getBudget(question);
    return budget === undefined ? undefined : { max: budget };
}

function matchesPrice(product: Product, filter: PriceFilter) {
    const price = getProductPrice(product);
    if (filter.min !== undefined && (filter.strictMin ? price <= filter.min : price < filter.min)) return false;
    if (filter.max !== undefined && (filter.strictMax ? price >= filter.max : price > filter.max)) return false;
    return true;
}

function priceDescription(filter: PriceFilter) {
    if (filter.min !== undefined && filter.max !== undefined) return `từ ${money(filter.min)} đến ${money(filter.max)}`;
    if (filter.min !== undefined) return `${filter.strictMin ? "trên" : "từ"} ${money(filter.min)}`;
    return `${filter.strictMax ? "dưới" : "tối đa"} ${money(filter.max!)}`;
}

const flavorTerms = ["hanh nhan", "hat dieu", "hat phi", "de cuoi", "dau phong", "vanilla", "caramel", "mam xoi", "ca phe", "dau tay", "vi cam", "banh quy", "trai tim", "tra xanh", "dua"];

export function findProducts(question: string, products: Product[]) {
    const text = productText(question);
    const exact = products.filter(p => contains(text, productText(p.name)));
    if (exact.length) {
        return exact.filter(p => !exact.some(other => other.id !== p.id && contains(productText(other.name), productText(p.name))));
    }
    const category = categoryOf(text);
    const cacao = question.match(/\b(\d{1,3})\s*%/);
    const flavors = flavorTerms.filter(term => contains(text, term));
    if (!category && !cacao && !flavors.length) return [];
    return products.filter(p => (!category || p.category === category)
        && (!cacao || p.cocoaPercent === Number(cacao[1]))
        && flavors.every(term => contains(productText(p.name), term)));
}

function productReply(text: string, products: Product[], links = [productLink]): BotReply {
    return { text, products: products.slice(0, 3), links };
}

async function answerProducts(question: string, intent: Intent): Promise<BotReply> {
    const products = await getProducts();
    const text = productText(question);
    const matches = findProducts(question, products);
    const category = categoryOf(text);
    const filter = getPriceFilter(question);
    if (filter) {
        const hasSpecificCriteria = !!category || /\d{1,3}\s*%/.test(question) || flavorTerms.some(term => contains(text, term));
        const candidates = (!hasSpecificCriteria && !matches.length ? products : matches)
            .filter(p => p.stock > 0 && matchesPrice(p, filter))
            .sort((a, b) => getProductPrice(a) - getProductPrice(b));
        const description = priceDescription(filter);
        if (!candidates.length) {
            return { text: `Hiện tại cửa hàng chưa có sản phẩm còn hàng phù hợp với loại socola và mức giá ${description} bạn yêu cầu. Bạn có thể thử thay đổi ngân sách hoặc loại socola nhé.`, links: [productLink] };
        }
        return productReply(`Mình tìm được ${candidates.length} sản phẩm còn hàng với mức giá ${description}. Đây là ${Math.min(candidates.length, 3)} lựa chọn phù hợp nhất theo giá tăng dần.`, candidates);
    }
    if (intent === "RECOMMEND_PRODUCT") {
        if (!category && !matches.length) {
            return { text: "Bạn thích socola đen, sữa, hạt hay hộp quà? Ngân sách khoảng bao nhiêu (ví dụ dưới 200k)? Hãy nhập sở thích và ngân sách trong cùng một câu nhé.", links: [productLink] };
        }
        const candidates = matches.filter(p => p.stock > 0)
            .sort((a, b) => getProductPrice(a) - getProductPrice(b));
        return candidates.length ? productReply(`Mình tìm được ${candidates.length} sản phẩm còn hàng. Bạn tham khảo các lựa chọn sau nhé.`, candidates)
            : { text: "Hiện chưa có sản phẩm còn hàng phù hợp với tiêu chí này. Bạn thử đổi loại socola nhé.", links: [productLink] };
    }
    if (intent === "SEARCH_PRODUCT") {
        const generic = /\b(danh sach|danh muc|nhung loai|cac loai|mat hang|tat ca|liet ke)\b/.test(text) && !category && !matches.length;
        const candidates = generic ? products : matches;
        if (!candidates.length) return { text: "Mình chưa tìm được sản phẩm cụ thể. Bạn thử nhập tên như Socola đen 70% hoặc Socola hạnh nhân nhé.", links: [productLink] };
        return productReply(`Mình tìm thấy ${candidates.length} sản phẩm phù hợp. Đây là tối đa 3 kết quả đầu tiên.`, candidates);
    }
    if (matches.length !== 1) {
        return productReply(matches.length ? "Có nhiều sản phẩm phù hợp. Bạn nhập tên đầy đủ của sản phẩm muốn hỏi nhé." : "Bạn muốn hỏi về sản phẩm nào? Vui lòng nhập tên sản phẩm, ví dụ Socola đen 70%.", matches);
    }
    const p = matches[0];
    if (intent === "PRICE_QUERY") {
        const price = getProductPrice(p);
        return productReply(`${p.name} có giá hiện tại ${money(price)}${price !== p.price ? ` (giá niêm yết ${money(p.price)})` : ""}.`, [p]);
    }
    if (intent === "COCOA_INFO") {
        return productReply(p.cocoaPercent == null ? `${p.name} chưa có thông tin hàm lượng cacao cụ thể.` : `${p.name} có hàm lượng cacao ${p.cocoaPercent}%.`, [p]);
    }
    return productReply(`${p.name}: ${p.stock > 0 ? `còn ${p.stock} sản phẩm trong kho` : "hiện đã hết hàng"}. Tồn kho có thể thay đổi khi đặt hàng.`, [p]);
}

async function answerPromotion(question: string): Promise<BotReply> {
    if (!layCurrentUser()) return { text: "Bạn cần đăng nhập để kiểm tra voucher đang có hiệu lực. Khi thanh toán, nhập mã để hệ thống kiểm tra điều kiện áp dụng.", links: [{ label: "Đăng nhập", to: "/login" }] };
    const vouchers = await apiRequest<Voucher[]>("/vouchers");
    const text = normalizeText(question);
    const active = vouchers.filter(v => v.active);
    const mentioned = vouchers.filter(v => contains(text, normalizeText(v.code)));
    const selected = mentioned.length ? mentioned.filter(v => v.active) : active;
    if (!selected.length) return { text: "Hiện không tìm thấy mã giảm giá còn hiệu lực phù hợp. Bạn có thể xem trang ưu đãi.", links: [{ label: "Ưu đãi", to: "/uu-dai" }] };
    return { text: selected.slice(0, 5).map(v => `${v.code}: ${v.type === "percent" ? `giảm ${v.value}%` : "miễn phí vận chuyển"} cho đơn từ ${money(v.minSubtotal)}.`).join("\n") + "\nMã được kiểm tra lại tại bước thanh toán.", links: [{ label: "Ưu đãi", to: "/uu-dai" }] };
}

export async function answerIntent(question: string, intent: Intent): Promise<BotReply> {
    switch (intent) {
        case "GREETING": return { text: "Chào bạn! Mình là ChocoBOT. Mình có thể giúp tìm socola, hỏi giá, tồn kho, gợi ý quà tặng và hướng dẫn mua hàng." };
        case "SEARCH_PRODUCT": case "PRICE_QUERY": case "RECOMMEND_PRODUCT": case "COCOA_INFO": case "STOCK_QUERY": return answerProducts(question, intent);
        case "PROMOTION": return answerPromotion(question);
        case "ORDER_HELP": return { text: "Chọn sản phẩm → thêm vào giỏ → đăng nhập → nhập địa chỉ và mã giảm giá (nếu có) → đặt hàng. Bạn có thể xem đơn tại trang cá nhân, hủy đơn khi đang chờ xác nhận hoặc xác nhận đã nhận hàng khi đơn đang giao.", links: [productLink, orderLink] };
        case "PAYMENT_HELP": return { text: "ChocoLuxe hiện hỗ trợ thanh toán khi nhận hàng (COD). Bạn trả tiền khi nhận đơn; chưa hỗ trợ thanh toán trực tuyến.", links: [productLink] };
        case "SHIPPING_HELP": return { text: "Trang thanh toán hiện hiển thị phí giao hàng cơ bản 30.000đ và thời gian dự kiến 1–2 ngày làm việc. Phí cuối cùng phụ thuộc voucher tại bước thanh toán. Bạn quản lý địa chỉ trong trang cá nhân.", links: [{ label: "Địa chỉ giao hàng", to: "/profile/address" }, contactLink] };
        case "STORAGE_INFO": return { text: "Nên để socola nơi khô ráo, thoáng mát, tránh nắng và nguồn nhiệt. Sau khi mở, bọc kín phần còn lại. Hạn sử dụng và điều kiện cụ thể xem trên bao bì sản phẩm." };
        default: return { text: "Mình chỉ hỗ trợ câu hỏi liên quan đến socola và mua hàng tại ChocoLuxe.", links: [contactLink] };
    }
}

export async function getBotReply(question: string): Promise<BotReply> {
    const prediction = predictIntent(question);
    const text = productText(question);
    const productQuestion = !!categoryOf(text) || /\b(socola|san pham|hop qua)\b/.test(text);
    const serviceQuestion = /\b(phi giao hang|phi van chuyen|ma giam gia|voucher|thanh toan|don hang)\b/.test(text);
    try {
        if (productQuestion && !serviceQuestion && getPriceFilter(question)) {
            return await answerProducts(question, "RECOMMEND_PRODUCT");
        }
        if (!prediction.accepted) {
            return { text: "Mình chưa hiểu rõ câu hỏi này. Bạn thử hỏi cụ thể về tên sản phẩm, giá, tồn kho, mã giảm giá hoặc cách mua hàng nhé.", links: [contactLink] };
        }
        return await answerIntent(question, prediction.intent);
    } catch {
        return { text: "Mình chưa lấy được dữ liệu từ cửa hàng. Bạn thử lại sau hoặc liên hệ trực tiếp nhé.", links: [contactLink] };
    }
}
