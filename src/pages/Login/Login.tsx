import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { login, luuPhienLogin } from "../../api/authApi";
import "./Login.css";

function layDuongDanQuayLai(from: unknown) {
    if (typeof from !== "string" || !from.startsWith("/")) {
        return "/";
    }
    try {
        const url = new URL(from, window.location.origin);
        if (url.origin === window.location.origin && !url.pathname.startsWith("//")) {
            return url.pathname + url.search + url.hash;
        }
    } catch {
        return "/";
    }
    return "/";
}

function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [matKhau, setMatKhau] = useState("");
    const [ghiNhoLogin, setGhiNhoLogin] = useState(true);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    async function xulyLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isLoading) return;

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError("Vui lòng nhập email hợp lệ");
            return;
        }

        if (!matKhau) {
            setError("Vui lòng nhập mật khẩu");
            return;
        }
        setError("");
        setIsLoading(true);

        try {
            const result = await login(email, matKhau, ghiNhoLogin);
            if (!result.success) {
                setError(result.message);
                return;
            }

            luuPhienLogin(result.user, ghiNhoLogin);
            navigate(layDuongDanQuayLai(location.state?.from), { replace: true });
        } catch {
            setError("Không thể lưu phiên đăng nhập. Vui lòng thử lại");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <form className="login-form" onSubmit={xulyLogin} noValidate>
            <h1 className="login-title">Đăng nhập</h1>

            <div className="login-input">
                <label htmlFor="login-email">Email</label>
                <input id="login-email" className="email" name="email" type="email" autoComplete="username" placeholder="Ví dụ: user@gmail.com" value={email} onChange={(event) => setEmail(event.target.value)} required/>
            </div>

            <div className="login-input">
                <label htmlFor="login-password">Mật khẩu</label>
                <div className="login-password">
                    <input id="login-password" className="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Nhập mật khẩu..." value={matKhau} onChange={(event) => setMatKhau(event.target.value)} required/>

                    <button type="button" className="login-password-toggle"
                            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                            onClick={() => setShowPassword((current) => !current)}>
                        <i className={showPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}/>
                    </button>
                </div>
            </div>

            <label className="login-remember">
                <input type="checkbox" name="rememberMe" checked={ghiNhoLogin} onChange={(event) => setGhiNhoLogin(event.target.checked)}/>
                Ghi nhớ đăng nhập
            </label>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="login-submit" type="submit" disabled={isLoading}>
                {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>

            <p className="auth-switch">
                Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
            </p>

            <p className="auth-switch">
                <Link to="/forgot-password">Quên mật khẩu?</Link>
            </p>
        </form>
    );
}

export default Login;