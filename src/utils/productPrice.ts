import type { Product } from "../types/product";

export function getDiscountPercent(product: Product): number {
  const value = product.discountPercent ?? 0;
  return Math.max(0, Math.min(100, value));
}

export function getProductPrice(product: Product): number {
  return Math.round(product.price * (100 - getDiscountPercent(product)) / 100);
}
