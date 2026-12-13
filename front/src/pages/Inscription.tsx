import { ChangeEvent, FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API } from "../config.js";
import { useAuth } from "../context/AuthContext.js";

type DonneesInscription = {
    email: string;
    prenom: string;
    nom: string;
    telephone: string;
    mdp: string;
};

const formulaireVide: DonneesInscription = {
    email: "",
    prenom: "",
    nom: "",
    telephone: "",
    mdp: "",
};

export default function Inscription() {
    const navigate = useNavigate();
    const { connecter: authentifier } = useAuth();
    const [donnees, setDonnees] = useState(formulaireVide);
    const [erreur, setErreur] = useState<string | null>(null);
    const [enCours, setEnCours] = useState(false);

    const modifierChamp = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setDonnees((actuelles) => ({ ...actuelles, [name]: value }));
    };

    const inscrire = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErreur(null);
        setEnCours(true);

        try {
            const reponse = await fetch(`${API}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(donnees),
            });
            const resultat = await reponse.json();

            if (!reponse.ok) {
                throw new Error(
                    typeof resultat.erreur === "string"
                        ? resultat.erreur
                        : resultat.erreur
                            ? JSON.stringify(resultat.erreur)
                            : `Erreur serveur (${reponse.status})`,
                );
            }

            const reponseConnexion = await fetch(
                `${API}/auth/login`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: donnees.email,
                        mdp: donnees.mdp,
                    }),
                },
            );
            const resultatConnexion = await reponseConnexion.json();
            if (!reponseConnexion.ok || typeof resultatConnexion.token !== "string") {
                throw new Error(
                    "Le compte a été créé, mais la connexion automatique a échoué. Connectez-vous depuis la page Connexion.",
                );
            }

            const [, segment] = resultatConnexion.token.split(".");
            if (!segment) throw new Error("Token invalide");

            const payload = JSON.parse(
                atob(segment.replace(/-/g, "+").replace(/_/g, "/"))
            ) as { userId?: unknown };

            if (typeof payload.userId !== "number") {
                throw new Error("Le token ne contient pas de userId valide");
            }

            authentifier(resultatConnexion.token, payload.userId);
            navigate("/mes-reservations", { replace: true });
        } catch (erreur) {
            setErreur(erreur instanceof Error ? erreur.message : "Inscription impossible");
        } finally {
            setEnCours(false);
        }
    };

    return (
        <section className="mx-auto max-w-md">
            <h2 className="mb-5 text-center text-2xl font-bold">Créer un compte</h2>
            <form
                onSubmit={inscrire}
                className="mb-6 flex w-full flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
            >
                <label htmlFor="prenom" className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
                    Prénom :
                    <input
                        id="prenom"
                        name="prenom"
                        type="text"
                        autoComplete="given-name"
                        value={donnees.prenom}
                        onChange={modifierChamp}
                        minLength={2}
                        required
                        className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                    />
                </label>

                <label htmlFor="nom" className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
                    Nom :
                    <input
                        id="nom"
                        name="nom"
                        type="text"
                        autoComplete="family-name"
                        value={donnees.nom}
                        onChange={modifierChamp}
                        minLength={2}
                        required
                        className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                    />
                </label>

                <label htmlFor="email" className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
                    Adresse mail :
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="email@exemple.fr"
                        value={donnees.email}
                        onChange={modifierChamp}
                        required
                        className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                    />
                </label>

                <label htmlFor="telephone" className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
                    Téléphone :
                    <input
                        id="telephone"
                        name="telephone"
                        type="tel"
                        autoComplete="tel"
                        minLength={10}
                        maxLength={15}
                        value={donnees.telephone}
                        onChange={modifierChamp}
                        required
                        className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                    />
                </label>

                <label htmlFor="mdp" className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
                    Mot de passe (8 caractères minimum) :
                    <input
                        id="mdp"
                        name="mdp"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        value={donnees.mdp}
                        onChange={modifierChamp}
                        required
                        className="min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 text-base font-normal text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                    />
                </label>

                <button
                    type="submit"
                    disabled={enCours}
                    className="min-h-11 cursor-pointer rounded-lg bg-teal-800 px-5 py-2 font-semibold text-white transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                >
                    {enCours ? "Inscription en cours..." : "Créer mon compte"}
                </button>
            </form>

            {erreur && (
                <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-medium text-red-800">
                    Erreur : {erreur}
                </p>
            )}
        </section>
    );
}
