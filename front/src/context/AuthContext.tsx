import { createContext, useContext, useState, type ReactNode } from "react";

type AuthContextValue = {
  token: string | null;
  utilisateur: number | null;
  connecter: (token: string, utilisateur: number) => void;
  deconnecter: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
    const [utilisateur, setUtilisateur] = useState<number | null>(() => {
        const valeurStockee = localStorage.getItem("utilisateur");
        return valeurStockee === null ? null : Number(valeurStockee);
    });

    const connecter = (nouveauToken: string, nouvelUtilisateur: number) => {
        localStorage.setItem("token", nouveauToken);
        localStorage.setItem("utilisateur", String(nouvelUtilisateur));
        setToken(nouveauToken);
        setUtilisateur(nouvelUtilisateur);
    };

    const deconnecter = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("utilisateur");
        setToken(null);
        setUtilisateur(null);
    };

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
