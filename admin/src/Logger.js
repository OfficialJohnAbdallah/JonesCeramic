import { useEffect, useState } from "react";
import { Navigate, Outlet, useNavigate, useLocation } from "react-router-dom";
import api from "./api";

const Logger = () => {
    const [authenticated, setAuthenticated] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        let active = true;

        const checkAuth = async () => {
            try {
                await api.get("/admin/me");

                if (active) setAuthenticated(true);

            } catch (err) {
                if (active) setAuthenticated(false);
            }
        };

        checkAuth();

        return () => {
            active = false;
        };
    }, []);

    /*
     * Back-button guard:
     * When the user already has a valid token, the browser's previous-page
     * arrow must never bring them back to the login page. If a popstate
     * navigation lands on "/" while authenticated, we immediately replace
     * the current entry with "/items" so the login page stays out of the
     * history stack.
     */
    useEffect(() => {
        if (authenticated !== true) return;

        const handlePopState = () => {
            if (location.pathname === "/") {
                navigate("/items", { replace: true });
            }
        };

        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, [authenticated, location.pathname, navigate]);

    if (authenticated === null) {
        return <div>Checking authentication...</div>;
    }

    if (authenticated) {
        return <Navigate to="/items" replace />;
    }

    return <Outlet />;
};

export default Logger;