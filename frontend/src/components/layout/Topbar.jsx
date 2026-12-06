import { Menu, Bell, ChevronRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const titles = {
  "/dashboard": "Dashboard",
  "/app/developers": "Discover Developers",
  "/app/projects": "Explore Projects",
  "/app/projects/create": "Create Project",
  "/app/applications": "My Applications",
  "/app/profile": "My Profile",
};

export default function Topbar({ onMenu }) {
  const location = useLocation();
  const { user } = useAuth();
  const title = titles[location.pathname] || "YUKTRA";
  const initials = (user?.name || "D").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <header className="topbar">
      <div className="topbar-title">
        <button className="mobile-menu" type="button" onClick={onMenu} aria-label="Open navigation"><Menu size={20} /></button>
        <span className="breadcrumb">WORKSPACE <ChevronRight size={12} /> {title}</span>
        <h2>{title}</h2>
      </div>
      <div className="topbar-actions">
        <button className="icon-btn" type="button" aria-label="Notifications"><Bell size={18} /></button>
        <Link to="/app/profile" className="topbar-user" aria-label="Open profile">
          {user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : <div className="avatar small">{initials}</div>}
          <span>{user?.name || "Developer"}</span>
        </Link>
      </div>
    </header>
  );
}
