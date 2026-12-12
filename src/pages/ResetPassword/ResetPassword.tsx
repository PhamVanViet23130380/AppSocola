import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { getSupabase, useSupabase } from "../../api/supabase";
import { isPasswordRecovery, logout } from "../../api/authApi";

function ResetPassword() {
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();
    const valid = useSupabase && isPasswordRecovery();

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!valid || saving) return;
        const fields = new FormData(event.currentTarget);
        const password = String(fields.get("password") || "");
        if (password.length < 8 || password !== fields.get("confirmPassword")) {
            setError("Mật khẩu phải có ít nhất 8 ký tự và khớp nhau."); return;
        }
        setSaving(true);
        setError("");
        try {
            const { error } = await getSupabase().auth.updateUser({ password });
            if (error) throw new Error(error.message);
            sessionStorage.removeItem("chocoluxe-recovery");
            await logout();
            navigate("/login", { replace: true });
        } catch (err) { setError(err instanceof Error ? err.message : "Không thể đặt lại mật khẩu."); }
        finally { setSaving(false); }
    }

    return (
        <form className="login-form" onSubmit={handleSubmit}>
            <h1 className="login-title">Đặt lại mật khẩu</h1>
            {!valid ? <p role="alert">Liên kết không hợp lệ hoặc đã hết hạn. <Link to="/forgot-password">Yêu cầu liên kết mới</Link></p> : <>
                <div className="login-input">
                    <label htmlFor="reset-password">Mật khẩu mới</label>
                    <input id="reset-password" name="password" type="password" autoComplete="new-password" minLength={8} required />
                </div>
                <div className="login-input">
                    <label htmlFor="reset-confirm-password">Xác nhận mật khẩu mới</label>
                    <input id="reset-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required />
                </div>
                {error && <p className="auth-error" role="alert">{error}</p>}
                <button type="submit" className="login-submit" disabled={saving}>{saving ? "Đang lưu..." : "Đặt lại mật khẩu"}</button>
            </>}
            <p className="auth-switch"><Link to="/login">Quay lại đăng nhập</Link></p>
        </form>
    );
}

export default ResetPassword;
