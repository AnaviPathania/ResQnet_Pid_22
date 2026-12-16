// Nested routes layout for everything under /admin/*
import { NavLink, Outlet } from "react-router-dom";
import "./Admin.css";

function AdminLayout() {
  return (
    <div className="admin-shell">
      <div className="admin-shell__header">
        <h1>Admin Command Center</h1>
        <p>Sample-data overview of donors, resources, and shortages for this prototype.</p>
      </div>

      <nav className="sub-navbar-links" style={{ margin: "1rem 0", flexWrap: "wrap" }}>
        <NavLink to="/admin" end>Overview</NavLink>
        <NavLink to="/admin/map">Resource Map</NavLink>
        <NavLink to="/admin/alerts">Shortages & Alerts</NavLink>
        <NavLink to="/admin/analytics">Analytics</NavLink>
      </nav>

      <Outlet />
    </div>
  );
}

export default AdminLayout;
