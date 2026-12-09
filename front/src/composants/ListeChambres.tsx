import { useEffect, useRef, useState } from "react";
import FicheChambre from "../composants/FicheChambre.jsx";

type chambre = {
  id: number;
  numero: number;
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
    return <p className="mx-auto max-w-5xl rounded-lg border border-slate-200 bg-white px-5 py-6 text-center text-slate-600">Aucune chambre disponible.</p>;
  }

  return (
    <div className="mx-auto w-full max-w-5xl text-left">
      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <ul className="mx-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {chambres
            .map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setChambreSelectionnee(c)} className="mx-auto w-full max-w-md cursor-pointer rounded-lg border border-transparent p-3 text-center text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600">
                  <strong>Chambre {c.numero}</strong>
                  <br/>Capacite: {c.capacite} place(s)
                  <br/>Prix: {c.prixNuit} euros la nuit
                </button>
              </li>
            ))}
        </ul>
      </div>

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
          <div className="mb-2 flex justify-end">
            <button type="button" onClick={() => dialogueRef.current?.close()} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600">
              Fermer
            </button>
          </div>
          <FicheChambre chambre={chambreSelectionnee} onFermer={() => dialogueRef.current?.close()} />
        </dialog>
      )}
    </div>
  );
}


