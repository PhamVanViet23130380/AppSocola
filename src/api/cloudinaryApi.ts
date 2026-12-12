import type { Product } from "../types/product";
import { updateProduct } from "./productApi";

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export function isCloudinaryImage(image: string): boolean {
    return Boolean(cloudName) && image.startsWith(`https://res.cloudinary.com/${cloudName}/image/upload/`);
}

export async function uploadImage(file: File | string, folder?: string, name?: string): Promise<string> {
    if (!cloudName || !uploadPreset) {
        throw new Error("Thiếu cấu hình Cloudinary trong .env.local");
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);
    if (folder && name) {
        formData.append("asset_folder", folder);
        formData.append("public_id", `${folder}/${name}`);
    }

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: formData
    });

    const data = await response.json();
    if (!response.ok || typeof data.secure_url !== "string" || !isCloudinaryImage(data.secure_url)) {
        throw new Error(data.error?.message || "Cloudinary không trả về URL ảnh hợp lệ");
    }

    return data.secure_url;
}

export async function migrateProductImage(product: Product): Promise<Product> {
    if (isCloudinaryImage(product.image)) {
        return product;
    }

    const filename = product.image.split("/").pop() || "";
    const extension = filename.split(".").pop()?.toLowerCase() || "";
    if (!product.image.startsWith("/images/products/") ||
        filename.slice(0, -(extension.length + 1)) !== product.slug ||
        !["jpg", "jpeg", "png", "webp"].includes(extension)) {
        throw new Error("Đường dẫn ảnh local không khớp slug sản phẩm");
    }

    const response = await fetch(product.image);
    if (!response.ok) {
        throw new Error("Không tìm thấy ảnh local");
    }

    const blob = await response.blob();
    if (!blob.type.startsWith("image/") || blob.size === 0) {
        throw new Error("File local không phải ảnh hợp lệ");
    }

    const file = new File([blob], filename, { type: blob.type });
    const image = await uploadImage(file);
    try {
        return await updateProduct(product.id, { image });
    } catch {
        throw new Error(`Đã upload nhưng chưa lưu được JSON Server. URL: ${image}`);
    }
}
