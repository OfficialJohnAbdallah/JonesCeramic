import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import "./Categories.css";
import { useConfirmation } from "../../components/ConfirmationProvider";

export default function Categories() {
  const { confirm, notify } = useConfirmation();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleDeleteCategory = async (catId) => {
    if (!(await confirm("Are you sure you want to delete this category?", "Delete category"))) return;
    try {
      await api.delete(`category/${catId}`);
      setCategories((prev) => prev.filter((cat) => cat.id !== catId));
    } catch (err) {
      notify("Failed to delete category.", "Delete failed");
      console.error(err);
    }
  };

  useEffect(() => {
    api.get("/category/")
      .then((res) => setCategories(res.data || []))
      .catch((err) => {
        setError("Failed to load categories.");
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page__loader">Loading categories...</div>;
  if (error) return <div className="page__error">{error}</div>;

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Categories</h1>
          <p className="page__subtitle">
            Reference list of categories (read-only).
          </p>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="page__empty">
          <p className="page__empty-text">No categories found.</p>
        </div>
      ) : (
        <div className="ref__table-wrap">
          <table className="ref__table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Logo</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="ref__table-id">#{cat.id}</td>
                  <td className="ref__table-name">
                    {cat.name || cat.title || "Unnamed"}
                  </td>
                  <td>
                    {cat.logo_url ? (
                      <img src={cat.logo_url} alt="" className="ref__logo" />
                    ) : (
                      <span className="ref__logo ref__logo--none">\u2014</span>
                    )}
                  </td>
<td>
                    <button
                      className="btn btn--outline btn--sm"
                      onClick={() => handleDeleteCategory(cat.id)}
                    >
                      Delete
                    </button>
                    <button
                      className="btn btn--outline btn--sm"
                      onClick={() => navigate(`/categories/edit/${cat.id}`)}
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
    </div>
  );
}
