import { useEffect, useState } from "react";
import { API } from "../config.js";

export default function Connexion() {
    const [id, setId] = useState({
        email: "",
        motDePasse: "",
    });
    const [connexion, setConnexion] = useState({})
    const [erreur, setErreur] = useState<string | null>(null);

    const modifierId = (e: { target: { name: any; value: any; }; }) => {
        const { name, value } = e.target;
        setId((actuels) => ({ ...actuels, [name]: value }));
    };

    const connecter = (e: { preventDefault: () => void; }) => {
        e.preventDefault
        setConnexion({ ...id })
    }
    
    useEffect(() => {
        let annule = false;
        const query = new URLSearchParams();
        Object.entries(id).forEach(([nom, valeur]) => {
            if (valeur !== "") query.set(nom, String(valeur));
        });
        const suffixe = query.toString();
        fetch('${API}/connexion${suffixe ? `?${suffixe}` : ""}`', { method: "GET" })
            .then(r => {
                if (!r.ok) throw new Error(`Erreur serveur (${r.status})`);
                return r.json();
            })
            .catch(erreur => { if (!annule) setErreur(erreur.message) })
        return () => { annule = true; };      
    }, [connexion])

    return (<>
        Connexion
            {erreur && <p className="mx-auto mb-6 max-w-5xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-left font-medium text-red-800">Erreur : {erreur}</p>}
        </>
    );
}