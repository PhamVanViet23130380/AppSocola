import type { Order } from "../types/order";
import { getSupabase, useSupabase } from "./supabase";
import type { Product } from "../types/product";
import { API_BASE_URL, apiRequest } from "./apiConfig";

export const PRODUCTS_API = `${API_BASE_URL}/products`;

export const CATEGORIES_API = `${API_BASE_URL}/categories`;

export type Category = {
    id: number;
    slug: string;
    name: string;
    image: string;
};

export function getProductBySlugUrl(slug: string): string {
    return `${PRODUCTS_API}?slug=${encodeURIComponent(slug)}`;
}

export function getProductByIdUrl(id: number): string {
    return `${PRODUCTS_API}/${id}`;
}

export function getProducts(): Promise<Product[]> {
    return apiRequest<Product[]>("/products");
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
    const products = await apiRequest<Product[]>(`/products?slug=${encodeURIComponent(slug)}`);
    return products[0] ?? null;
}

export function getProductById(id: number): Promise<Product> {
    return apiRequest<Product>(`/products/${id}`);
}

export function createProduct(product: Omit<Product, "id">): Promise<Product> {
    return apiRequest<Product>("/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
    });
}

export function updateProduct(id: number, values: Partial<Omit<Product, "id">>): Promise<Product> {
    return apiRequest<Product>(`/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
    });
}

export function deleteProduct(id: number): Promise<void> {
    return apiRequest<void>(`/products/${id}`, { method: "DELETE" });
}

export type BestSellerStat = {
    product_id: number;
    sold_quantity: number;
};

export async function getBestSellerStats(signal?: AbortSignal): Promise<BestSellerStat[]> {
    if (useSupabase) {
        let query = getSupabase().rpc("chocoluxe_best_sellers");
        if (signal) query = query.abortSignal(signal);
        const { data, error } = await query;
        if (error) throw new Error(error.message);
        return (data ?? []).map((item: BestSellerStat) => ({
            product_id: Number(item.product_id),
            sold_quantity: Number(item.sold_quantity)
        }));
    }

    const orders = await apiRequest<Order[]>(`/orders?status=${encodeURIComponent("Đã giao")}`, { signal });
    const sold = new Map<number, number>();
    for (const order of orders) {
        if (order.status !== "Đã giao") continue;
        for (const item of order.items ?? []) {
            const id = Number(item.productId);
            const quantity = Number(item.quantity);
            if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(quantity) || quantity < 1) continue;
            sold.set(id, (sold.get(id) ?? 0) + quantity);
        }
    }
    return [...sold.entries()]
        .map(([product_id, sold_quantity]) => ({ product_id, sold_quantity }))
        .sort((a, b) => b.sold_quantity - a.sold_quantity || a.product_id - b.product_id)
        .slice(0, 5);
}
