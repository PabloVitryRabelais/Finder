import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.js";
import Connexion from "./pages/Connexion.js";
import Inscription from "./pages/Inscription.jsx";
import MesReservations from "./pages/MesReservations.js";
import PageIntrouvable from "./pages/PageIntrouvable.js";
import Recherche from "./pages/Recherche.jsx";
import Reservation from "./pages/Reservation.jsx";
import RouteProtegee from "./composants/RouteProtegee.js";
import "./style.css";

const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      { path: "/recherche", element: <Recherche /> },
      { path: "/connexion", element: <Connexion /> },
      { path: "/inscription", element: <Inscription /> },
      { path: "/mes-reservations", element: <RouteProtegee><MesReservations /></RouteProtegee> },
      { path: "/reserver/:id", element: <RouteProtegee><Reservation /></RouteProtegee> },
      { path: "*", element: <PageIntrouvable /> },
    ],
  },
]);

const racine = document.getElementById("root")

if (!racine) throw new Error("#root absent de index.html");

createRoot(racine).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
);

