import { useEffect, useRef, useState } from "react";
import FicheChambre from "../composants/FicheChambre.jsx";

type chambre = {
  id: number;
  numero: number;
  categorie: string;
  capacite: number;
  prixNuit: number;
  disponible: boolean;
  description: string;
}

export default function ListeChambres({ chambres }: { chambres: chambre[] }) {
  const [chambreSelectionnee, setChambreSelectionnee] = useState<chambre | null>(null);
  const dialogueRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (chambreSelectionnee) dialogueRef.current?.showModal();
  }, [chambreSelectionnee]);

  if (chambres.length === 0) {
    return (
      <p className="mx-auto max-w-5xl rounded-xl border border-slate-200 bg-white px-5 py-8 text-center text-slate-600 shadow-sm">
        Aucune chambre disponible.
      </p>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {chambres.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => setChambreSelectionnee(c)}
              aria-label={`Voir les détails de la chambre ${c.numero}`}
              className="group flex h-full w-full cursor-pointer flex-col rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <div className="flex w-full items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
                    Chambre
                  </p>
                  <h2 className="mt-1 text-2xl font-bold text-slate-900">
                    {c.numero}
                  </h2>
                  <p className="mt-1 capitalize text-slate-600">{c.categorie}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    c.disponible
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                      : "bg-slate-100 text-slate-600 ring-1 ring-slate-500/20"
                  }`}
                >
                  {c.disponible ? "Disponible" : "Indisponible"}
                </span>
              </div>

              <div className="mt-5 grid w-full grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Capacité
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {c.capacite} personne{c.capacite === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="rounded-xl bg-teal-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                    Prix par nuit
                  </p>
                  <p className="mt-1 text-lg font-bold text-teal-900">
                    {c.prixNuit} €
                  </p>
                </div>
              </div>

              <span className="mt-5 text-sm font-semibold text-teal-800 group-hover:text-teal-950">
                Voir les détails
              </span>
            </button>
          </li>
        ))}
      </ul>

      {chambreSelectionnee && (
        <dialog
          ref={dialogueRef}
          aria-label={`Détails de la chambre ${chambreSelectionnee.numero}`}
          onClose={() => setChambreSelectionnee(null)}
          onClick={(e) => {
            if (e.target === dialogueRef.current) dialogueRef.current.close();
          }}
          className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto border-0 bg-transparent p-0 backdrop:bg-slate-950/50"
        >
          <FicheChambre chambre={chambreSelectionnee} onFermer={() => dialogueRef.current?.close()} />
        </dialog>
      )}
    </div>
  );
}


