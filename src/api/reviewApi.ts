import type { Review } from "../types/review";
export type { Review } from "../types/review";
import { getSupabase, useSupabase } from "./supabase";
import { apiRequest } from "./apiConfig"
import { getMyOrders } from "./orderApi"
import { layCurrentUser } from "./authApi"
import { uploadImage } from "./cloudinaryApi"

export async function checkReviewPermission(productId: number) {
    const user = layCurrentUser()
    if (!user) throw new Error("Bạn cần đăng nhập để gửi đánh giá.")
    const orders = await getMyOrders()
    if (!orders.some(order => order.status === "Đã giao" && order.items.some(item => item.productId === productId))) {
        throw new Error("Bạn chỉ được đánh giá sản phẩm đã nhận hàng.")
    }
    const reviews = await apiRequest<Review[]>(`/reviews?productId=${productId}&userId=${user.id}`)
    if (layCurrentUser()?.id !== user.id) throw new Error("Tài khoản đã thay đổi.")
    if (reviews.some(review => review.userId === user.id && review.productId === productId)) throw new Error("Bạn đã đánh giá sản phẩm này rồi.")
    return user
}

export async function createProductReview(productId: number, rating: number, content: string, imageFiles: File[] = []) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error("Vui lòng chọn từ 1 đến 5 sao.")
    const reviewContent = content.trim()
    if (!reviewContent || reviewContent.length > 1000) throw new Error("Nội dung đánh giá phải từ 1 đến 1000 ký tự.")
    const user = await checkReviewPermission(productId)
    if (useSupabase) {
        const { data: profile, error: profileError } = await getSupabase().from("profiles").select("fullName").eq("id", user.id).single();
        if (profileError || !profile) throw new Error("Không thể tải hồ sơ tài khoản.");
        if (layCurrentUser()?.id !== user.id) throw new Error("Tài khoản đã thay đổi.");
        const { data, error } = await getSupabase().from("reviews").insert({ productId, userId: user.id, userName: profile.fullName, rating, content: reviewContent }).select().single();
        if (error) throw new Error(error.message);
        return data as Review;
    }

    if (imageFiles.length > 5) {
        throw new Error("Bạn chỉ được đính kèm tối đa 5 ảnh.")
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"]
    const maxImageSize = 5 * 1024 * 1024

    if (imageFiles.some(file =>
        !allowedTypes.includes(file.type) || file.size === 0 || file.size > maxImageSize
    )) {
        throw new Error("Ảnh phải là JPG, PNG hoặc WebP và tối đa 5 MB mỗi ảnh.")
    }

    const images: string[] = []

    for (const file of imageFiles) {
        images.push(await uploadImage(file))
    }

    if (layCurrentUser()?.id !== user.id) {
        throw new Error("Tài khoản đã thay đổi.")
    }
    return apiRequest<Review>("/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, userId: user.id, userName: user.fullName, rating, content: reviewContent, createdAt: new Date().toISOString(), images })
    })
}
