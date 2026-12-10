import type { Product } from "../data/products";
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
