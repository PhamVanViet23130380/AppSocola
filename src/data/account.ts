import { capNhatPhienLogin, layCurrentUser, type User } from "./users";

const API_URL = "http://localhost:3000";

export interface ProfileData {
    fullName: string;
    email: string;
    phone: string;
    gender: string;
    birthday: string;
}

function layThongTinProfile(user: User): ProfileData {
    return {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone ?? "",
        gender: user.gender ?? "",
        birthday: user.birthday ?? "",
    };
}

export async function getProfile(): Promise<ProfileData> {
    const currentUser = layCurrentUser();
    if (!currentUser) {
        throw new Error("Vui lòng đăng nhập để xem thông tin cá nhân");
    }

    let user: User;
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

    return layThongTinProfile(user);
}

export async function saveProfile(profile: ProfileData): Promise<ProfileData> {
    const currentUser = layCurrentUser();
    if (!currentUser) {
        throw new Error("Vui lòng đăng nhập để lưu thông tin cá nhân");
    }

    const thongTinMoi = {
        fullName: profile.fullName.trim(),
        email: profile.email.trim().toLowerCase(),
        phone: profile.phone.trim(),
        gender: profile.gender,
        birthday: profile.birthday,
    };

    let users: User[];
    try {
        const response = await fetch(`${API_URL}/users?email=${encodeURIComponent(thongTinMoi.email)}`);
        if (!response.ok) throw new Error();
        users = await response.json();
    } catch {
        throw new Error("Không thể kiểm tra email. Vui lòng thử lại");
    }

    if (users.some((user) => user.id !== currentUser.id)) {
        throw new Error("Email này đã được tài khoản khác sử dụng");
    }

    if (layCurrentUser()?.id !== currentUser.id) {
        throw new Error("Phiên đăng nhập đã thay đổi. Vui lòng thử lại");
    }

    let user: User;
    try {
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(currentUser.id)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(thongTinMoi),
        });
        if (!response.ok) throw new Error();
        user = await response.json();
    } catch {
        throw new Error("Không thể lưu thông tin cá nhân. Vui lòng thử lại");
    }

    capNhatPhienLogin({ id: currentUser.id, fullName: user.fullName, email: user.email });
    return layThongTinProfile(user);
}
