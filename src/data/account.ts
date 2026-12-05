import { layCurrentUser, type User } from "./users";

const API_URL = "http://localhost:3000";

export interface ProfileData {
    fullName: string;
    email: string;
    phone: string;
    gender: string;
    birthday: string;
}

export async function getProfile(): Promise<ProfileData> {
    const currentUser = layCurrentUser();
    if (!currentUser) {
        throw new Error("Vui lòng đăng nhập để xem thông tin cá nhân");
    }

    let user: User & { birthday?: string };
    try {
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(currentUser.id)}`);
        if (!response.ok) {
            throw new Error();
        }
        user = await response.json();
    } catch {
        throw new Error("Không thể tải thông tin cá nhân. Vui lòng thử lại");
    }

    if (layCurrentUser()?.id !== currentUser.id) {
        throw new Error("Vui lòng thử lại");
    }

    return {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone ?? "",
        gender: user.gender ?? "",
        birthday: user.birthday ?? "",
    };
}
