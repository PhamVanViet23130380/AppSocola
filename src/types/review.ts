export type Review = {
    id: number
    productId: number
    userId: number | string
    userName: string
    rating: number
    images?: string[]
    content: string
    createdAt: string
}
