import { createContext, useContext, useState, type ReactNode } from "react";

type AuthContextValue = {
    token: string | null;
    connecter: (token: string) => void;
    deconnecter: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));

    const connecter = (nouveauToken: string) => {
        localStorage.setItem("token", nouveauToken);
        setToken(nouveauToken);
    };

    const deconnecter = () => {
        localStorage.removeItem("token");
        setToken(null);
    };

    return (
        <AuthContext.Provider value={{ token, connecter, deconnecter }}>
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
