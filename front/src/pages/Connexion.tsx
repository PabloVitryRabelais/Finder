import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API } from "../config.js";
import { useAuth } from "../context/AuthContext.js";

export default function Connexion() {
    const { connecter: enregistrerToken } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [id, setId] = useState({
        email: "",
        mdp: "",
    });
    const [erreur, setErreur] = useState<string | null>(null);

    const modifierId = (e: { target: { name: any; value: any; }; }) => {
        const { name, value } = e.target;
        setId((actuels) => ({ ...actuels, [name]: value }));
    };

    const connecter = async (e: { preventDefault: () => void; }) => {
        e.preventDefault();
        setErreur(null);

        const query = new URLSearchParams();
        Object.entries(id).forEach(([nom, valeur]) => {
            if (valeur !== "") query.set(nom, String(valeur));
        });

        try {
            const reponse = await fetch(`${API}/auth/login?${query.toString()}`, {
                method: "POST",
            });
            const donnees = await reponse.json();

            if (!reponse.ok) {
                throw new Error(donnees.erreur || `Erreur serveur (${reponse.status})`);
            }

            if (typeof donnees.token !== "string") {
                throw new Error("La réponse du serveur ne contient pas de jeton");
            }
            enregistrerToken(donnees.token);
            const from = location.state?.from;
            const destination = typeof from?.pathname === "string"
                && from.pathname.startsWith("/")
                && !from.pathname.startsWith("//")
                ? `${from.pathname}${from.search || ""}${from.hash || ""}`
                : "/mes-reservations";
            navigate(destination, { replace: true });
        } catch (erreur) {
            setErreur(erreur instanceof Error ? erreur.message : "Connexion impossible");
        }
    }

    return (<>
        <form onSubmit={connecter} className="mx-auto mb-8 flex w-full max-w-md flex-col items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <label htmlFor="email" className="flex w-full flex-col gap-1.5 text-sm font-semibold text-slate-700">
                Adresse mail :
                <input id="email" name="email" type="email" placeholder="email@exemple.fr" value={id.email} onChange={modifierId} required className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20" />
            </label>

            <label htmlFor="mdp" className="flex w-full flex-col gap-1.5 text-sm font-semibold text-slate-700">
                Mot de passe :
                <input id="mdp" name="mdp" type="password" placeholder="mdp" value={id.mdp} onChange={modifierId} required className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20" />
            </label>

            <button type="submit" className="min-h-11 cursor-pointer rounded-lg bg-teal-800 px-5 py-2 font-semibold text-white transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 sm:col-span-2 lg:col-span-3">Connexion</button>
            <button >S'incrire</button>
        </form>
        {erreur && <p className="mx-auto mb-6 max-w-5xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-left font-medium text-red-800">Erreur : {erreur}</p>}
    </>
    );
}