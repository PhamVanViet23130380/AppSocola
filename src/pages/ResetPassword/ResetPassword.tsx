import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";

function ResetPassword() {
    const [error, setError] = useState("");
    const { state } = useLocation();
    const navigate = useNavigate();

    if (!state?.email) {
        return <Navigate to="/forgot-password" replace />;
    }

    return (
        <form className="login-form" onChange={() => setError("")} onSubmit={(event) => {
                event.preventDefault();

                const fields = new FormData(event.currentTarget);
                if (fields.get("password") !== fields.get("confirmPassword")) {
                    setError("Mật khẩu xác nhận chưa trùng khớp.");
                    return;
                }

                navigate("/login", { replace: true });
            }}
        >
            <h1 className="login-title">Đặt lại mật khẩu</h1>

            <div className="login-input">
                <label htmlFor="reset-password">Mật khẩu mới</label>
                <input id="reset-password" name="password" type="password" autoComplete="new-password" required/>
            </div>

            <div className="login-input">
                <label htmlFor="reset-confirm-password">Xác nhận mật khẩu mới</label>
                <input id="reset-confirm-password" name="confirmPassword" type="password" autoComplete="new-password"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? "reset-password-error" : undefined}
                    required/>

                {error && (
                    <p id="reset-password-error" className="auth-error" role="alert">
                        {error}
                    </p>
                )}
            </div>

            <button type="submit" className="login-submit">
                Đặt lại mật khẩu
            </button>

            <p className="auth-switch">
                <Link to="/login">Quay lại đăng nhập</Link>
            </p>
        </form>
    );
}

export default ResetPassword;