import { apiRequest } from "./apiConfig";
import { getProducts } from "./productApi";
import { isCloudinaryImage, uploadImage } from "./cloudinaryApi";
import { websiteImages } from "../constants/websiteImages";
import type { WebsiteImageTarget } from "../constants/websiteImageTargets";

type ImageRecord = { id: number | string; image?: string; productImage?: string };

export async function syncProductImages() {
    const products = await getProducts();
    if (products.length === 0 || !products.every(product => isCloudinaryImage(product.image))) {
        throw new Error("Cần đủ 28 URL sản phẩm Cloudinary.");
    }
    let count = 0;
    for (const [resource, field] of [["news", "image"], ["orders", "productImage"]] as const) {
        const records = await apiRequest<ImageRecord[]>(`/${resource}`);
        for (const record of records) {
            const slug = record[field]?.match(/^\/images\/products\/([a-z0-9-]+)\.(svg|jpg|jpeg|png|webp)$/i)?.[1];
            if (!slug) continue;
            const product = products.find(item => item.slug === slug);
            if (!product) throw new Error(`Không tìm được ảnh cho ${slug}`);
            await apiRequest(`/${resource}/${encodeURIComponent(record.id)}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ [field]: product.image })
            });
            count++;
        }
    }
    return count;
}

export async function migrateImage(target: WebsiteImageTarget, selectedFile?: File): Promise<string> {
    const original = websiteImages[target.key];
    const folder = `chocoluxe/${target.group}`;
    const path = target.collection ? `/collections/${encodeURIComponent(target.collection)}` : null;
    if (path) {
        const current = await apiRequest<ImageRecord>(path);
        if (current.image && isCloudinaryImage(current.image)) return current.image;
        if (current.image !== original) throw new Error("Ảnh bộ sưu tập đã thay đổi. Kiểm tra dữ liệu.");
    }
    if (isCloudinaryImage(original) && !path) return original;
    let file: File | string = selectedFile ?? original;
    if (!selectedFile && target.local && !isCloudinaryImage(original)) {
        const response = await fetch(original);
        if (!response.ok) throw new Error("Không đọc được ảnh local");
        const blob = await response.blob();
        if (!blob.type.startsWith("image/") || !blob.size) throw new Error("Ảnh local không hợp lệ");
        file = new File([blob], `${target.name}.${original.split(".").pop()?.split("?")[0] || "jpg"}`, { type: blob.type });
    }
    if (selectedFile && !["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
        throw new Error("Chỉ chọn ảnh JPG, PNG hoặc WebP");
    }
    const url = isCloudinaryImage(original) ? original : await uploadImage(file, folder, target.name);
    if (path) {
        await apiRequest(path, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: url })
        });
    }
    return url;
}

