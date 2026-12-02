import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.js";

export default function App() {
  const location = useLocation();
  const { token, deconnecter } = useAuth();

  return ( 
    <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 lg:py-12">
      <header className="mx-auto mb-6 max-w-5xl">
        <h1 className="mb-4 text-center text-3xl font-bold sm:text-4xl">Finder</h1>
        <nav className="flex flex-wrap justify-center gap-2">
          <NavLink className={({ isActive }) => `rounded-lg px-3 py-2 justify-center font-medium transition ${isActive ? "bg-teal-800 text-white" : "text-teal-800 hover:bg-teal-50"}`} to="/recherche">Recherche</NavLink>
          {token ? (
            <button
              type="button"
              onClick={deconnecter}
              className="rounded-lg cursor-pointer px-3 py-2 font-medium text-teal-800 transition hover:bg-teal-50"
            >
              Déconnexion
            </button>
          ) : (
            <>
              <NavLink className={({ isActive }) => `rounded-lg px-3 justify-center py-2 font-medium transition ${isActive ? "bg-teal-800 text-white" : "text-teal-800 hover:bg-teal-50"}`} to="/connexion" state={location.state}>Connexion</NavLink>
              <NavLink className={({ isActive }) => `rounded-lg px-3 justify-center py-2 font-medium transition ${isActive ? "bg-teal-800 text-white" : "text-teal-800 hover:bg-teal-50"}`} to="/inscription" state={location.state}>Inscription</NavLink>
            </>
          )}
          <NavLink className={({ isActive }) => `rounded-lg px-3 py-2 justify-center font-medium transition ${isActive ? "bg-teal-800 text-white" : "text-teal-800 hover:bg-teal-50"}`} to="/mes-reservations">Mes réservations</NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl">
        <Outlet />
      </main>
    </div>
  );
}
