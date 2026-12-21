import { Component, lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes, Link } from "react-router-dom";
import { ReservationsProvider } from "./context/ReservationsContext";
import { PageFrame } from "./layouts/SiteLayout";

const Home = lazy(() => import("./pages/Home"));
const Services = lazy(() => import("./pages/Services"));
const ProfessionalDetails = lazy(() => import("./pages/ProfessionalDetails"));
const Booking = lazy(() => import("./pages/Booking"));
const Reservations = lazy(() => import("./pages/Reservations"));

class PageErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <section className="container page-intro" role="alert"><h1>La page ne s’est pas chargée.</h1><p>Vérifiez la connexion ou réessayez.</p><button className="button button--primary" type="button" onClick={() => window.location.reload()}>Réessayer</button></section>;
    return this.props.children;
  }
}

function NotFound() {
  return <section className="container page-intro"><span className="eyebrow"><span className="eyebrow-dot" /> RIVOX</span><h1>Cette page n’existe pas.</h1><p>Revenez à l’accueil ou parcourez les services.</p><Link className="button button--primary" to="/">Retour à l’accueil</Link></section>;
}

export default function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}><ReservationsProvider><PageFrame><PageErrorBoundary><Suspense fallback={<div className="container page-intro" role="status" aria-live="polite">Chargement de la page RIVOX…</div>}><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/services" element={<Services />} />
    <Route path="/professionnels/:id" element={<ProfessionalDetails />} />
    <Route path="/reservation/:id" element={<Booking />} />
    <Route path="/mes-reservations" element={<Reservations />} />
    <Route path="*" element={<NotFound />} />
  </Routes></Suspense></PageErrorBoundary></PageFrame></ReservationsProvider></BrowserRouter>;
}
