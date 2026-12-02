import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import "./Dashboard.css";
import { useConfirmation } from "../../components/ConfirmationProvider";

const STATS = [
  { label: "Total Items", key: "totalItems", icon: "IT", color: "#2c1033" },
  { label: "Active Items", key: "activeItems", icon: "AC", color: "#54745d" },
  { label: "Soft-Deleted", key: "softDeleted", icon: "SD", color: "#b98268" },
  { label: "Categories", key: "categories", icon: "CA", color: "#806184" },
  { label: "Bundles", key: "bundles", icon: "BU", color: "#9a6b86" },
];

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const formatBackupDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

export default function Dashboard() {
  const { confirm, notify, withProgress } = useConfirmation();
  const [stats, setStats] = useState({
    totalItems: 0,
    activeItems: 0,
    softDeleted: 0,
    categories: 0,
    bundles: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [backups, setBackups] = useState([]);
  const [backupsLoading, setBackupsLoading] = useState(true);
  const [backupError, setBackupError] = useState("");
  const [backupName, setBackupName] = useState("");
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [activeBackupAction, setActiveBackupAction] = useState("");

  const loadBackups = useCallback(async () => {
    setBackupsLoading(true);
    setBackupError("");
    try {
      const response = await api.get("/backup");
      const list = Array.isArray(response.data?.backups)
        ? response.data.backups
        : [];
      setBackups(
        [...list].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      );
    } catch (err) {
      setBackupError(getErrorMessage(err, "Failed to load backups."));
    } finally {
      setBackupsLoading(false);
    }
  }, []);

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
        if (!cancelled) {
          setError("Failed to load dashboard data.");
          console.error(err);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    loadBackups();
  }, [loadBackups]);

  const handleCreateBackup = async (event) => {
    event.preventDefault();
    const name = backupName.trim();
    if (!name) {
      setBackupError("Enter a name for this backup.");
      return;
    }

    setCreatingBackup(true);
    setBackupError("");
    try {
      await api.post("/backup", { name });
      setBackupName("");
      await loadBackups();
    } catch (err) {
      setBackupError(getErrorMessage(err, "Failed to create backup."));
    } finally {
      setCreatingBackup(false);
    }
  };

  const handleRestoreBackup = async (backup) => {
    const confirmed = await confirm(
      `Restore "${backup.name}"? This replaces the current database and server files. A safety backup will be created first.`,
      "Restore backup"
    );
    if (!confirmed) return;

    setActiveBackupAction(`restore:${backup.id}`);
    setBackupError("");
    try {
      await withProgress(
        `Restoring "${backup.name}". The database and server files are being replaced. Do not close or refresh this page.`,
        "Restoring backup",
        () => api.post(`/backup/restore/${encodeURIComponent(backup.id)}`)
      );
      await notify(`"${backup.name}" was restored successfully.`, "Restore complete");
      await loadBackups();
    } catch (err) {
      setBackupError(getErrorMessage(err, "Failed to restore this backup."));
    } finally {
      setActiveBackupAction("");
    }
  };

  const handleDeleteBackup = async (backup) => {
    const confirmed = await confirm(
      `Permanently delete "${backup.name}"? This action cannot be undone.`,
      "Delete backup"
    );
    if (!confirmed) return;

    setActiveBackupAction(`delete:${backup.id}`);
    setBackupError("");
    try {
      await api.delete(`/backup/${encodeURIComponent(backup.id)}`);
      setBackups((current) => current.filter((item) => item.id !== backup.id));
    } catch (err) {
      setBackupError(getErrorMessage(err, "Failed to delete this backup."));
    } finally {
      setActiveBackupAction("");
    }
  };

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
        <div>
          <h1 className="dashboard__title">Dashboard</h1>
          <p className="dashboard__subtitle">
            Overview of your Jones Ceramic store data (admin APIs).
          </p>
        </div>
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
              View →
            </Link>
          </div>
        ))}
      </div>

      <div className="dashboard__quick">
        <h2 className="dashboard__section-title">Quick Actions</h2>
        <div className="dashboard__actions">
          <Link to="/items/create" className="btn btn--primary">
            Add New Item
          </Link>
          <Link to="/items/soft-deleted" className="btn btn--outline">
            Soft-Deleted Items
          </Link>
        </div>
      </div>

      <section className="backup-manager" aria-labelledby="backup-manager-title">
        <div className="backup-manager__heading">
          <div>
            <p className="backup-manager__eyebrow">SYSTEM MAINTENANCE</p>
            <h2 id="backup-manager-title">Backup Management</h2>
            <p className="backup-manager__description">
              Create and manage snapshots of your store database and server files.
            </p>
          </div>
          <span className="backup-manager__count">
            {backups.length} {backups.length === 1 ? "backup" : "backups"}
          </span>
        </div>

        <form className="backup-create" onSubmit={handleCreateBackup}>
          <label htmlFor="backup-name">New backup name</label>
          <div className="backup-create__controls">
            <input
              id="backup-name"
              type="text"
              value={backupName}
              onChange={(event) => setBackupName(event.target.value)}
              placeholder="e.g. Before updating the website"
              maxLength={100}
              required
              disabled={creatingBackup || Boolean(activeBackupAction)}
            />
            <button
              className="btn btn--primary"
              type="submit"
              disabled={creatingBackup || Boolean(activeBackupAction)}
            >
              {creatingBackup ? "Creating backup..." : "Create Backup"}
            </button>
          </div>
          <p className="backup-create__hint">
            Choose a recognizable name (up to 100 characters).
          </p>
        </form>

        {backupError && (
          <div className="backup-manager__message backup-manager__message--error" role="alert">
            {backupError}
          </div>
        )}

        <div className="backup-list-heading">
          <div>
            <h3>Available Backups</h3>
            <p>Newest backups are displayed first.</p>
          </div>
          <button
            type="button"
            className="backup-refresh"
            onClick={loadBackups}
            disabled={backupsLoading || creatingBackup || Boolean(activeBackupAction)}
          >
            {backupsLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {backupsLoading ? (
          <div className="backup-empty">Loading backups...</div>
        ) : backups.length === 0 ? (
          <div className="backup-empty">
            <strong>No backups found</strong>
            <span>Create your first backup using the form above.</span>
          </div>
        ) : (
          <div className="backup-list">
            {backups.map((backup) => {
              const restoring = activeBackupAction === `restore:${backup.id}`;
              const deleting = activeBackupAction === `delete:${backup.id}`;
              const busy = Boolean(activeBackupAction) || creatingBackup;

              return (
                <article className="backup-row" key={backup.id}>
                  <div className="backup-row__details">
                    <span className="backup-row__file-mark">DB</span>
                    <div className="backup-row__text">
                      <h4>{backup.name}</h4>
                      <time dateTime={backup.createdAt}>
                        Created {formatBackupDate(backup.createdAt)}
                      </time>
                    </div>
                  </div>
                  <div className="backup-row__actions">
                    <button
                      type="button"
                      className="backup-action backup-action--restore"
                      onClick={() => handleRestoreBackup(backup)}
                      disabled={busy}
                    >
                      {restoring ? "Restoring..." : "Restore"}
                    </button>
                    <button
                      type="button"
                      className="backup-action backup-action--delete"
                      onClick={() => handleDeleteBackup(backup)}
                      disabled={busy}
                    >
                      {deleting ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
