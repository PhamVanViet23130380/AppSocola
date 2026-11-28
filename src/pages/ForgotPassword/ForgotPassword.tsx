import { useState } from "react";
import { Link } from "react-router";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [step, setStep] = useState<"email" | "otp">("email");

    if (step === "otp") {
        return (
            <div className="login-form">
                <h1 className="login-title">Nhập mã OTP</h1>
                <p>Email khôi phục: <strong>{email}</strong></p>

                <div className="login-input">
                    <label htmlFor="recovery-otp">Mã OTP</label>
                    <input id="recovery-otp" name="otp" type="text" inputMode="numeric" maxLength={6} placeholder="Nhập mã 6 chữ số"/>
                </div>

                <button type="button" className="login-submit" onClick={() => setStep("email")}>
                    Đổi email
                </button>

                <p className="auth-switch">
                    <Link to="/login">Quay lại đăng nhập</Link>
                </p>
            </div>
        );
    }

    return (
        <form className="login-form" onSubmit={(event) => {event.preventDefault();setStep("otp");}}>
            <h1 className="login-title">Quên mật khẩu</h1>
            <p>Nhập email bạn đã dùng để đăng ký tài khoản.</p>

            <div className="login-input">
                <label htmlFor="forgot-password-email">Email</label>
                <input id="forgot-password-email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Ví dụ: user@gmail.com" required/>
            </div>

            <button className="login-submit" type="submit">
                Gửi mã
            </button>

            <p className="auth-switch">
                <Link to="/login">Quay lại đăng nhập</Link>
            </p>
        </form>
    );
}

export default ForgotPassword;