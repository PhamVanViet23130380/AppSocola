import { Link } from "react-router"
import "./Profile.css"
import "./ChangePassword.css"
import { changePassword } from "../../api/accountApi"
import {FormEvent, useState} from "react";
import { logout } from "../../api/authApi";

function ChangePassword() {

    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [saving, setSaving] = useState(false)

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (saving) return

        const form = event.currentTarget
        const fields = new FormData(form)
        const currentPassword = String(fields.get("currentPassword") ?? "")
        const newPassword = String(fields.get("newPassword") ?? "")
        const confirmPassword = String(fields.get("confirmPassword") ?? "")

        setError("")
        setSuccess("")

        if (newPassword !== confirmPassword) {
            setError("Mật khẩu xác nhận chưa trùng khớp.")
            return
        }

        if (currentPassword === newPassword) {
            setError("Mật khẩu mới phải khác mật khẩu hiện tại.")
            return
        }

        setSaving(true)

        try {
            await changePassword(currentPassword, newPassword)
            form.reset()
            setSuccess("Đổi mật khẩu thành công.")
        } catch (err) {
            const message = err instanceof Error && !(err instanceof TypeError)
                ? err.message
                : "Không thể kết nối API. Vui lòng thử lại."
            setError(message)
        } finally {
            setSaving(false)
        }
    }

    return (
        <main className="profilePage">
            <div className="profileLayout">
                <aside className="profileMenu">
                    <h2>Tài khoản</h2>
                    <Link to="/profile" className="profileMenuLink">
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
                    <Link to="/profile/password" className="profileMenuLink profileMenuActive">
                        <i className="fa-solid fa-lock" aria-hidden="true"></i>
                        <span>Đổi mật khẩu</span>
                    </Link>
                    <button className="profileMenuLink profileLogout" type="button" onClick={logout}>
                        <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                        <span>Đăng xuất</span>
                    </button>
                </aside>

                <section className="profileContent changePasswordContent">
                    <h1>Đổi mật khẩu</h1>

                    <form onSubmit={handleSubmit}>
                        <div className="passwordFields">
                            <label className="passwordField">
                                Mật khẩu hiện tại
                                <input type="password" name="currentPassword" autoComplete="current-password" placeholder="Nhập mật khẩu cũ" required
                                />
                            </label>

                            <label className="passwordField">
                                Mật khẩu mới
                                <input type="password" name="newPassword" autoComplete="new-password" placeholder="Nhập mật khẩu mới" required/>
                            </label>

                            <label className="passwordField">
                                Nhập lại mật khẩu mới
                                <input type="password" name="confirmPassword" autoComplete="new-password" placeholder="Nhập lại mật khẩu mới" required/>
                            </label>
                        </div>

                        {error && <p role="alert">{error}</p>}
                        {success && <p role="status">{success}</p>}

                        <div className="passwordActions">
                            <button className="passwordSaveButton" type="submit" disabled={saving}>
                                {saving ? "Đang lưu..." : "Lưu mật khẩu"}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </main>
    )
}

export default ChangePassword
