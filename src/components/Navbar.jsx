import { useState } from "react";

export default function Navbar({ theme, setTheme, onNavigate, currentUser, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const go = (destination) => { onNavigate(destination); setMenuOpen(false); };
  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Main navigation">
        <button className="brand" onClick={() => go("home")}><img className="brand-mark-image" src="/logo.svg" alt="" /><span>Mona Lisa <b>Luxe</b><small>THE CAMPUS MARKETPLACE</small></span></button>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Toggle navigation">{menuOpen ? "Close" : "Menu"}</button>
        <div className={`nav-content ${menuOpen ? "open" : ""}`}>
          <div className="nav-links">
            <button onClick={() => go("home")}>Discover</button>
            { ["Hair", "Nails", "Crochet", "Wear", "Mirrors"].map((category) => <button key={category} onClick={() => { go("home"); window.dispatchEvent(new CustomEvent("ml-category", { detail: category })); }}>{category}</button>) }
          </div>
          <div className="nav-actions">
            <button className="theme-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "Light theme" : "Dark theme"}</button>
            {currentUser?.role === "admin" && <button className="nav-dashboard" onClick={() => go("admin")}>Admin</button>}
            {currentUser?.role === "seller" && <button className="nav-dashboard" onClick={() => go("seller")}>My shop</button>}
            {currentUser?.role === "customer" && <button className="nav-dashboard" onClick={() => go("customer")}>My bookings</button>}
            {currentUser ? <><span className="user-greeting">{currentUser.name}</span><button className="nav-login" onClick={onLogout}>Sign out</button></> : <><button className="nav-login" onClick={() => go("login")}>Log in</button><button className="nav-signup" onClick={() => go("signup")}>Create account</button></>}
          </div>
        </div>
      </nav>
    </header>
  );
}
