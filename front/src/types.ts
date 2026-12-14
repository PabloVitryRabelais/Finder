export interface Hotel {
    id: number;
    nom: string;
    etoiles: number;
    adresse: string;
    codePostal: string;
    ville: string;
    telephone: string;
    email: string;
    gerant: string;
    description: string;
}

export interface Chambre {
    id: number;
    hotelId: number;
    numero: string;
    categorie: string;
    capacite: number;
    prixNuit: number;
    description: string;
    disponible: boolean;
}

export type StatutReservation = "en_attente" | "confirmee" | "refusee" | "annulee";

export interface Reservation {
    id: number;
    voyageurId: number;
    chambreId: number;
    dateArrivee: string;
    dateDepart: string;
    nbPersonnes: number;
    statut: StatutReservation;
    demandeSpeciale: string | null;
}

export type ReservationAvecChambre = Reservation & {
    chambre: Chambre & { hotel: Hotel };
};

export interface Utilisateur {
    id: number;
    role: string;
    email: string;
    nom: string;
    prenom: string;
    telephone: string | null;
    note: string | null;
    hotelId: number | null;
}

export type UtilisateurInscrit = Pick<Utilisateur, "id" | "email" | "prenom">;

export interface ReponseConnexion {
    token?: string;
    erreur?: unknown;
}

export interface ReponseErreur {
    erreur?: unknown;
}

export interface PayloadJeton {
    userId: number;
    role: string;
    hotelId: number | null;
    exp: number;
}
