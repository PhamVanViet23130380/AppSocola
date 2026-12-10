import { getSupabase, useSupabase } from "../api/supabase";
import { apiRequest } from "../api/apiConfig"
import { getMyOrders } from "./orders"
import { layCurrentUser } from "./users"

export type Review = {
    id: number
    productId: number
    userId: number | string
    userName: string
    rating: number
    content: string
    createdAt: string
}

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

export async function createProductReview(productId: number, rating: number, content: string) {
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
    return apiRequest<Review>("/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, userId: user.id, userName: user.fullName, rating, content: reviewContent, createdAt: new Date().toISOString() })
    })
}
