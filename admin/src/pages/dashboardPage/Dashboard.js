import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import "./Dashboard.css";

const STATS = [
  { label: "Total Items", key: "totalItems", icon: "\ud83d\udc38", color: "#3b82f6" },
  { label: "Active Items", key: "activeItems", icon: "\u2705", color: "#10b981" },
  { label: "Soft-Deleted", key: "softDeleted", icon: "\ud83d\uddd1\ufe0f", color: "#f59e0b" },
  { label: "Categories", key: "categories", icon: "\ud83d\udcc2", color: "#8b5cf6" },
  { label: "Bundles", key: "bundles", icon: "\ud83d\udcc6", color: "#ec4899" },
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
          api.get("/item/"),
          api.get("/item/fetchSDI"),
          api.get("/category/"),
          api.get("/bundle/"),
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

  const toLink = (key) => {
    if (key === "categories") return "/categories";
    if (key === "bundles") return "/bundles";
    return "/items";
  };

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
              <span
                className="dashboard__card-icon"
                style={{ color: stat.color }}
              >
                {stat.icon}
              </span>
              <div className="dashboard__card-info">
                <p className="dashboard__card-value">{stats[stat.key]}</p>
                <p className="dashboard__card-label">{stat.label}</p>
              </div>
            </div>
            <Link to={toLink(stat.key)} className="dashboard__card-link">
              View \u2192
            </Link>
          </div>
        ))}
      </div>

      <div className="dashboard__quick">
        <h2 className="dashboard__section-title">Quick Actions</h2>
        <div className="dashboard__actions">
          <Link to="/items/create" className="btn btn--primary">
            \u2795 Add New Item
          </Link>
          <Link to="/items/soft-deleted" className="btn btn--outline">
            \ud83d\uddd1\ufe0f Soft-Deleted Items
          </Link>
        </div>
      </div>
    </div>
  );
}
