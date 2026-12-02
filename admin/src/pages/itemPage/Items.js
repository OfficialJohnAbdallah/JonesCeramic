import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api";
import "./Items.css";
import { useConfirmation } from "../../components/ConfirmationProvider";

 function Items() {
  const { confirm, notify } = useConfirmation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState({});
  const navigate = useNavigate();

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/item/');
      setItems(res.data || []);
    } catch (err) {
      setError("Failed to load items.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleChangeState = async (item, newStateId) => {
    setSaving((prev) => ({ ...prev, [item.id]: true }));
    try {
      await api.put(`/changeItem/${item.id}/state/${newStateId}`);
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, stateId: newStateId } : i
        )
      );
    } catch (err) {
      notify("Failed to change item state.", "Update failed");
      console.error(err);
    } finally {
      setSaving((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }
  };

  const handleSoftDelete = async (item) => {
    if (!(await confirm(`Move "${item.name}" to soft-deleted items?`, "Delete item"))) return;
    setSaving((prev) => ({ ...prev, [item.id]: true }));
    try {
      await api.put(`/item/SDI/${item.id}`);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      notify("Failed to soft-delete item.", "Delete failed");
      console.error(err);
    } finally {
      setSaving((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    }
  };

  if (loading) return <div className="page__loader">Loading items...</div>;
  if (error) return <div className="page__error">{error}</div>;

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Items</h1>
          <p className="page__subtitle">
            Manage all store items using the admin item APIs.
          </p>
        </div>
        <Link to="/items/create" className="btn btn--primary">
          Add Item
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="page__empty">
          <p className="page__empty-text">No items found.</p>
        </div>
      ) : (
        <div className="items__table-wrap">
          <table className="items__table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Category</th>
                <th>Bundle</th>
                <th>State ID</th>
                <th>Logo</th>
                <th className="items__table-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="items__table-id">#{item.id}</td>
                  <td className="items__table-name">{item.name}</td>
                  <td>{item.categoryId ?? "-"}</td>
                  <td>{item.bundleId ?? "-"}</td>
                  <td>
                    <span className="badge">{item.stateId}</span>
                  </td>
                  <td>
                    {item.logo_url ? (
                      <img src={item.logo_url} alt="" className="items__logo" />
                    ) : (
                      <span className="items__logo items__logo--none">—</span>
                    )}
                  </td>
                  <td className="items__table-actions">
                    <select
                      className="items__state-select"
                      defaultValue={item.stateId}
                      disabled={saving[item.id]}
                      onChange={(e) =>
                        handleChangeState(item, Number(e.target.value))
                      }
                    >
                      <option value={1}>State 1</option>
                      <option value={2}>State 2</option>
                      <option value={3}>State 3</option>
                      <option value={4}>State 4</option>
                      <option value={5}>State 5</option>
                    </select>
                    {saving[item.id] ? (
                      <span className="items__saving">…</span>
                    ) : (
                      <>
                        <button
                          className="btn btn--outline btn--sm"
                          onClick={() => handleSoftDelete(item)}
                        >
                          Soft-Delete
                        </button>
                      </>
                    )}
                    <button
                      className="btn btn--outline btn--sm"
                      onClick={() => navigate(`/items/edit/${item.id}`)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="page__hint">
        <p>
          State changes use <code>PUT /item/changeItem/:itemId/state/:stateId</code>.
          Soft-delete uses <code>PUT /item/SDI/:itemId</code>.
        </p>
      </div>
    </div>
  );
}
export default Items;
