import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Navigate, useLocation } from "react-router-dom";

export default function RouteProtegee({ children }: { children: ReactNode }) {
    const location = useLocation();
    const { token } = useAuth();

    if (!token) {
        return <Navigate to="/connexion" state={{ from: location }} replace />;
    }

    return children;
}
