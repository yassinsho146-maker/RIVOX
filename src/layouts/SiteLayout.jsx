import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { IconSlot } from "../components/common/Icon";

const navItems = [
  { to: "/", label: "Accueil", end: true },
  { to: "/services", label: "Services" },
  { to: "/#comment", label: "Comment ça marche", end: true },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return <header className="site-header">
    <div className="container site-nav">
      <Link to="/" aria-label="RIVOX, accueil" onClick={closeMenu}><img className="brand-mark" src={`${import.meta.env.BASE_URL}images/logo-rivox.svg`} alt="RIVOX" /></Link>
      <nav className="site-links" aria-label="Navigation principale">
        {navItems.map((item) => item.to === "/#comment"
          ? <a key={item.to} href={`${import.meta.env.BASE_URL}#comment`}>{item.label}</a>
          : <NavLink key={item.to} to={item.to} end={item.end}>{item.label}</NavLink>)}
      </nav>
      <div className="site-actions">
        <Link className="button button--quiet" to="/mes-reservations">Mes réservations</Link>
        <Link className="button button--primary" to="/services">Trouver un professionnel <IconSlot name="ArrowRight" size={16} className="icon--sm" /></Link>
        <details className="mobile-menu" open={menuOpen} onToggle={(event) => setMenuOpen(event.currentTarget.open)}>
          <summary aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menuOpen} onClick={(event) => { event.preventDefault(); setMenuOpen((open) => !open); }}>
            <IconSlot name={menuOpen ? "X" : "Menu"} />Menu
          </summary>
          <nav className="mobile-menu__links" aria-label="Navigation mobile">
            <NavLink to="/" end onClick={closeMenu}>Accueil</NavLink>
            <NavLink to="/services" onClick={closeMenu}>Services</NavLink>
            <Link to="/mes-reservations" onClick={closeMenu}>Mes réservations</Link>
          </nav>
        </details>
      </div>
    </div>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="container">
      <div className="footer-main">
        <div className="footer-brand-block"><Link to="/" aria-label="RIVOX, accueil"><img className="footer-brand" src={`${import.meta.env.BASE_URL}images/logo-rivox-footer.svg`} alt="RIVOX" /></Link><p className="footer-intro">Le bon professionnel, au bon prix. Comparez des offres et gardez le choix.</p></div>
        <div className="footer-column"><h3>Découvrir</h3><Link to="/services">Tous les services</Link><Link to="/services?service=Plomberie">Plomberie</Link></div>
        <div className="footer-column"><h3>Votre espace</h3><Link to="/mes-reservations">Mes réservations</Link><Link to="/services">Trouver un professionnel</Link></div>
        <div className="footer-column"><h3>RIVOX</h3><Link to="/">Accueil</Link><a href={`${import.meta.env.BASE_URL}#comment`}>Comment ça marche</a></div>
      </div>
      <div className="footer-bottom"><span>© 2026 RIVOX · Projet de démonstration</span><span>Les profils, avis, disponibilités et réservations sont fictifs.</span></div>
    </div>
  </footer>;
}

export function PageFrame({ children }) {
  const location = useLocation();
  return <><SiteHeader /><main key={`${location.pathname}${location.search}`}>{children}</main><SiteFooter /></>;
}
