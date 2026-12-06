import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="dashboard-layout">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main className="dashboard-main">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
