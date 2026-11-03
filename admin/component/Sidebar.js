import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const MENU = [
  { to: "/dashboard", label: "Dashboard", icon: "📊" },
  { to: "/items", label: "Items", icon: "🏺" },
  { to: "/items/create", label: "Add Item", icon: "➕" },
  { to: "/items/soft-deleted", label: "Soft-Deleted Items", icon: "🗑️" },
  { to: "/categories", label: "Categories", icon: "🗂️" },
  { to: "/bundles", label: "Bundles", icon: "📦" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__brand-mark">JC</div>
        <span className="sidebar__brand-name">Jones Ceramic <span className="sidebar__brand-role">Admin</span></span>
      </div>
      <nav className="sidebar__nav">
        {MENU.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `sidebar__nav-link ${isActive ? "sidebar__nav-link--active" : ""}`
            }
          >
            <span className="sidebar__nav-icon">{item.icon}</span>
            <span className="sidebar__nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__footer">
        <p className="sidebar__footer-text">Admin Portal</p>
      </div>
    </aside>
  );
}
