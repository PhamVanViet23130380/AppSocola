import type { Order } from "../data/orders";
import { API_BASE_URL, apiRequest } from "./apiConfig";

export const ORDERS_API = `${API_BASE_URL}/orders`;

export function getOrderUrl(id: number | string): string {
    return `${ORDERS_API}/${encodeURIComponent(String(id))}`;
}

export function getOrders(): Promise<Order[]> {
    return apiRequest<Order[]>("/orders");
}

export function getOrder(id: number | string): Promise<Order> {
    return apiRequest<Order>(`/orders/${encodeURIComponent(String(id))}`);
}

export function createOrder(order: Omit<Order, "id">): Promise<Order> {
    return apiRequest<Order>("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
    });
}

export function updateOrder(id: number | string, values: Partial<Omit<Order, "id">>): Promise<Order> {
    return apiRequest<Order>(`/orders/${encodeURIComponent(String(id))}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
    });
}
