import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";
import "./CreateBundle.css";

const EMPTY_FORM = {
  name: "",
  description: "",
};

export default function CreateBundle() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [galleryPreviews, setGalleryPreviews] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const galleryInputRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0] ?? null;
    setLogoFile(file);
    if (file) {
      setLogoPreview(URL.createObjectURL(file));
    } else {
      setLogoPreview(null);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("description", form.description);
    if (logoFile) formData.append("logo", logoFile);

    try {
      // 1) Create the bundle (backend stores the logo)
      const res = await api.post("/bundle/createBundle", formData);

      const createdId = res?.data?.bundle?.id;
      if (createdId == null) {
        throw new Error("Bundle was created, but its ID was not returned.");
      }

      // 2) Upload gallery images (same concept as CreateItem)
      if (galleryFiles.length > 0) {
        const galleryFormData = new FormData();
        galleryFormData.append("componentId", String(createdId));
        galleryFormData.append("component", "bundle");

        galleryFiles.forEach((file) => {
          galleryFormData.append("images", file);
        });

        await api.post("/gallery/createGallery/bundle", galleryFormData);
      }

      setSuccess(`Bundle "${res.data.bundle.name}" created successfully.`);
      setForm(EMPTY_FORM);
      setLogoFile(null);
      setLogoPreview(null);
      setGalleryFiles([]);
      setGalleryPreviews([]);
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create bundle.");
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Create Bundle</h1>
          <p className="page__subtitle">
            Create a new bundle using{" "}
            <code>POST /admin/create-bundle</code> (admin API).
          </p>
        </div>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      <form className="create-bundle__form" onSubmit={handleSubmit}>
        <div className="form__field">
          <label className="form__label">
            Bundle Name <span className="form__required">*</span>
          </label>
          <input
            className="form__input"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Dinner Set"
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
            placeholder="Describe the bundle..."
          />
        </div>

        <div className="form__field form__field--full">
          <label className="form__label">Bundle Logo</label>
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
            Upload one bundle logo photo.
          </p>
        </div>

        <div className="form__field form__field--full">
          <label className="form__label">Gallery Photos</label>
          <div
            className={`gallery-dropzone ${
              isDragging ? "gallery-dropzone--active" : ""
            }`}
            onDragOver={handleGalleryDragOver}
            onDragLeave={handleGalleryDragLeave}
            onDrop={handleGalleryDrop}
          >
            <p className="gallery-dropzone__text">
              Drag & drop gallery images here, or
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
                <div
                  key={`${src}-${index}`}
                  className="gallery-preview-item"
                >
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
            Select multiple gallery photos for the bundle.
          </p>
        </div>

        <div className="form__actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={submitting}
          >
            {submitting ? "Creating…" : "Create Bundle"}
          </button>
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => navigate("/bundles")}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
