import { Outlet, useMatch } from "react-router";
import "../pages/Login/Login.css";
import "./AuthLayout.css";

function AuthLayout() {
    const isRegister = Boolean(useMatch("/register"));

    return (
        <div className={`login-page auth-layout${isRegister ? " auth-layout--register" : ""}`}>
            <div className="login-img auth-visual" aria-hidden="true">
                <img
                    className="auth-image-login"
                    src="/images/login-chocolate.png"
                    alt=""
                />
                <img
                    className="auth-image-register"
                    src="/images/register-chocolate.png"
                    alt=""
                />
            </div>

            <div className="auth-form-panel" key={isRegister ? "register" : "login"}>
                <Outlet />
            </div>
        </div>
    );
}

export default AuthLayout;