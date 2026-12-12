import { useState, type FormEvent } from "react";
import "../Login/Login.css";
import { Link, useNavigate } from "react-router";
import { register } from "../../api/authApi";

function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");

    const [formError, setFormError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting) return;

        const fields = new FormData(event.currentTarget);
        const fullName = String(fields.get("fullName") ?? "").trim();
        const email = String(fields.get("email") ?? "");
        const password = String(fields.get("password") ?? "");

        setError("");
        setFormError("");

        if (!fullName) {
            setFormError("Vui lòng nhập họ và tên.");
            return;
        }

        if (password !== fields.get("confirmPassword")) {
            setError("Mật khẩu xác nhận chưa trùng khớp.");
            return;
        }

        setIsSubmitting(true);
        try {
            const result = await register(fullName, email, password);
            if (!result.success) {
                setFormError(result.message);
                return;
            }

            navigate("/login", { replace: true });
        } finally {
            setIsSubmitting(false);
        }
    }


    return (
        <form className="login-form" onSubmit={handleSubmit}>
                <h1 className="login-title">Đăng ký</h1>

                <div className="login-input">
                    <label htmlFor="register-name">Họ và tên</label>
                    <input id="register-name" name="fullName" autoComplete="name" required />
                </div>

                <div className="login-input">
                    <label htmlFor="register-email">Email</label>
                    <input id="register-email" name="email" type="email" required/>
                </div>

                <div className="login-input">
                    <label htmlFor="register-password">Mật khẩu</label>
                    <div className="login-password">
                        <input id="register-password" name="password" type={showPassword ? "text" : "password"} onChange={() => setError("")} required/>
                        <button type="button" className="login-password-toggle" aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setShowPassword((current) => !current)}>
                            <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`} />
                        </button>
                    </div>
                </div>

                <div className="login-input">
                    <label htmlFor="register-confirm-password">Xác nhận mật khẩu</label>
                    <div className="login-password">
                        <input id="register-confirm-password" name="confirmPassword" type={showConfirmPassword ? "text" : "password"}
                            aria-invalid={Boolean(error)} aria-describedby={error ? "register-password-error" : undefined} onChange={() => setError("")} required/>
                        <button type="button" className="login-password-toggle"
                            aria-label={showConfirmPassword ? "Ẩn mật khẩu xác nhận" : "Hiện mật khẩu xác nhận"}
                            onClick={() => setShowConfirmPassword((current) => !current)}>

                            <i className={`fa-solid ${showConfirmPassword ? "fa-eye-slash" : "fa-eye"}`}/>

                        </button>

                    </div>
                    {error && <p id="register-password-error" className="auth-error" role="alert">{error}</p>}
                </div>

                {formError && <p className="auth-error" role="alert">{formError}</p>}
                <button className="login-submit" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Đang đăng ký..." : "Đăng ký"}
                </button>

                <p className="auth-switch">
                    Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
                </p>
            </form>

    );
}

export default Register;