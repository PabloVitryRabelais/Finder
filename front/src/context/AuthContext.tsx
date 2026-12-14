import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { jetonExpire, lirePayloadJeton } from "../auth";
import { API } from "../config";

type Session = {
  token: string | null;
  utilisateur: number | null;
};

type AuthContextValue = {
  token: string | null;
  utilisateur: number | null;
  connecter: (token: string, utilisateur: number) => void;
  deconnecter: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function lireSessionInitiale(): Session {
    const token = localStorage.getItem("token");
    const payload = token ? lirePayloadJeton(token) : null;

    if (!token || !payload || payload.exp * 1000 <= Date.now()) {
        localStorage.removeItem("token");
        localStorage.removeItem("utilisateur");
        return { token: null, utilisateur: null };
    }

    return { token, utilisateur: payload.userId };
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session>(lireSessionInitiale);
    const { token, utilisateur } = session;

    const effacerSession = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("utilisateur");
        setSession({ token: null, utilisateur: null });
    }, []);

    const connecter = useCallback((nouveauToken: string, nouvelUtilisateur: number) => {
        const payload = lirePayloadJeton(nouveauToken);
        if (!payload || payload.exp * 1000 <= Date.now() || payload.userId !== nouvelUtilisateur) {
            throw new Error("Le jeton reçu est invalide ou expiré.");
        }

        localStorage.setItem("token", nouveauToken);
        localStorage.setItem("utilisateur", String(nouvelUtilisateur));
        setSession({ token: nouveauToken, utilisateur: nouvelUtilisateur });
    }, []);

    useEffect(() => {
        if (!token) return;

        const payload = lirePayloadJeton(token);
        const delaiAvantExpiration = Math.max(0, payload ? payload.exp * 1000 - Date.now() : 0);
        const minuterie = window.setTimeout(effacerSession, delaiAvantExpiration);
        return () => window.clearTimeout(minuterie);
    }, [token, effacerSession]);

    const deconnecter = useCallback(async () => {
        const tokenActuel = token;
        effacerSession();

        if (!tokenActuel || jetonExpire(tokenActuel)) return;

        const reponse = await fetch(`${API}/auth/logout`, {
            method: "POST",
            headers: { Authorization: `Bearer ${tokenActuel}` },
        });

        if (reponse.status === 401) return;
        if (!reponse.ok) {
            throw new Error(`Erreur serveur (${reponse.status})`);
        } 
    }, [token, effacerSession]);

    return (
        <AuthContext.Provider value={{ token, utilisateur, connecter, deconnecter }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const contexte = useContext(AuthContext);
    if (!contexte) {
        throw new Error("useAuth doit être utilisé dans un AuthProvider");
    }
    return contexte;
}
