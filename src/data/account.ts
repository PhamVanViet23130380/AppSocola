import { getSupabase, useSupabase } from "../api/supabase";
import { API_BASE_URL, apiFetch } from "../api/apiConfig";
import { capNhatPhienLogin, layCurrentUser, type User } from "./users";


export interface ProfileData {
    fullName: string;
    email: string;
    phone: string;
    gender: string;
    birthday: string;
    avatar: string;
}

function layThongTinProfile(user: User): ProfileData {
    return {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone ?? "",
        gender: user.gender ?? "",
        birthday: user.birthday ?? "",
        avatar: user.avatar ?? "",
    };
}

function docAnhDaiDien(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                resolve(reader.result);
            } else {
                reject(new Error("Không thể đọc ảnh đại diện"));
            }
        };
        reader.onerror = () => reject(new Error("Không thể đọc ảnh đại diện"));
        reader.readAsDataURL(file);
    });
}

export async function getProfile(): Promise<ProfileData> {
    const currentUser = layCurrentUser();
    if (!currentUser) {
        throw new Error("Vui lòng đăng nhập để xem thông tin cá nhân");
    }

    let user: User;
    try {
        const response = await apiFetch(`${API_BASE_URL}/${useSupabase ? "profiles" : "users"}/${encodeURIComponent(currentUser.id)}`);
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

    return layThongTinProfile(useSupabase ? { ...user, email: currentUser.email } : user);
}

export async function saveProfile(profile: ProfileData, avatarFile?: File): Promise<ProfileData> {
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

    if (useSupabase) {
        if (thongTinMoi.email !== currentUser.email.toLowerCase()) throw new Error("Chưa hỗ trợ đổi email đăng nhập.");
        if (avatarFile && avatarFile.size > 2 * 1024 * 1024) throw new Error("Ảnh đại diện tối đa 2 MB.");
        const avatar = avatarFile ? await docAnhDaiDien(avatarFile) : undefined;
        const { fullName, phone, gender, birthday } = thongTinMoi;
        const { data, error } = await getSupabase().from("profiles").update({ fullName, phone, gender, birthday: birthday || "", ...(avatar ? { avatar } : {}) }).eq("id", currentUser.id).select().single();
        if (error) throw new Error(error.message);
        capNhatPhienLogin({ ...currentUser, fullName });
        return layThongTinProfile({ ...data, email: currentUser.email } as User);
    }

    let users: User[];
    try {
        const response = await apiFetch(`${API_BASE_URL}/users?email=${encodeURIComponent(thongTinMoi.email)}`);
        if (!response.ok) throw new Error();
        users = await response.json();
    } catch {
        throw new Error("Không thể kiểm tra email. Vui lòng thử lại");
    }

    if (users.some((user) => user.id !== currentUser.id)) {
        throw new Error("Email này đã được tài khoản khác sử dụng");
    }

    const avatar = avatarFile ? await docAnhDaiDien(avatarFile) : undefined;
    if (layCurrentUser()?.id !== currentUser.id) {
        throw new Error("Phiên đăng nhập đã thay đổi. Vui lòng thử lại");
    }

    let user: User;
    try {
        const response = await apiFetch(`${API_BASE_URL}/users/${encodeURIComponent(currentUser.id)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...thongTinMoi, avatar }),
        });
        if (!response.ok) throw new Error();
        user = await response.json();
    } catch {
        throw new Error("Không thể lưu thông tin cá nhân. Vui lòng thử lại");
    }

    capNhatPhienLogin({ id: currentUser.id, fullName: user.fullName, email: user.email });
    return layThongTinProfile(user);
}


export async function changePassword(
    currentPassword: string,
    newPassword: string,
): Promise<void>{
    const currentUser = layCurrentUser();
    if (!currentUser) {
        throw new Error("Vui lòng đăng nhập để đổi mật khẩu");
    }

    if (useSupabase) {
        if (newPassword.length < 8) throw new Error("Mật khẩu mới phải có ít nhất 8 ký tự.");
        const auth = getSupabase().auth;
        const { error: loginError } = await auth.signInWithPassword({ email: currentUser.email, password: currentPassword });
        if (loginError) throw new Error("Mật khẩu hiện tại không đúng hoặc không thể xác thực.");
        const { error } = await auth.updateUser({ password: newPassword });
        if (error) throw new Error(error.message);
        return;
    }
    const userUrl = `${API_BASE_URL}/users/${encodeURIComponent(currentUser.id)}`;
    const userResponse = await apiFetch(userUrl);

    if (!userResponse.ok) {
        throw new Error("Không thể tải thông tin tài khoản.");
    }

    const user: User = await userResponse.json();

    if (user.password !== currentPassword) {
        throw new Error("Mật khẩu hiện tại không đúng.");
    }

    if (layCurrentUser()?.id !== currentUser.id) {
        throw new Error("Phiên đăng nhập đã thay đổi. Vui lòng thử lại.");
    }

    const updateResponse = await apiFetch(userUrl, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
    });

    if (!updateResponse.ok) {
        throw new Error("Không thể lưu mật khẩu mới. Vui lòng thử lại.");
    }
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

export class AddressDefaultError extends Error {
    constructor(public address: AddressEntry) {
        super("Đã lưu địa chỉ nhưng chưa đặt được làm mặc định. Bạn có thể bấm Lưu để thử lại.");
    }
}

function currentUserId() {
    const user = layCurrentUser();
    if (!user) throw new Error("Vui lòng đăng nhập để quản lý địa chỉ");
    return user.id;
}

function checkAddressUser(userId: number | string) {
    if (layCurrentUser()?.id !== userId) {
        throw new Error("Phiên đăng nhập đã thay đổi. Vui lòng thử lại");
    }
}

async function addressRequest(path: string, errorMessage: string, options?: RequestInit) {
    const response = await apiFetch(`${API_BASE_URL}/addresses${path}`, options).catch(() => null);
    if (!response?.ok) throw new Error(errorMessage);
    return response;
}

async function getUserAddresses(userId: number | string): Promise<AddressEntry[]> {
    checkAddressUser(userId);
    const response = await addressRequest(`?userId=${encodeURIComponent(userId)}`, "Không tải được danh sách địa chỉ");
    const addresses: AddressEntry[] = await response.json();
    checkAddressUser(userId);
    return addresses.filter((address) => String(address.userId) === String(userId));
}

export async function getAddresses() {
    return getUserAddresses(currentUserId());
}

async function getOwnedAddress(id: number, userId: number | string): Promise<AddressEntry> {
    checkAddressUser(userId);
    const response = await addressRequest(`/${encodeURIComponent(id)}`, "Không tải được địa chỉ");
    const address: AddressEntry = await response.json();
    checkAddressUser(userId);
    if (String(address.userId) !== String(userId)) {
        throw new Error("Không tìm thấy địa chỉ của bạn");
    }
    return address;
}

export async function getAddress(id: number) {
    return getOwnedAddress(id, currentUserId());
}

async function patchAddress(id: number, data: Partial<AddressInput>, userId: number | string): Promise<AddressEntry> {
    checkAddressUser(userId);
    const response = await addressRequest(`/${encodeURIComponent(id)}`, "Không cập nhật được địa chỉ", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    return response.json();
}

async function restoreDefaults(changed: AddressEntry[], userId: number | string) {
    for (const address of changed) {
        if (layCurrentUser()?.id !== userId) return;

        try {
            await patchAddress(address.id, { isDefault: address.isDefault }, userId);
        } catch {
        }
    }
}

async function changeDefault(addresses: AddressEntry[], id: number, userId: number | string) {
    const selected = addresses.find((address) => String(address.id) === String(id));
    if (!selected) throw new Error("Không tìm thấy địa chỉ của bạn");

    const changed: AddressEntry[] = [];
    try {
        for (const address of addresses) {
            if (address.isDefault && address !== selected) {
                changed.push(address);
                await patchAddress(address.id, { isDefault: false }, userId);
            }
        }
        if (!selected.isDefault) {
            changed.push(selected);
            await patchAddress(selected.id, { isDefault: true }, userId);
        }
    } catch (error) {
        await restoreDefaults(changed, userId);
        throw error;
    }

    return changed;
}

export async function setDefaultAddress(id: number) {
    const userId = currentUserId();
    const addresses = await getUserAddresses(userId);
    await changeDefault(addresses, id, userId);
    checkAddressUser(userId);
}

export async function saveAddress(data: AddressInput, id?: number): Promise<AddressEntry> {
    const userId = currentUserId();
    const fields = {
        receiverName: data.receiverName.trim(),
        receiverPhone: data.receiverPhone.replace(/\s/g, ""),
        province: data.province.trim(),
        district: data.district.trim(),
        ward: data.ward.trim(),
        detailAddress: data.detailAddress.trim(),
    };
    let savedAddress: AddressEntry;
    let makeDefault = data.isDefault;

    if (id === undefined) {
        const addresses = await getUserAddresses(userId);
        makeDefault = makeDefault || !addresses.some((address) => address.isDefault);
        checkAddressUser(userId);
        const response = await addressRequest("", "Không thêm được địa chỉ", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ...fields,
                userId,
                isDefault: addresses.length === 0,
                createdAt: new Date().toISOString(),
            }),
        });
        savedAddress = await response.json();
    } else {
        const address = await getOwnedAddress(id, userId);
        makeDefault = makeDefault || address.isDefault;
        savedAddress = await patchAddress(id, fields, userId);
    }

    checkAddressUser(userId);
    if (makeDefault) {
        try {
            const addresses = await getUserAddresses(userId);
            await changeDefault(addresses, savedAddress.id, userId);
            savedAddress = { ...savedAddress, isDefault: true };
        } catch {
            checkAddressUser(userId);
            throw new AddressDefaultError(savedAddress);
        }
    }

    checkAddressUser(userId);
    return savedAddress;
}

export async function deleteAddress(id: number) {
    const userId = currentUserId();
    const addresses = await getUserAddresses(userId);
    const address = addresses.find((item) => String(item.id) === String(id));
    if (!address) throw new Error("Không tìm thấy địa chỉ của bạn");

    const remaining = addresses.filter((item) => item !== address);
    const nextDefault = remaining.find((item) => item.isDefault) ?? remaining[0];
    const changed = address.isDefault && nextDefault
        ? await changeDefault(addresses, nextDefault.id, userId)
        : [];

    try {
        checkAddressUser(userId);
        await addressRequest(`/${encodeURIComponent(id)}`, "Không xóa được địa chỉ", { method: "DELETE" });
    } catch (error) {
        if (changed.length > 0 && layCurrentUser()?.id === userId) {
            try {
                await getOwnedAddress(id, userId);
                await restoreDefaults(changed, userId);
            } catch {
            }
        }
        throw error;
    }

    checkAddressUser(userId);
}

export function formatAddress(address: AddressInput) {
    return [address.detailAddress, address.ward, address.district, address.province]
        .filter(Boolean)
        .join(", ");
}
