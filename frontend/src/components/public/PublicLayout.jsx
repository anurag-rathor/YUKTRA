import { useEffect, useState } from "react";
import { NavLink, Outlet, Link } from "react-router-dom";
import { Menu, X, ArrowRight } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import BrandLogo from "../common/BrandLogo";

const navItems = [
  ["Home", "/"],
  ["About", "/about"],
  ["Platform", "/overview"],
  ["Developers", "/developers"],
  ["Membership", "/membership"],
  ["Contact", "/contact"],
];

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();
  useEffect(() => { setOpen(false); }, []);
  return (
    <div className="public-site">
      <header className="public-navbar">
        <Link className="public-brand" to="/" aria-label="YUKTRA home">
          <BrandLogo className="brand-logo-public" />
          <span>YUKTRA</span>
        </Link>
        <nav className={`public-nav ${open ? "open" : ""}`} aria-label="Main navigation">
          {navItems.map(([label, to]) => (
            <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
          <div className="mobile-nav-actions">
            {isAuthenticated ? <Link className="primary-btn" to="/dashboard">Dashboard</Link> : <><Link className="secondary-btn" to="/login">Login</Link><Link className="primary-btn" to="/register">Get Started</Link></>}
          </div>
        </nav>
        <div className="public-nav-actions">
          {!isLoading && (isAuthenticated ? <Link className="primary-btn compact" to="/dashboard">Dashboard</Link> : <><Link className="login-link" to="/login">Login</Link><Link className="primary-btn compact" to="/register">Get Started <ArrowRight size={15} /></Link></>)}
        </div>
        <button className="public-menu-button" type="button" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X size={21} /> : <Menu size={21} />}</button>
      </header>
      {open && <button className="public-menu-overlay" type="button" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <main><Outlet /></main>
      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="public-footer">
      <div className="footer-brand">
        <Link className="public-brand" to="/"><BrandLogo className="brand-logo-footer" /><span>YUKTRA</span></Link>
        <p>A focused platform for developers to find collaborators and turn ideas into working projects.</p>
      </div>
      <div className="footer-links"><h3>Platform</h3><Link to="/overview">Overview</Link><Link to="/developers">Developers</Link><Link to="/membership">Membership</Link></div>
      <div className="footer-links"><h3>Company</h3><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/faq">FAQ</Link></div>
      <div className="footer-links"><h3>Access</h3><Link to="/register">Get Started</Link><Link to="/login">Login</Link></div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} YUKTRA</span><span>Privacy and Terms pages require approved content.</span></div>
    </footer>
  );
}
