import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import "./CreateItem.css";

const STATES = [1, 2, 3, 4, 5];

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  stateId: "1",
  categoryId: "",
  bundleId: "",
};

export default function CreateItem() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [bundles, setBundles] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [logoName, setLogoName] = useState("");
  const [logoFormat, setLogoFormat] = useState("");
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const galleryInputRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    Promise.all([api.get("/category/"), api.get("/bundle/")]).then(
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

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0] ?? null;
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoFile(file);
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
      const parts = file.name.split(".");
      const format = parts.length > 1 ? parts.pop() : "";
      setLogoName(parts.join("."));
      setLogoFormat(format);
    } else {
      setLogoPreview(null);
      setLogoName("");
      setLogoFormat("");
    }
  };

  const addGalleryFiles = (fileList) => {
    const files = Array.from(fileList || []).filter((file) =>
      file.type?.startsWith("image/")
    );
    if (files.length === 0) return;
    setGalleryFiles((prev) => [...prev, ...files]);
    setGalleryPreviews((prev) => [
      ...prev,
      ...files.map((file) => URL.createObjectURL(file)),
    ]);
  };

  const handleGalleryInputChange = (e) => {
    addGalleryFiles(e.target.files);
    if (e.target) e.target.value = "";
  };

  const handleGalleryDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleGalleryDragLeave = () => {
    setIsDragging(false);
  };

  const handleGalleryDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    addGalleryFiles(e.dataTransfer.files);
  };

  const removeGalleryImage = (index) => {
    setGalleryFiles((prev) => prev.filter((_, i) => i !== index));
    setGalleryPreviews((prev) => {
      if (prev[index]) URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const resetForm = () => {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    galleryPreviews.forEach((src) => URL.revokeObjectURL(src));
    setForm(EMPTY_FORM);
    setLogoFile(null);
    setLogoPreview(null);
    setLogoName("");
    setLogoFormat("");
    setGalleryFiles([]);
    setGalleryPreviews([]);
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("description", form.description);
    formData.append("price", String(Number(form.price) || 0));
    formData.append("stateId", String(Number(form.stateId)));
    formData.append(
      "categoryId",
      form.categoryId ? String(Number(form.categoryId)) : ""
    );
    formData.append(
      "bundleId",
      form.bundleId ? String(Number(form.bundleId)) : ""
    );
    if (logoFile) formData.append("logo", logoFile);
    if (logoName) formData.append("logo_name", logoName);
    if (logoFormat) formData.append("logo_format", logoFormat);

    try {
      // 1) Create the item (backend middleware stores the logo)
    // 1) Create the item
const res = await api.post("/item/createItem", formData);

const createdId = res?.data?.item?.id;

if (createdId == null) {
  throw new Error("Item was created, but its ID was not returned.");
}

// 2) Upload gallery images
if (galleryFiles.length > 0) {
  const galleryFormData = new FormData();

  galleryFormData.append("componentId", String(createdId));
  galleryFormData.append("component", "item");

  galleryFiles.forEach((file) => {
    galleryFormData.append("images", file);
  });

  await api.post("/gallery/createGallery/item", galleryFormData);
}

setSuccess(
  `Item "${res.data.item.name}" created (ID: ${createdId}).`
);

resetForm();
      // To redirect instead of staying on the form, use: navigate("/items");
    } catch (err) {
      console.error("Error creating item:", err);
      setError(err.response?.data?.message || "Failed to create item.");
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
            <label className="form__label">
              Item Name <span className="form__required">*</span>
            </label>
            <input
              className="form__input"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Ceramic Vase"
              required
            />
          </div>

          <div className="form__field">
            <label className="form__label">
              Price <span className="form__required">*</span>
            </label>
            <input
              className="form__input"
              name="price"
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={handleChange}
              placeholder="0.00"
              required
            />
          </div>

          <div className="form__field">
            <label className="form__label">State ID</label>
            <select
              className="form__input"
              name="stateId"
              value={form.stateId}
              onChange={handleChange}
            >
              {STATES.map((s) => (
                <option key={s} value={s}>
                  State {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form__field">
            <label className="form__label">Category ID</label>
            <select
              className="form__input"
              name="categoryId"
              value={form.categoryId || ""}
              onChange={handleChange}
            >
              <option value="">None</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} - {c.name || c.title || "Category"}
                </option>
              ))}
            </select>
          </div>

          <div className="form__field">
            <label className="form__label">Bundle ID</label>
            <select
              className="form__input"
              name="bundleId"
              value={form.bundleId || ""}
              onChange={handleChange}
            >
              <option value="">None</option>
              {bundles.map((b) => (
                <option key={b.id} value={b.id}>
                  #{b.id} - {b.name || b.title || "Bundle"}
                </option>
              ))}
            </select>
          </div>

          <div className="form__field form__field--full">
            <label className="form__label">Description</label>
            <textarea
              className="form__textarea"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              placeholder="Describe the item..."
            />
          </div>

          <div className="form__field form__field--full">
            <label className="form__label">Logo Photo</label>
            <input
              className="form__input"
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
            />
            {logoPreview && (
              <div className="logo-preview">
                <img src={logoPreview} alt="Logo preview" />
              </div>
            )}
            <p className="form__helper">
              Upload one item photo. It is stored under <code>/itemLogos/</code>{" "}
              and the filename is saved to the item's <code>logo_path</code>.
            </p>
          </div>

          <div className="form__field form__field--full">
            <label className="form__label">Gallery Images</label>
            <div
              className={`gallery-dropzone ${
                isDragging ? "gallery-dropzone--active" : ""
              }`}
              onDragOver={handleGalleryDragOver}
              onDragLeave={handleGalleryDragLeave}
              onDrop={handleGalleryDrop}
            >
              <p className="gallery-dropzone__text">
                Drag & drop images here, or
              </p>
              <label className="btn btn--outline gallery-dropzone__browse">
                Browse
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={handleGalleryInputChange}
                />
              </label>
            </div>
            {galleryPreviews.length > 0 && (
              <div className="gallery-preview-grid">
                {galleryPreviews.map((src, index) => (
                  <div key={`${src}-${index}`} className="gallery-preview-item">
                    <img src={src} alt={`Gallery image ${index + 1}`} />
                    <button
                      type="button"
                      className="gallery-preview-item__remove"
                      onClick={() => removeGalleryImage(index)}
                      aria-label="Remove image"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="form__helper">
              Selected images are sent to <code>/gallery/createGallery</code>{" "}
              after the item is created.
            </p>
          </div>
        </div>

        <div className="form__actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting}
          >
            {submitting ? "Creating\u2026" : "Create Item"}
          </button>
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => navigate("/items")}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>

        <div className="create-item__note">
          <p>Request body:</p>
          <code>
            {JSON.stringify(
              {
                name: "",
                description: "",
                price: 0,
                logo_path: null,
                stateId: 1,
                categoryId: null,
                bundleId: null,
              },
              null,
              2
            )}
          </code>
        </div>
      </form>
    </div>
  );
}