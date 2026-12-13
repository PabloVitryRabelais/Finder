import { useNavigate } from "react-router-dom";

type Chambre = {
  id: number;
  numero: number;
  capacite: number;
  prixNuit: number;
  disponible: boolean;
  description: string;
};

export default function FicheChambre({ chambre, onFermer }: { chambre: Chambre; onFermer: () => void }) {
  const navigate = useNavigate();
  return (
    <article className="w-full self-start rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <header className="mb-5 flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-teal-700">
            Détail de la chambre
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Chambre {chambre.numero}
          </h2>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
            chambre.disponible
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
              : "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
          }`}
        > 
          {chambre.disponible ? "Disponible" : "Indisponible"}
        </span>
      </header>

      <div className="grid grid-cols-1 gap-3">
        <div className="rounded-lg bg-slate-50 p-4">
          <dt className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
            Capacité
          </dt>
          <div className="text-lg font-semibold text-slate-900">
            {chambre.capacite} personne{chambre.capacite === 1 ? "" : "s"}
          </div>
        </div>
        <div className="rounded-lg bg-teal-50 p-4">
          <dt className="mb-1 text-xs font-medium uppercase tracking-wide text-teal-700">
            Prix par nuit
          </dt>
          <div className="text-lg font-bold text-teal-900">
            {chambre.prixNuit} €
          </div>
        </div>
      </div>

      <p className="mb-1 text-lg text-center leading-6 text-slate-600">
        {chambre.description ? chambre.description : "Aucune description disponible."}
      </p>

      <button className="mt-5 w-full cursor-pointer rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600" onClick={() => navigate(`/reserver/${chambre.id}`)}>
        Réserver cette chambre
      </button>
      <div className="mb-2 flex justify-center">
        <button type="button" onClick={onFermer} className="rounded-lg cursor-pointer underline text-center bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600">
          Fermer
        </button>
      </div>
    </article>
  );
}
