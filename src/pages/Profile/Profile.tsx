import "./Profile.css"
import { useEffect, useState, type ChangeEvent } from "react"
import { Link } from "react-router"
import { getProfile, type ProfileData } from "../../data/account"

function Profile() {
    const [isEditing, setIsEditing] = useState(false)
    const [avatar, setAvatar] = useState("")
    const [profile, setProfile] = useState<ProfileData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [retryCount, setRetryCount] = useState(0)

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

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target
        setProfile((current) => current ? { ...current, [name]: value } : null)
    }

    function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
        const image = event.currentTarget.files?.[0]

        if (image) {
            setAvatar(URL.createObjectURL(image))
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
                    <button className="profileMenuLink profileLogout" type="button">
                        <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                        <span>Đăng xuất</span>
                    </button>
                </aside>

                <section className="profileContent">
                    <h1>Thông tin cá nhân</h1>

                    {loading ? (
                        <p role="status">Đang tải thông tin cá nhân...</p>
                    ) : error || !profile ? (
                        <div>
                            <p role="alert">{error || "Không tìm thấy thông tin cá nhân"}</p>
                            <button type="button" className="profileEditButton" onClick={() => setRetryCount(retryCount + 1)}>
                                Thử lại
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="profileAvatarRow">
                                <div className="profileAvatar">
                                    {avatar ? (<img src={avatar} alt="Ảnh đại diện" />) : (<i className="fa-solid fa-user" aria-hidden="true"></i>)}
                                </div>
                                {isEditing ? (
                                    <label className="profilePhotoButton">
                                        Chọn ảnh
                                        <input type="file" accept="image/*" onChange={handleAvatarChange} />
                                    </label>
                                ) : (<span>Ảnh đại diện</span>)}
                            </div>

                            <div className="profileFields">
                                <div className="profileField">
                                    <span>Họ và tên</span>
                                    {isEditing ? (<input className="profileInput" type="text" name="fullName" value={profile.fullName} onChange={handleChange} />) : (<p>{profile.fullName}</p>)}
                                </div>
                                <div className="profileField">
                                    <span>Số điện thoại</span>
                                    {isEditing ? (<input className="profileInput" type="tel" name="phone" value={profile.phone} onChange={handleChange} />) : (<p>{profile.phone || "Chưa cập nhật"}</p>)}
                                </div>
                                <div className="profileField profileEmail">
                                    <span>Email</span>
                                    {isEditing ? (<input className="profileInput" type="email" name="email" value={profile.email} onChange={handleChange} />) : (<p>{profile.email}</p>)}
                                </div>
                                <div className="profileField">
                                    <span>Giới tính</span>
                                    {isEditing || profile.gender ? (
                                        <div className="genderOptions">
                                            <label>
                                                <input type="radio" name="gender" value="nam" checked={profile.gender === "nam"} onChange={handleChange} disabled={!isEditing} />
                                                Nam
                                            </label>
                                            <label>
                                                <input type="radio" name="gender" value="nu" checked={profile.gender === "nu"} onChange={handleChange} disabled={!isEditing} />
                                                Nữ
                                            </label>
                                        </div>
                                    ) : (<p>Chưa cập nhật</p>)}
                                </div>
                                <div className="profileField">
                                    <span>Ngày sinh</span>
                                    {isEditing ? (<input className="profileInput" type="date" name="birthday" value={profile.birthday} onChange={handleChange} />) : (<p>{profile.birthday || "Chưa cập nhật"}</p>)}
                                </div>
                            </div>

                            <div className="profileActions">
                                <button type="button" className="profileEditButton" onClick={() => setIsEditing(!isEditing)}>
                                    {isEditing ? "Xong" : "Sửa"}
                                </button>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </main>
    )
}

export default Profile
