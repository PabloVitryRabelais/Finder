import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { lirePayloadJeton } from "../auth";
import { API } from "../config";
import { useAuth } from "../context/AuthContext.js";
import type { ReponseConnexion } from "../types";

type IdentifiantsConnexion = {
    email: string;
    mdp: string;
};

export default function Connexion() {
    const navigate = useNavigate();
    const { connecter: authentifier } = useAuth();
    const [id, setId] = useState<IdentifiantsConnexion>({
        email: "",
        mdp: "",
    });
    const [erreur, setErreur] = useState<string | null>(null);

    const modifierId = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setId((actuels) => ({ ...actuels, [name]: value }));
    };

    const connecter = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErreur(null);

        try {
            const reponse = await fetch(`${API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(id),
            });
            const donnees = await reponse.json() as ReponseConnexion;

            if (reponse.status === 401) {
                setErreur("Identifiants incorrects");
            }

            if (!reponse.ok) {
                throw new Error(typeof donnees.erreur === "string" ? donnees.erreur : `Erreur serveur (${reponse.status})`);
            }

            if (typeof donnees.token !== "string") {
                throw new Error("La réponse du serveur ne contient pas de jeton");
            }

            const payload = lirePayloadJeton(donnees.token);
            if (!payload) throw new Error("Token invalide");

            authentifier(donnees.token, payload.userId);
            navigate("/mes-reservations", { replace: true });
        } catch (erreur) {
            setErreur(erreur instanceof Error ? erreur.message : "Connexion impossible");
        }
    }

    return (<>
        <form onSubmit={connecter} className="mx-auto mb-8 flex w-full max-w-md flex-col items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            {erreur && <p className="mx-auto mb-6 max-w-5xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center font-medium text-red-800">Erreur : {erreur}</p>}
            <label htmlFor="email" className="flex w-full flex-col gap-1.5 text-sm font-semibold text-slate-700">
                Adresse mail :
                <input id="email" name="email" type="email" placeholder="email@exemple.fr" value={id.email} onChange={modifierId} required className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20" />
            </label>

            <label htmlFor="mdp" className="flex w-full flex-col gap-1.5 text-sm font-semibold text-slate-700">
                Mot de passe :
                <input id="mdp" name="mdp" type="password" placeholder="mdp" value={id.mdp} onChange={modifierId} required className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20" />
            </label>

            <button type="submit" className="min-h-11 cursor-pointer rounded-lg bg-teal-800 px-5 py-2 font-semibold text-white transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 sm:col-span-2 lg:col-span-3">Connexion</button>
        </form>
        <button className="mx-auto block text-center cursor-pointer text-blue-600 underline hover:text-blue-800" onClick={() => navigate("/inscription")}>
            S'inscrire
        </button>
    </>
    );
}