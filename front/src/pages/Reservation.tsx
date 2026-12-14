import { useParams } from "react-router-dom";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext.js";
import { API } from "../config";
import FicheHotel from "../composants/FicheHotel.js";
import { useNavigate } from "react-router-dom";
import type { Chambre, Hotel, ReponseErreur, Reservation } from "../types";

type FormulaireReservation = {
    dateDebut: string;
    dateFin: string;
    nbPersonnes: string;
    demandeSpeciale: string;
};

export default function Reservation() {
    const { id } = useParams();
    const [hotel, setHotel] = useState<Hotel | null>(null);
    const [chambre, setChambre] = useState<Chambre | null>(null);
    const [erreur, setErreur] = useState<string | null>(null);
    const [enregistrement, setEnregistrement] = useState(false);
    const [champs, setChamps] = useState<FormulaireReservation>({
        dateDebut: "",
        dateFin: "",
        nbPersonnes: "",
        demandeSpeciale: "",
    })
    const { token } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
            let annule = false;
            fetch(`${API}/chambres/${id}`, { method: "GET" })
                .then(r => {
                    if (!r.ok) throw new Error(`Erreur serveur (${r.status})`);
                    return r.json() as Promise<Chambre>;
                })
                .then((data: Chambre) => {
                    if (!annule) {
                        setChambre(data);
                        return fetch(`${API}/hotels/${data.hotelId}`);
                    }
                })
                .then(r => {
                    if (!r) return;
                    if (!r.ok) throw new Error(`Erreur serveur (${r.status})`);
                    return r.json() as Promise<Hotel>;
                })
                .then((data) => { if (!annule && data) setHotel(data) })
                .catch(erreur => { if (!annule) setErreur(erreur.message) });
            return () => { annule = true; };
    }, [id]);

    const modifierChamps = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setChamps((actuels) => ({ ...actuels, [name]: value }));
    };

    const reserver = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErreur(null);
        const reservation = { ...champs, nbPersonnes: Number(champs.nbPersonnes) };
        if (!reservation.dateDebut || !reservation.dateFin) {
            setErreur("Renseignez les dates d'arrivée et de départ.");
            return;
        }
        if (reservation.dateFin <= reservation.dateDebut) {
            setErreur("La date de départ doit être après la date d'arrivée.");
            return;
        }

        const personnes = reservation.nbPersonnes;
        if (!chambre || !Number.isInteger(personnes) || personnes < 1) {
            setErreur("Indiquez un nombre de personnes valide.");
            return;
        }
        if (personnes > chambre.capacite) {
            setErreur(`Cette chambre peut accueillir jusqu'à ${chambre.capacite} personne${chambre.capacite > 1 ? "s" : ""}.`);
            return;
        }

        const demandeSpeciale = champs.demandeSpeciale.trim();
        const donneesReservation = {
            chambreId: chambre.id,
            dateDebut: reservation.dateDebut,
            dateFin: reservation.dateFin,
            nbPersonnes: personnes,
            ...(demandeSpeciale ? { demandeSpeciale } : {}),
        };

        setEnregistrement(true);
        try {
            const r = await fetch(`${API}/reservations`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(donneesReservation),
            });
            const data = await r.json() as Reservation | ReponseErreur;
            if (!r.ok) {
                throw new Error(
                    "erreur" in data && typeof data.erreur === "string"
                        ? data.erreur
                        : `Erreur serveur (${r.status})`,
                );
            }
            navigate("/mes-reservations");
        } catch (erreur) {
            setErreur(erreur instanceof Error ? erreur.message : "Erreur lors de la réservation.");
        } finally {
            setEnregistrement(false);
        }
    };

    return (<>
        {hotel !== null ? <FicheHotel hotel={hotel}/> : null}
        {chambre !== null ? (
            <form onSubmit={reserver} className="mx-auto grid max-w-3xl grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6">
                <div className="sm:col-span-2">
                    <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">Chambre {chambre.numero}</p>
                    <p className="text-slate-600">{chambre.prixNuit} € par nuit - capacité : {chambre.capacite} personne{chambre.capacite > 1 ? "s" : ""}</p>
                </div>

                <label htmlFor="dateDebut" className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
                    Date d'arrivée :
                    <input id="dateDebut" name="dateDebut" type="date" min={new Date().toISOString().slice(0, 10)} value={champs.dateDebut} onChange={modifierChamps} required className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20" />
                </label>

                <label htmlFor="dateFin" className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700">
                    Date de départ :
                    <input id="dateFin" name="dateFin" type="date" min={champs.dateDebut || new Date().toISOString().slice(0, 10)} value={champs.dateFin} onChange={modifierChamps} required className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20" />
                </label>

                <label htmlFor="nbPersonnes" className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
                    Nombre de personnes :
                    <input id="nbPersonnes" name="nbPersonnes" type="number" min="1" max={chambre.capacite} step="1" value={champs.nbPersonnes} onChange={modifierChamps} required className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20" />
                </label>

                <label htmlFor="demandeSpeciale" className="flex flex-col gap-1.5 text-sm font-semibold text-slate-700 sm:col-span-2">
                    Demande spéciale :
                    <textarea id="demandeSpeciale" name="demandeSpeciale" rows={4} value={champs.demandeSpeciale} onChange={modifierChamps} placeholder="Lit bébé, arrivée tardive, régime particulier..." className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20" />
                </label>

                {erreur && <p className="sm:col-span-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-medium text-red-800">Erreur : {erreur}</p>}

                <button type="submit" disabled={enregistrement} className="min-h-11 cursor-pointer rounded-lg bg-teal-800 px-5 py-2 font-semibold text-white transition hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">
                    {enregistrement ? "Réservation en cours..." : "Confirmer la réservation"}
                </button>
            </form>
        ) : (
            erreur ? <p className="mx-auto max-w-3xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-medium text-red-800">Erreur : {erreur}</p> : <p className="text-center text-slate-600">Chargement de la chambre...</p>
        )}
    </>);
}