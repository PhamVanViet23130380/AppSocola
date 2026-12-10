import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { getSupabase, useSupabase } from "../../api/supabase";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setMessage("");
        if (!useSupabase) { setError("Hãy chạy npm run preview để kiểm thử gửi email thật."); return; }
        setLoading(true);
        try {
            const { error } = await getSupabase().auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/reset-password` });
            if (error) throw new Error(error.message);
            setMessage("Nếu email đã đăng ký, hãy kiểm tra hộp thư để đặt lại mật khẩu.");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Không thể gửi email.");
        } finally { setLoading(false); }
    }

    return (
        <form className="login-form" onSubmit={handleSubmit}>
            <h1 className="login-title">Quên mật khẩu</h1>
            <p>Nhập email bạn đã dùng để đăng ký tài khoản.</p>
            <div className="login-input">
                <label htmlFor="forgot-password-email">Email</label>
                <input id="forgot-password-email" type="email" value={email} onChange={event => setEmail(event.target.value)} required />
            </div>
            {error && <p className="auth-error" role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
            <button type="submit" className="login-submit" disabled={loading}>{loading ? "Đang gửi..." : "Gửi liên kết khôi phục"}</button>
            <p className="auth-switch"><Link to="/login">Quay lại đăng nhập</Link></p>
        </form>
    );
}

export default ForgotPassword;
