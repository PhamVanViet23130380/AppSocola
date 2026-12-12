export type Voucher = {
    id: number
    code: string
    type: "percent" | "shipping"
    value: number
    minSubtotal: number
    active: boolean
}
