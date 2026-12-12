export type Review = {
    id: number
    productId: number
    userId: number | string
    userName: string
    rating: number
    content: string
    createdAt: string
}
