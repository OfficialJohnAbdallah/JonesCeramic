import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "./api";

const ProtectedRoute = () => {
    const [authenticated, setAuthenticated] = useState(null);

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

    if (authenticated === null) {
        return <div>Checking authentication...</div>;
    }

    if (!authenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;