import { getSupabase, setRememberSession, useSupabase } from "../api/supabase";
import type { User as AuthUser } from "@supabase/supabase-js";
import { API_BASE_URL, apiFetch } from "../api/apiConfig";
const CURRENT_USER_KEY = "chocoluxe-current-user";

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

type LoginResult = | { success: true; user: CurrentUser } | { success: false; message: string };

export async function login(email: string, matKhau: string, remember = true): Promise<LoginResult> {
    const emailChuanHoa = email.trim().toLowerCase();

    if (useSupabase) {
        try {
            setRememberSession(remember);
            const { data, error } = await getSupabase().auth.signInWithPassword({ email: emailChuanHoa, password: matKhau });
            if (error || !data.user) return { success: false, message: error?.message || "Đăng nhập thất bại." };
            try {
                const user = await fromAuth(data.user);
                ++authVersion;
                onlineAuthId = data.user.id;
                setOnlineUser(user);
                return { success: true, user };
            } catch (error) {
                await getSupabase().auth.signOut({ scope: "local" });
                throw error;
            }
        } catch (error) {
            return { success: false, message: error instanceof Error ? error.message : "Không thể đăng nhập." };
        }
    }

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
    if (useSupabase) {
        try {
            if (password.length < 8) return { success: false, message: "Mật khẩu phải có ít nhất 8 ký tự." };
            const { data, error } = await getSupabase().auth.signUp({ email: normalizedEmail, password,
                options: { data: { fullName, full_name: fullName }, emailRedirectTo: `${location.origin}/login` } });
            if (error) return { success: false, message: error.message };
            if (data.session) await getSupabase().auth.signOut({ scope: "local" });
            return { success: true };
        } catch (error) {
            return { success: false, message: error instanceof Error ? error.message : "Không thể đăng ký." };
        }
    }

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

let onlineUser: CurrentUser | null = null;
let onlineAuthId: string | null = null;
let authVersion = 0;

async function fromAuth(user: AuthUser): Promise<CurrentUser> {
    const { data, error } = await getSupabase().from("profiles")
        .select("id, fullName").eq("auth_id", user.id).single();
    if (error || !data || !Number.isSafeInteger(data.id)) {
        throw new Error("Không thể tải hồ sơ tài khoản. Vui lòng kiểm tra bảng profiles.");
    }
    return { id: data.id, email: user.email || "", fullName: data.fullName };
}

function setOnlineUser(user: CurrentUser | null) {
    onlineUser = user;
    window.dispatchEvent(new Event("auth-change"));
}

export function isPasswordRecovery() {
    return Boolean(onlineUser && onlineAuthId && sessionStorage.getItem("chocoluxe-recovery") === onlineAuthId);
}

async function syncAuthUser(user: AuthUser | null) {
    const version = ++authVersion;
    if (!user) {
        onlineAuthId = null;
        setOnlineUser(null);
        return;
    }
    if (onlineAuthId !== user.id) {
        onlineAuthId = user.id;
        setOnlineUser(null);
    }
    try {
        const profile = await fromAuth(user);
        if (version === authVersion) setOnlineUser(profile);
    } catch {
        if (version === authVersion) setOnlineUser(null);
    }
}

export async function initializeAuth() {
    if (!useSupabase) return;
    try {
        const auth = getSupabase().auth;
        auth.onAuthStateChange((event, session) => {
            if (event === "PASSWORD_RECOVERY" && session) sessionStorage.setItem("chocoluxe-recovery", session.user.id);
            if (!session) {
                sessionStorage.removeItem("chocoluxe-recovery");
                void syncAuthUser(null);
                return;
            }
            if (onlineAuthId === session.user.id && onlineUser) return;
            const version = authVersion;
            setTimeout(() => {
                if (version === authVersion) void syncAuthUser(session.user);
            }, 0);
        });
        const { data, error } = await auth.getSession();
        if (error) throw error;
        await syncAuthUser(data.session?.user ?? null);
    } catch {
        onlineAuthId = null;
        setOnlineUser(null);
    }
}

export function luuPhienLogin(user: CurrentUser, ghiNhoLogin: boolean) {
    if (useSupabase) { setOnlineUser(user); return; }
    xoaPhienLogin();

    const storage = ghiNhoLogin ? localStorage : sessionStorage;
    ghiPhienLogin(user, storage);
}

export function capNhatPhienLogin(user: CurrentUser) {
    if (layCurrentUser()?.id !== user.id) return;
    if (useSupabase) { setOnlineUser(user); return; }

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

export async function logout() {
    if (useSupabase) {
        const { error } = await getSupabase().auth.signOut({ scope: "local" });
        if (error) { window.alert("Không thể đăng xuất. Vui lòng thử lại."); return; }
        ++authVersion;
        onlineAuthId = null;
        setOnlineUser(null);
        return;
    }
    xoaPhienLogin();
    window.dispatchEvent(new Event("auth-change"));
}

export function layCurrentUser(): CurrentUser | null {
    if (useSupabase) return onlineUser;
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
