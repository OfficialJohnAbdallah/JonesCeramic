import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../src/api";
import "./Dashboard.css";

const STATS = [
  { label: "Total Items", key: "totalItems", icon: "🏺", color: "#3b82f6" },
  {
    label: "Active Items",
    key: "activeItems",
    icon: "✅",
    color: "#10b981",
  },
  { label: "Soft-Deleted", key: "softDeleted", icon: "🗑️", color: "#f59e0b" },
  { label: "Categories", key: "categories", icon: "🗂️", color: "#8b5cf6" },
  { label: "Bundles", key: "bundles", icon: "📦", color: "#ec4899" },
];

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalItems: 0,
    activeItems: 0,
    softDeleted: 0,
    categories: 0,
    bundles: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [itemsRes, sdiRes, catRes, bunRes] = await Promise.all([
          getAllItems(),
          getSoftDeletedItems(),
          getCategories(),
          getBundles(),
        ]);
        if (cancelled) return;
        const items = itemsRes.data || [];
        const softDeleted = sdiRes.data || [];
        setStats({
          totalItems: items.length,
          activeItems: items.length,
          softDeleted: softDeleted.length,
          categories: catRes.data?.length ?? 0,
          bundles: bunRes.data?.length ?? 0,
        });
      } catch (err) {
        if (cancelled) return;
        setError("Failed to load dashboard data.");
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div className="dashboard__loader">Loading...</div>;
  if (error) return <div className="dashboard__error">{error}</div>;

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <h1 className="dashboard__title">Dashboard</h1>
        <p className="dashboard__subtitle">
          Overview of your Jones Ceramic store data (admin APIs).
        </p>
      </div>

      <div className="dashboard__grid">
        {STATS.map((stat) => (
          <div key={stat.key} className="dashboard__card">
            <div className="dashboard__card-body">
              <span className="dashboard__card-icon" style={{ color: stat.color }}>
                {stat.icon}
              </span>
              <div className="dashboard__card-info">
                <p className="dashboard__card-value">{stats[stat.key]}</p>
                <p className="dashboard__card-label">{stat.label}</p>
              </div>
            </div>
            <Link to={stat.key === "categories" ? "/categories" : stat.key === "bundles" ? "/bundles" : "/items"} className="dashboard__card-link">
              View →
            </Link>
          </div>
        ))}
      </div>

      <div className="dashboard__quick">
        <h2 className="dashboard__section-title">Quick Actions</h2>
        <div className="dashboard__actions">
          <a href="/items/create" className="btn btn--primary">
            ➕ Add New Item
          </a>
          <a href="/gallery" className="btn btn--outline">
            🖼️ Manage Gallery
          </a>
          <a href="/items/soft-deleted" className="btn btn--outline">
            🗑️ Soft-Deleted Items
          </a>
        </div>
      </div>
    </div>
  );
}
