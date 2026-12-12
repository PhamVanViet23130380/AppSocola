import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { layCurrentUser } from "../api/authApi";

function AccountGuard() {
    const [currentUser, setCurrentUser] = useState(layCurrentUser);
    const location = useLocation();

    useEffect(() => {
        function capNhatTaiKhoan() {
            setCurrentUser(layCurrentUser());
        }

        window.addEventListener("auth-change", capNhatTaiKhoan);
        window.addEventListener("storage", capNhatTaiKhoan);
        return () => {
            window.removeEventListener("auth-change", capNhatTaiKhoan);
            window.removeEventListener("storage", capNhatTaiKhoan);
        };
    }, []);

    if (!currentUser) {
        return (
            <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash }}/>
        );
    }

    return <Outlet key={currentUser.id} />;
}
export default AccountGuard;
