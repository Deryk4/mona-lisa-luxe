import { useState } from "react";

export default function DashboardSidebar({ title, items, active, onSelect, theme, setTheme, onLogout }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState({});
  return <>
    <button className="dashboard-menu-toggle" onClick={() => setOpen(value => !value)} aria-expanded={open}>{open ? "Close menu" : "Open menu"}</button>
    {open && <button className="dashboard-sidebar-backdrop" aria-label="Close dashboard menu" onClick={() => setOpen(false)} />}
    <aside className={`dashboard-sidebar ${open ? "is-open" : ""}`}>
      <div className="dashboard-sidebar-brand"><img className="sidebar-brand-logo" src="/logo.svg" alt="" /><div><b>{title}</b><small>MONA LISA LUXE</small></div><button className="sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu">×</button></div>
      <nav className="dashboard-sidebar-nav">{items.map(item => <div key={item.id} className="sidebar-nav-group">
        <button title={item.label} aria-current={active === item.id ? "page" : undefined} aria-expanded={item.children ? Boolean(expanded[item.id]) : undefined} className={`sidebar-nav-item ${active === item.id || item.children?.some(child => child.id === active) ? "active" : ""}`} onClick={() => { if (item.children) setExpanded(value => ({ ...value, [item.id]: !value[item.id] })); else { onSelect(item.id); setOpen(false); } }}><span className="sidebar-nav-icon">{item.icon}</span><span>{item.label}</span>{item.children && <span className={`sidebar-chevron ${expanded[item.id] ? "expanded" : ""}`}>⌄</span>}</button>
        {item.children && expanded[item.id] && <div className="sidebar-submenu">{item.children.map(child => <button key={child.id} className={active === child.id ? "active" : ""} onClick={() => { onSelect(child.id); setOpen(false); }}>{child.label}</button>)}</div>}
      </div>)}</nav>
      <div className="dashboard-sidebar-bottom"><button className="sidebar-theme-switch" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}><span>{theme === "dark" ? "Light appearance" : "Dark appearance"}</span><span className={`theme-switch-track ${theme}`}><i /></span></button><button className="sidebar-logout" onClick={onLogout}>Sign out</button></div>
    </aside>
  </>;
}
