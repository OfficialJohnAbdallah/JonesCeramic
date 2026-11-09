import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import "./CreateCategory.css";

export default function CreateCategory() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    api.get("/category/").then((res) => setCategories(res.data || [])).catch((err) => console.error("Failed to load categories:", err));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0] ?? null;
    setLogoFile(file);
    if (file) setLogoPreview(URL.createObjectURL(file));
    else setLogoPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("description", form.description);
      if (logoFile) formData.append("logo", logoFile);
      const res = await api.post("/category/createCategory", formData);
      setSuccess(`Category "${res.data.item.name}" created successfully.`);
      setForm({ name: "", description: "" });
      setLogoFile(null);
      setLogoPreview(null);
      api.get("/category/").then((res) => setCategories(res.data || []));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create category.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Create Category</h1>
          <p className="page__subtitle">
            Create a new category using{" "}
            <code>POST /admin/create-category</code> (admin API).
          </p>
        </div>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      <div className="create-category__grid">
        <div className="create-category__form">
          <form className="category-form" onSubmit={handleSubmit}>
            <div className="form__field">
              <label className="form__label">
                Category Name <span className="form__required">*</span>
              </label>
              <input className="form__input" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Tableware" required />
            </div>
            <div className="form__field form__field--full">
              <label className="form__label">Description</label>
              <textarea className="form__textarea" name="description" value={form.description} onChange={handleChange} rows="4" placeholder="Describe the category..." />
            </div>
            <div className="form__field form__field--full">
              <label className="form__label">Category Logo</label>
              <input className="form__input" type="file" accept="image/*" onChange={handleLogoChange} />
              {logoPreview && (
                <div className="logo-preview"><img src={logoPreview} alt="Logo preview" /></div>
              )}
              <p className="form__helper">
                Upload a category logo. Stored under{" "}
               <code>/categoryLogos/categoryId/image</code>
              </p>
            </div>
            <div className="form__actions">
              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? "Creating…" : "Create Category"}
              </button>
              <button type="button" className="btn btn--outline" onClick={() => navigate("/categories")} disabled={submitting}>
                Cancel
              </button>
            </div>
          </form>
        </div>
        <div className="create-category__list">
          <h2 className="list__title">Existing Categories</h2>
          {categories.length === 0 ? (
            <p className="list__empty">No categories found.</p>
          ) : (
            <table className="ref__table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Logo</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td className="ref__table-id">#{cat.id}</td>
                    <td className="ref__table-name">{cat.name || cat.title || "Unnamed"}</td>
                    <td>
                      {cat.logo_url ? (
                        <img src={cat.logo_url} alt="" className="ref__logo" />
                      ) : (
                        <span className="ref__logo ref__logo--none">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
