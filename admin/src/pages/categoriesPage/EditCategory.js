import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../../api";
import "./EditCategory.css";

const EMPTY_FORM = {
  name: "",
  description: "",
};

export default function EditCategory() {
  const navigate = useNavigate();
  const { id } = useParams();
  const categoryId = Number(id);

  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [logoFile, setLogoFile] = useState(null);
  const [logoObjectUrl, setLogoObjectUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/category/");
      const list = res.data || [];
      setCategories(list);
      const data = list.find((c) => Number(c.id) === categoryId) || null;
      setCategory(data);
      if (data) {
        setForm({
          name: data.name ?? "",
          description: data.description ?? "",
        });
        setLogoObjectUrl(data.logo_url || null);
      } else {
        setError("Category not found.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load category.");
      console.error("Error loading category:", err);
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    if (Number.isFinite(categoryId)) fetchCategory();
  }, [fetchCategory, categoryId]);

  useEffect(() => {
    return () => {
      if (logoObjectUrl) URL.revokeObjectURL(logoObjectUrl);
    };
  }, [logoObjectUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0] ?? null;
    setLogoFile(file);
    if (logoObjectUrl) URL.revokeObjectURL(logoObjectUrl);
    if (file) setLogoObjectUrl(URL.createObjectURL(file));
    else setLogoObjectUrl(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccess(null);

    if (!form.name || !form.name.trim()) {
      setError("Category name is required.");
      return;
    }
    if (form.description === undefined) {
      setError("Description is required.");
      return;
    }

    setSubmitting(true);
    try {
      await api.put(`/category/update/${categoryId}`, {
        name: form.name.trim(),
        description: form.description,
      });

      if (logoFile) {
        const logoFormData = new FormData();
        logoFormData.append("logo", logoFile);
        logoFormData.append("compId", String(categoryId));
        logoFormData.append("component", "categoryLogos");
        logoFormData.append(
          "path",
          category?.logo_path ?? `${categoryId}/logo.webp`
        );
        await api.put("/image/changeCompLogo", logoFormData);
      }

      setSuccess("Category updated successfully.");
      await fetchCategory();
      setLogoFile(null);
      setLogoObjectUrl(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save category. Pending changes were not discarded."
      );
      console.error("Error saving category:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => navigate("/categories");

  if (loading) return <div className="page__loader">Loading category...</div>;
  if (error && !category) return <div className="page__error">{error}</div>;

  const logoSrc = logoObjectUrl || (category ? category.logo_url : null);

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Edit Category</h1>
          <p className="page__subtitle">
            Edit category <code>#{categoryId}</code> using the admin category APIs.
          </p>
        </div>
        <Link to="/categories" className="btn btn--outline">
          ↩ Back to Categories
        </Link>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      <form className="edit-category__form" onSubmit={handleSave}>
        <div className="form__field">
          <label className="form__label">
            Category Name <span className="form__required">*</span>
          </label>
          <input
            className="form__input"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Tableware"
            required
          />
        </div>

        <div className="form__field form__field--full">
          <label className="form__label">Description</label>
          <textarea
            className="form__textarea"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows="4"
            placeholder="Describe the category..."
          />
        </div>

        <div className="form__field form__field--full">
          <label className="form__label">Category Logo</label>
          <input
            className="form__input"
            type="file"
            accept="image/*"
            onChange={handleLogoChange}
          />
          {logoSrc && (
            <div className="logo-preview">
              <img src={logoSrc} alt="Logo preview" />
            </div>
          )}
          <p className="form__helper">
            Upload a replacement category logo. Stored under{" "}
            <code>/categoryLogos/</code> and saved to the category's{" "}
            <code>logo_path</code>.
          </p>
        </div>

        <div className="form__actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting}
          >
            {submitting ? "Saving…" : "Save Changes"}
          </button>
          <button
            type="button"
            className="btn btn--outline"
            onClick={handleCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
