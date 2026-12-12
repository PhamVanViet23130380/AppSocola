export type ProductCategory = "dark" | "milk" | "nuts" | "gift";

export interface Product {
  id: number
  slug: string
  name: string
  price: number
  stock: number
  discountPercent?: number
  category: ProductCategory
  cocoaPercent: number | null
  weightGrams: number
  image: string
  description: string
  createdAt?: string;
}
