export type CartItem = {
    id: number;
    userId: number | string;
    productId: number;
    name: string;
    slug: string;
    image: string;
    price: number;
    originalPrice: number;
    weightGrams: number;
    quantity: number;
};
