import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API } from "../config";
import { useAuth } from "../context/AuthContext";
import type { ReservationAvecChambre, StatutReservation } from "../types";

const statuts: Record<StatutReservation, { libelle: string; couleurs: string }> = {
    en_attente: {
        libelle: "En attente",
        couleurs: "bg-amber-50 text-amber-800 ring-amber-600/20",
    },
    confirmee: {
        libelle: "Confirmée",
        couleurs: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
    },
    refusee: {
        libelle: "Refusée",
        couleurs: "bg-rose-50 text-rose-800 ring-rose-600/20",
    },
    annulee: {
        libelle: "Annulée",
        couleurs: "bg-slate-100 text-slate-700 ring-slate-500/20",
    },
};

const formaterDate = (date: string) =>
    new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(date));

export default function MesReservations() {
    const { token, deconnecter } = useAuth();
    const [reservations, setReservations] = useState<ReservationAvecChambre[]>([]);
    const [enChargement, setEnChargement] = useState(true);
    const [erreur, setErreur] = useState<string | null>(null);
    const [version, setVersion] = useState(0);
    const [idAnnulationEnCours, setIdAnnulationEnCours] = useState<number | null>(null);

    useEffect(() => {
        let annule = false;

        setEnChargement(true);

        fetch(`${API}/reservations/mine`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (reponse) => {
                if (!reponse.ok) {
                    const resultat = await reponse.json() as { erreur?: string };
                    if (reponse.status === 401) {
                        await deconnecter();
                        throw new Error("Votre session a expiré. Veuillez vous reconnecter.");
                    }
                    throw new Error(resultat.erreur || `Erreur serveur (${reponse.status})`);
                }
                return reponse.json() as Promise<ReservationAvecChambre[]>;
            })
            .then((donnees) => {
                if (!annule) setReservations(donnees);
            })
            .catch((cause: unknown) => {
                if (!annule) {
                    setErreur(cause instanceof Error ? cause.message : "Impossible de charger vos réservations.");
                }
            })
            .finally(() => {
                if (!annule) setEnChargement(false);
            });

        return () => {
            annule = true;
        };
    }, [token, version, deconnecter]);

    const annulerReservation = async (id: number) => {
        if (!token) {
            setErreur("Vous devez être connecté pour annuler une réservation.");
            return;
        }

        setIdAnnulationEnCours(id);
        setErreur(null);
        let recharger = false;

        try {
            const reponse = await fetch(`${API}/reservations/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });
            recharger = true;

            if (!reponse.ok) {
                const resultat = await reponse.json() as { erreur?: string };
                if (reponse.status === 401) {
                    await deconnecter();
                    setErreur("Votre session a expiré. Veuillez vous reconnecter.");
                    return;
                }
                setErreur(resultat.erreur || `Erreur serveur (${reponse.status})`);
            }
        } catch (cause) {
            setErreur(cause instanceof Error ? cause.message : "Impossible d'annuler la réservation.");
        } finally {
            setIdAnnulationEnCours(null);
            if (recharger) setVersion((actuelle) => actuelle + 1);
        }
    };

    return (
        <section className="space-y-4">
            <header className="rounded-2xl bg-gradient-to-r from-teal-900 via-teal-800 to-emerald-700 px-6 py-6 text-white shadow-lg sm:px-8">
                <h2 className="text-3xl font-bold sm:text-4xl">Mes réservations</h2>
                <p className="mt-2 max-w-2xl text-teal-50">
                    Retrouvez ici les détails et le statut de vos séjours.
                </p>
            </header>

            {enChargement && (
                <p className="rounded-xl bg-teal-50 px-5 py-4 font-medium text-teal-900" role="status">
                    Chargement de vos réservations...
                </p>
            )}

            {erreur && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 font-medium text-red-800" role="alert">
                    Erreur : {erreur}
                </p>
            )}

            {!enChargement && !erreur && reservations.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
                    <h3 className="text-xl font-semibold text-slate-900">Aucun séjour pour le moment</h3>
                    <br/>
                    <Link
                        to="/recherche"
                        className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-teal-800 px-5 py-2 font-semibold text-white transition hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2"
                    >
                        Découvrir les chambres
                    </Link>
                </div>
            )}

            {!enChargement && !erreur && reservations.length > 0 && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {reservations.map((reservation) => {
                        const statut = statuts[reservation.statut] ?? {
                            libelle: reservation.statut,
                            couleurs: "bg-slate-100 text-slate-700 ring-slate-500/20",
                        };

                        return (
                            <article
                                key={reservation.id}
                                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                            >
                                <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                                            {reservation.chambre.hotel.nom}
                                        </p>
                                        <h3 className="mt-1 flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900">
                                            Chambre {reservation.chambre.numero}
                                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statut.couleurs}`}>
                                                {statut.libelle}
                                            </span>
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-600">
                                            {reservation.chambre.hotel.ville} · {reservation.chambre.hotel.etoiles} étoiles
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 px-4 py-4 sm:px-5">
                                    <div className="rounded-lg bg-slate-50 p-3">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Arrivée</p>
                                        <p className="mt-1 text-sm font-semibold text-slate-900">{formaterDate(reservation.dateArrivee)}</p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 p-3">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Départ</p>
                                        <p className="mt-1 text-sm font-semibold text-slate-900">{formaterDate(reservation.dateDepart)}</p>
                                    </div>
                                    <div className="col-span-2 grid grid-cols-2 items-center gap-3">
                                        <p className="text-sm text-slate-800">
                                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                Voyageurs :
                                            </span>{" "}
                                            {reservation.nbPersonnes} personne{reservation.nbPersonnes > 1 ? "s" : ""}
                                        </p>
                                        <p className="text-sm text-slate-800">
                                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                Catégorie :
                                            </span>{" "}
                                            <span className="capitalize">{reservation.chambre.categorie}</span>
                                        </p>
                                    </div>
                                </div>

                                {reservation.demandeSpeciale && (
                                    <div className="border-t border-slate-100 bg-teal-50/60 px-4 py-3 sm:px-5">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                                            Demande spéciale
                                        </p>
                                        <p className="mt-1 text-sm text-slate-700">{reservation.demandeSpeciale}</p>
                                    </div>
                                )}

                                {["confirmee", "en_attente"].includes(reservation.statut) && (
                                    <div className="flex justify-end border-t border-slate-100 px-4 py-3 sm:px-5">
                                        <button
                                            type="button"
                                            onClick={() => void annulerReservation(reservation.id)}
                                            disabled={idAnnulationEnCours !== null}
                                            className="min-h-10 rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {idAnnulationEnCours === reservation.id ? "Annulation..." : "Annuler la réservation"}
                                        </button>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
