import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

export default function MesReservations() {
    const { token } = useAuth();
    const location = useLocation();

    if (!token) {
        return <Navigate to="/connexion" state={{ from: location }} replace />;
    }

    return <h1>Mes reservations</h1>;
}