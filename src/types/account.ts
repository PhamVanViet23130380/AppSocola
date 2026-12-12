export interface ProfileData {
    fullName: string;
    email: string;
    phone: string;
    gender: string;
    birthday: string;
    avatar: string;
}

export interface AddressEntry {
    id: number;
    userId: number | string;
    receiverName: string;
    receiverPhone: string;
    province: string;
    district: string;
    ward: string;
    detailAddress: string;
    isDefault: boolean;
    createdAt: string;
}

export type AddressInput = Omit<AddressEntry, "id" | "userId" | "createdAt">;
