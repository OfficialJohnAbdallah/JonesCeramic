import { useState, useEffect } from "react";
import api from "../../api";
import "./SoftDeletedItems.css";
import { useConfirmation } from "../../components/ConfirmationProvider";

export default function SoftDeletedItems() {
  const { confirm, notify } = useConfirmation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState({});

  useEffect(() => {
    setLoading(true);
    api.get("/item/fetchSDI")
      .then((res) => setItems(res.data || []))
      .catch((err) => {
        setError("Failed to load soft-deleted items.");
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRestore = async (item) => {
    if (!(await confirm(`Restore "${item.name}" and make it active in the store again?`, "Restore item"))) return;
    setSaving((prev) => ({ ...prev, [item.id]: true }));
    try {
      await api.put(`/item/RSDI/${item.id}`);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      await notify(`"${item.name}" was restored successfully.`, "Restore complete");
    } catch (err) {
      notify("Failed to restore item.", "Restore failed");
      console.error(err);
    } finally {
      setSaving((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }
  };

  const handleHardDelete = async (item) => {
    if (!(await confirm(`Permanently delete item "${item.name}"? This cannot be undone.`, "Permanently delete item"))) return;
    setSaving((prev) => ({ ...prev, [item.id]: true }));
    try {
      await api.delete(`/item/HDSIBI/${item.id}`);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      notify("Failed to permanently delete item.", "Delete failed");
      console.error(err);
    } finally {
      setSaving((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }
  };

  const handleHardDeleteAll = async () => {
    if (!(await confirm("Permanently delete ALL soft-deleted items? This cannot be undone.", "Delete all items"))) return;
    setSaving({ all: true });
    try {
      await api.delete("/item/HDASI");
      setItems([]);
    } catch (err) {
      notify("Failed to delete all soft-deleted items.", "Delete failed");
      console.error(err);
    } finally {
      setSaving({});
    }
  };

  if (loading) return <div className="page__loader">Loading soft-deleted items...</div>;
  if (error) return <div className="page__error">{error}</div>;

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Soft-Deleted Items</h1>
          <p className="page__subtitle">
            Items marked as deleted (<code>deletedAt IS NOT NULL</code>).
          </p>
        </div>
        <button
          className="btn btn--danger btn--sm"
          disabled={saving.all || items.length === 0}
          onClick={handleHardDeleteAll}
        >
          {saving.all ? "Deleting all\u2026" : "Hard-Delete All Soft-Deleted"}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="page__empty">
          <p className="page__empty-text">No soft-deleted items.</p>
        </div>
      ) : (
        <div className="sdi__table-wrap">
          <table className="sdi__table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>State ID</th>
                <th>Category</th>
                <th>Bundle</th>
                <th className="sdi__table-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="sdi__table-id">#{item.id}</td>
                  <td className="sdi__table-name">{item.name}</td>
                  <td>
                    <span className="badge">{item.stateId}</span>
                  </td>
                  <td>{item.categoryId ?? "-"}</td>
                  <td>{item.bundleId ?? "-"}</td>
                  <td className="sdi__table-actions">
                    <button
                      className="btn btn--outline btn--sm"
                      onClick={() => handleRestore(item)}
                      disabled={saving[item.id]}
                    >
                      \u21aa\ufe0f Restore
                    </button>
                    <button
                      className="btn btn--danger btn--sm"
                      onClick={() => handleHardDelete(item)}
                      disabled={saving[item.id]}
                    >
                      \u274c Hard-Delete
                    </button>
                    {saving[item.id] && <span className="items__saving">\u2026</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="page__hint">
        <p>
          Restore: <code>PUT /item/RSDI/:itemId</code> \u2022 Hard-delete one:
          <code>DELETE /item/HDSIBI/:itemId</code> \u2022 Hard-delete all:
          <code>DELETE /item/HDASI</code>.
        </p>
      </div>
    </div>
  );
}
