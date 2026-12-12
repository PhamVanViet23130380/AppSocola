import { useSupabase } from "../../api/supabase";
import "./Profile.css"
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react"
import { Link } from "react-router"
import { formatAddress, getAddresses, getProfile, saveProfile, type ProfileData } from "../../api/accountApi"
import { logout } from "../../api/authApi"

function kiemTraThongTin(profile: ProfileData) {
    const fullName = profile.fullName.trim()
    const email = profile.email.trim()
    const phone = profile.phone.trim()

    if (!fullName || fullName.length > 100) {
        return "Họ và tên phải có từ 1 đến 100 ký tự"
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return "Vui lòng nhập email hợp lệ"
    }

    if (phone && !/^(0|\+84)[0-9]{9}$/.test(phone)) {
        return "Số điện thoại phải bắt đầu bằng 0 hoặc +84, theo sau là 9 chữ số"
    }

    if (profile.gender && profile.gender !== "nam" && profile.gender !== "nu") {
        return "Vui lòng chọn giới tính hợp lệ"
    }

    if (profile.birthday) {
        const ngaySinh = new Date(profile.birthday + "T00:00:00")
        if (Number.isNaN(ngaySinh.getTime()) || ngaySinh > new Date()) {
            return "Ngày sinh phải hợp lệ và không lớn hơn ngày hiện tại"
        }
    }

    return ""
}

function Profile() {
    const [avatarMoi, setAvatarMoi] = useState<{ file: File; url: string } | null>(null)
    const [avatarError, setAvatarError] = useState("")
    const [profile, setProfile] = useState<ProfileData | null>(null)
    const [draft, setDraft] = useState<ProfileData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [retryCount, setRetryCount] = useState(0)
    const [saving, setSaving] = useState(false)
    const [saveError, setSaveError] = useState("")
    const [saveMessage, setSaveMessage] = useState("")
    const [defaultAddress, setDefaultAddress] = useState("")
    const [addressLoading, setAddressLoading] = useState(true)
    const [addressError, setAddressError] = useState("")
    const isEditing = draft !== null
    const thongTin = draft ?? profile
    const avatar = avatarMoi?.url ?? thongTin?.avatar

    useEffect(() => {
        let active = true

        async function loadProfile() {
            setLoading(true)
            setError("")

            try {
                const data = await getProfile()
                if (active) setProfile(data)
            } catch (error) {
                if (active) {
                    setError(error instanceof Error ? error.message : "Không thể tải thông tin cá nhân")
                }
            } finally {
                if (active) setLoading(false)
            }
        }

        loadProfile()

        return () => {
            active = false
        }
    }, [retryCount])

    useEffect(() => {
        let active = true

        async function loadDefaultAddress() {
            try {
                const addresses = await getAddresses()
                const address = addresses.find((item) => item.isDefault)
                if (active && address) setDefaultAddress(formatAddress(address))
            } catch {
                if (active) setAddressError("Không tải được địa chỉ giao hàng")
            } finally {
                if (active) setAddressLoading(false)
            }
        }

        loadDefaultAddress()
        return () => { active = false }
    }, [])

    useEffect(() => {
        return () => {
            if (avatarMoi) URL.revokeObjectURL(avatarMoi.url)
        }
    }, [avatarMoi])

    function handleEdit() {
        setDraft(profile)
        setSaveError("")
        setSaveMessage("")
    }

    function handleCancel() {
        setDraft(null)
        setAvatarMoi(null)
        setAvatarError("")
        setSaveError("")
    }

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target
        setDraft((current) => current ? { ...current, [name]: value } : null)
        setSaveError("")
    }

    function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
        const image = event.currentTarget.files?.[0]
        if (!image) return

        if (!image.type.startsWith("image/") || image.size > 5 * 1024 * 1024) {
            setAvatarMoi(null)
            setAvatarError("Vui lòng chọn ảnh có dung lượng tối đa 5 MB")
            event.currentTarget.value = ""
            return
        }

        setAvatarMoi({ file: image, url: URL.createObjectURL(image) })
        setAvatarError("")
        setSaveError("")
    }

    async function handleSave(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!draft || saving || avatarError) return

        const loi = kiemTraThongTin(draft)
        setSaveError(loi)
        if (loi) return

        setSaving(true)
        try {
            const data = await saveProfile(draft, avatarMoi?.file)
            setProfile(data)
            setDraft(null)
            setAvatarMoi(null)
            setSaveMessage("Đã lưu thông tin cá nhân")
        } catch (error) {
            setSaveError(error instanceof Error ? error.message : "Không thể lưu thông tin cá nhân")
        } finally {
            setSaving(false)
        }
    }

    return (
        <main className="profilePage">
            <div className="profileLayout">
                <aside className="profileMenu">
                    <h2>Tài khoản</h2>
                    <Link to="/profile" className="profileMenuLink profileMenuActive">
                        <i className="fa-solid fa-user" aria-hidden="true"></i>
                        <span>Thông tin cá nhân</span>
                    </Link>
                    <Link to="/profile/address" className="profileMenuLink">
                        <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
                        <span>Địa chỉ của tôi</span>
                    </Link>
                    <Link to="/profile/orders" className="profileMenuLink">
                        <i className="fa-solid fa-receipt" aria-hidden="true"></i>
                        <span>Đơn hàng của tôi</span>
                    </Link>
                    <Link to="/profile/yeu-thich" className="profileMenuLink">
                        <i className="fa-regular fa-heart" aria-hidden="true"></i>
                        Sản phẩm yêu thích
                    </Link>
                    <Link to="/profile/password" className="profileMenuLink">
                        <i className="fa-solid fa-lock" aria-hidden="true"></i>
                        <span>Đổi mật khẩu</span>
                    </Link>
                    <button className="profileMenuLink profileLogout" type="button" onClick={logout}>
                        <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                        <span>Đăng xuất</span>
                    </button>
                </aside>

                <section className="profileContent">
                    <h1>Thông tin cá nhân</h1>

                    {loading ? (
                        <p role="status">Đang tải thông tin cá nhân...</p>
                    ) : error || !thongTin ? (
                        <div>
                            <p role="alert">{error || "Không tìm thấy thông tin cá nhân"}</p>
                            <button type="button" className="profileEditButton" onClick={() => setRetryCount(retryCount + 1)}>
                                Thử lại
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSave} noValidate>
                            <div className="profileAvatarRow">
                                <div className="profileAvatar">
                                    {avatar ? (<img src={avatar} alt="Ảnh đại diện" />) : (<i className="fa-solid fa-user" aria-hidden="true"></i>)}
                                </div>
                                {isEditing ? (
                                    <label className="profilePhotoButton">
                                        Chọn ảnh
                                        <input type="file" accept="image/*" onChange={handleAvatarChange} disabled={saving} />
                                    </label>
                                ) : (<span>Ảnh đại diện</span>)}
                            </div>

                            <div className="profileFields">
                                <div className="profileField">
                                    {isEditing ? (
                                        <label className="profileLabel" htmlFor="profileName">Họ và tên</label>
                                    ) : (<span className="profileLabel">Họ và tên</span>)}
                                    {isEditing ? (<input className="profileInput" id="profileName" type="text" name="fullName" value={thongTin.fullName} onChange={handleChange} disabled={saving} />) : (<p>{thongTin.fullName}</p>)}
                                </div>
                                <div className="profileField">
                                    {isEditing ? (
                                        <label className="profileLabel" htmlFor="profilePhone">Số điện thoại</label>
                                    ) : (<span className="profileLabel">Số điện thoại</span>)}
                                    {isEditing ? (<input className="profileInput" id="profilePhone" type="tel" name="phone" value={thongTin.phone} onChange={handleChange} disabled={saving} />) : (<p>{thongTin.phone || "Chưa cập nhật"}</p>)}
                                </div>
                                <div className="profileField profileEmail">
                                    {isEditing ? (
                                        <label className="profileLabel" htmlFor="profileEmail">Email</label>
                                    ) : (<span className="profileLabel">Email</span>)}
                                    {isEditing ? (<input className="profileInput" id="profileEmail" type="email" name="email" value={thongTin.email} onChange={handleChange} disabled={saving || useSupabase} />) : (<p>{thongTin.email}</p>)}
                                </div>
                                <div className="profileField">
                                    <span className="profileLabel">Giới tính</span>
                                    {isEditing || thongTin.gender ? (
                                        <div className="genderOptions">
                                            <label>
                                                <input type="radio" name="gender" value="nam" checked={thongTin.gender === "nam"} onChange={handleChange} disabled={!isEditing || saving} />
                                                Nam
                                            </label>
                                            <label>
                                                <input type="radio" name="gender" value="nu" checked={thongTin.gender === "nu"} onChange={handleChange} disabled={!isEditing || saving} />
                                                Nữ
                                            </label>
                                        </div>
                                    ) : (<p>Chưa cập nhật</p>)}
                                </div>
                                <div className="profileField">
                                    {isEditing ? (
                                        <label className="profileLabel" htmlFor="profileBirthday">Ngày sinh</label>
                                    ) : (<span className="profileLabel">Ngày sinh</span>)}
                                    {isEditing ? (<input className="profileInput" id="profileBirthday" type="date" name="birthday" value={thongTin.birthday} onChange={handleChange} disabled={saving} />) : (<p>{thongTin.birthday || "Chưa cập nhật"}</p>)}
                                </div>
                            </div>

                            {(avatarError || saveError) && <p className="profileSaveError" role="alert">{avatarError || saveError}</p>}
                            {saveMessage && <p className="profileSaveMessage" role="status">{saveMessage}</p>}

                            <div className="profileActions">
                                {isEditing ? (
                                    <>
                                        <button type="button" className="profileCancelButton" onClick={handleCancel} disabled={saving}>
                                            Hủy
                                        </button>
                                        <button type="submit" className="profileEditButton" disabled={saving || !!avatarError}>
                                            {saving ? "Đang lưu..." : "Lưu"}
                                        </button>
                                    </>
                                ) : (
                                    <button type="button" className="profileEditButton" onClick={handleEdit}>
                                        Sửa
                                    </button>
                                )}
                            </div>
                        </form>
                    )}

                    <div className="profileField profileEmail profileDeliveryAddress">
                        <span className="profileLabel">Địa chỉ giao hàng mặc định</span>
                        <p role={addressError ? "alert" : undefined}>
                            {addressLoading ? "Đang tải địa chỉ..." : addressError || defaultAddress || "Chưa có địa chỉ giao hàng"}
                        </p>
                        <Link className="profileAddressLink" to="/profile/address">Chỉnh sửa trong sổ địa chỉ</Link>
                    </div>
                </section>
            </div>
        </main>
    )
}

export default Profile
