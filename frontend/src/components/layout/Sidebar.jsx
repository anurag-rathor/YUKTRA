import { LayoutDashboard, Users, FolderKanban, PlusSquare, Inbox, UserRound, LogOut, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import BrandLogo from "../common/BrandLogo";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/developers", label: "Discover Developers", icon: Users },
  { to: "/app/projects", label: "Explore Projects", icon: FolderKanban },
  { to: "/app/projects/create", label: "Create Project", icon: PlusSquare },
  { to: "/app/applications", label: "My Applications", icon: Inbox },
  { to: "/app/profile", label: "My Profile", icon: UserRound },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const initials = (user?.name || "Dev").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <>
      {open && <button className="sidebar-overlay" aria-label="Close menu" onClick={onClose} />}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand">
          <BrandLogo className="brand-logo-sidebar" />
          <span>YUKTRA</span>
          <button className="sidebar-close" type="button" onClick={onClose} aria-label="Close menu"><X size={19} /></button>
        </div>
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="sidebar-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={19} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            {user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : <div className="avatar">{initials}</div>}
            <div><strong>{user?.name || "Developer"}</strong><span>{user?.availability?.replaceAll("_", " ").toLowerCase() || "Developer"}</span></div>
          </div>
          <button className="logout-btn" type="button" onClick={logout}><LogOut size={18} /> <span>Logout</span></button>
        </div>
      </aside>
    </>
  );
}
