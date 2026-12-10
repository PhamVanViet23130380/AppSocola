import { API_BASE_URL, apiFetch } from "../api/apiConfig";
const CURRENT_USER_KEY = "chocoluxe-current-user";

export interface User {
    id: number;
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    gender?: string;
    birthday?: string;
    avatar?: string;
}

export interface CurrentUser {
    id: number;
    fullName: string;
    email: string;
}

type LoginResult = | { success: true; user: CurrentUser } | { success: false; message: string };

export async function login(email: string, matKhau: string): Promise<LoginResult> {
    const emailChuanHoa = email.trim().toLowerCase();

    try {
        const response = await apiFetch(`${API_BASE_URL}/users?email=${encodeURIComponent(emailChuanHoa)}`);
        if (!response.ok) {
            throw new Error("Không thể tải tài khoản");
        }

        const users: User[] = await response.json();
        const taiKhoan = users.find((user) => user.password === matKhau);

        if (!taiKhoan) {
            return { success: false, message: "Email hoặc mật khẩu không đúng" };
        }

        return {
            success: true,
            user: { id: taiKhoan.id, fullName: taiKhoan.fullName, email: taiKhoan.email },
        };
    } catch {
        return { success: false, message: "Không thể kết nối đến máy chủ. Vui lòng thử lại" };
    }
}


type RegisterResult = { success: true } | { success: false; message: string };

export async function register(
    fullName: string,
    email: string,
    password: string
): Promise<RegisterResult> {
    const normalizedEmail = email.trim().toLowerCase();

    try {
        const check = await apiFetch(
            `${API_BASE_URL}/users?email=${encodeURIComponent(normalizedEmail)}`
        );
        if (!check.ok) throw new Error();

        const existingUsers: User[] = await check.json();
        if (existingUsers.length > 0) {
            return { success: false, message: "Email này đã được đăng ký." };
        }

        const response = await apiFetch(`${API_BASE_URL}/users`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fullName, email: normalizedEmail, password }),
        });
        if (!response.ok) throw new Error();

        return { success: true };
    } catch {
        return { success: false, message: "Không thể đăng ký lúc này. Vui lòng thử lại." };
    }
}




function xoaPhienLogin() {
    localStorage.removeItem(CURRENT_USER_KEY);
    sessionStorage.removeItem(CURRENT_USER_KEY);
}

export function luuPhienLogin(user: CurrentUser, ghiNhoLogin: boolean) {
    xoaPhienLogin();

    const storage = ghiNhoLogin ? localStorage : sessionStorage;
    ghiPhienLogin(user, storage);
}

export function capNhatPhienLogin(user: CurrentUser) {
    if (layCurrentUser()?.id !== user.id) return;

    const storage = localStorage.getItem(CURRENT_USER_KEY) !== null ? localStorage : sessionStorage;
    ghiPhienLogin(user, storage);
}

function ghiPhienLogin(user: CurrentUser, storage: Storage) {
    storage.setItem(CURRENT_USER_KEY, JSON.stringify({
        id: user.id,
        fullName: user.fullName,
        email: user.email,
    }));

    window.dispatchEvent(new Event("auth-change"));
}

export function logout() {
    xoaPhienLogin();
    window.dispatchEvent(new Event("auth-change"));
}

export function layCurrentUser(): CurrentUser | null {
    try {
        const saved = localStorage.getItem(CURRENT_USER_KEY) ?? sessionStorage.getItem(CURRENT_USER_KEY);
        if (!saved) return null;
        const user = JSON.parse(saved);
        if (
            !user || !Number.isInteger(user.id) || typeof user.fullName !== "string" || !user.fullName.trim() || typeof user.email !== "string" || !user.email.trim()
        ) {
            return null;
        }

        return { id: user.id, fullName: user.fullName, email: user.email };
    } catch {
        return null;
    }
}
