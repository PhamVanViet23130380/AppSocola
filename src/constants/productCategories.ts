import type { ProductCategory } from "../types/product";

export const productCategories: { id: ProductCategory | "all"; name: string }[] = [
  { id: "all", name: "Tất cả" },
  { id: "dark", name: "Socola đen" },
  { id: "milk", name: "Socola sữa" },
  { id: "nuts", name: "Socola hạt" },
  { id: "gift", name: "Hộp quà socola" },
]
