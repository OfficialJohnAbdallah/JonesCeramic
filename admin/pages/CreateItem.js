import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createItem, getCategories, getBundles } from "../api";
import "./CreateItem.css";

const STATES = [1, 2, 3, 4, 5];

export default function CreateItem() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [form, setForm] = useState({
    name: "", description: "", price: "", logo_path: "",
    stateId: "1", categoryId: "", bundleId: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    Promise.all([getCategories(), getBundles()]).then(
      ([catRes, bunRes]) => {
        setCategories(catRes.data || []);
        setBundles(bunRes.data || []);
      },
      () => {}
    );
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        logo_path: form.logo_path || null,
        stateId: Number(form.stateId),
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        bundleId: form.bundleId ? Number(form.bundleId) : null,
      };
      const res = await createItem(payload);
      setSuccess(`Item "${res.data.name}" created (ID: ${res.data.id}).`);
      setForm({ name: "", description: "", price: "", logo_path: "", stateId: "1", categoryId: "", bundleId: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create item.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Add New Item</h1>
          <p className="page__subtitle">
            Create an item using <code>POST /item/createItem</code> (admin API).
          </p>
        </div>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      <form className="create-item__form" onSubmit={handleSubmit}>
        <div className="form__grid">
          <div className="form__field">
            <label className="form__label">Item Name <span className="form__required">*</span></label>
            <input className="form__input" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Ceramic Vase" required />
          </div>

          <div className="form__field">
            <label className="form__label">Price <span className="form__required">*</span></label>
            <input className="form__input" name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} placeholder="0.00" required />
          </div>

          <div className="form__field">
            <label className="form__label">State ID</label>
            <select className="form__input" name="stateId" value={form.stateId} onChange={handleChange}>
              {STATES.map((s) => (<option key={s} value={s}>State {s}</option>))}
            </select>
          </div>

          <div className="form__field">
            <label className="form__label">Category ID</label>
            <select className="form__input" name="categoryId" value={form.categoryId || ""} onChange={handleChange}>
              <option value="">None</option>
              {categories.map((c) => (<option key={c.id} value={c.id}>#{c.id} - {c.name || c.title || "Category"}</option>))}
            </select>
          </div>

          <div className="form__field">
            <label className="form__label">Bundle ID</label>
            <select className="form__input" name="bundleId" value={form.bundleId || ""} onChange={handleChange}>
              <option value="">None</option>
              {bundles.map((b) => (<option key={b.id} value={b.id}>#{b.id} - {b.name || b.title || "Bundle"}</option>))}
            </select>
          </div>

          <div className="form__field form__field--full">
            <label className="form__label">Description</label>
            <textarea className="form__textarea" name="description" value={form.description} onChange={handleChange} rows="4" placeholder="Describe the item..." />
          </div>

          <div className="form__field form__field--full">
            <label className="form__label">Logo Path</label>
            <input className="form__input" name="logo_path" value={form.logo_path} onChange={handleChange} placeholder="e.g. vase-01.png (stored under /itemLogos/)" />
            <p className="form__helper">Served statically at <code>/itemLogos/:logo_path</code>.</p>
          </div>
        </div>

        <div className="form__actions">
          <button type="submit" className="btn btn--primary" disabled={submitting}>{submitting ? "Creating…" : "Create Item"}</button>
          <button type="button" className="btn btn--outline" onClick={() => navigate("/items")} disabled={submitting}>Cancel</button>
        </div>

        <div className="create-item__note">
          <p>Request body:</p>
          <code>{JSON.stringify({ name: "", description: "", price: 0, logo_path: null, stateId: 1, categoryId: null, bundleId: null }, null, 2)}</code>
        </div>
      </form>
    </div>
  );
}