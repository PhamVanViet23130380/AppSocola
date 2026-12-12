export interface User {
    id: number | string;
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    gender?: string;
    birthday?: string;
    avatar?: string;
}

export interface CurrentUser {
    id: number | string;
    fullName: string;
    email: string;
}
