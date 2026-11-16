import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../../api";
import { IMAGE_BASE_URL } from "../../api";
import GalleryEditor from "../../components/GalleryEditor";
import "./EditBundle.css";

const EMPTY_FORM = {
  name: "",
  description: "",
};

export default function EditBundle() {
  const navigate = useNavigate();
  const { id } = useParams();
  const bundleId = Number(id);

  const [bundles, setBundles] = useState([]);
  const [bundle, setBundle] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [logoFile, setLogoFile] = useState(null);
  const [logoObjectUrl, setLogoObjectUrl] = useState(null);
  const [galleryState, setGalleryState] = useState({
    existing: [],
    pending: [],
    newFiles: [],
    newPreviews: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const deriveGalleryPath = useCallback((imageUrl) => {
    try {
      const base = IMAGE_BASE_URL.replace(/\/+$/, "");
      if (!imageUrl || !imageUrl.startsWith(base)) return null;
      const rest = imageUrl.slice(base.length);
      const firstSlash = rest.indexOf("/");
      if (firstSlash === -1) return null;
      return rest.slice(firstSlash + 1);
    } catch {
      return null;
    }
  }, []);

  const fetchBundle = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/bundle/");
      const list = res.data || [];
      setBundles(list);
      const data = list.find((b) => Number(b.id) === bundleId) || null;
      setBundle(data);
      if (data) {
        setForm({
          name: data.name ?? "",
          description: data.description ?? "",
        });
        setLogoObjectUrl(data.logo_url || null);
        const galRes = await api.get(`/gallery/bundle/${bundleId}`);
        const images = ((galRes.data && galRes.data.images) || [])
          .map((image) => {
            const path = deriveGalleryPath(image.image_url);
            return path ? { image_url: image.image_url, path } : null;
          })
          .filter(Boolean);
        setGalleryState((prev) => ({ ...prev, existing: images }));
      } else {
        setError("Bundle not found.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bundle.");
      console.error("Error loading bundle:", err);
    } finally {
      setLoading(false);
    }
  }, [bundleId, deriveGalleryPath]);

  useEffect(() => {
    if (Number.isFinite(bundleId)) fetchBundle();
  }, [fetchBundle, bundleId]);

  useEffect(() => {
    return () => {
      if (logoObjectUrl) URL.revokeObjectURL(logoObjectUrl);
      galleryState.newPreviews.forEach((src) => URL.revokeObjectURL(src));
    };
  }, [logoObjectUrl, galleryState.newPreviews]);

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

  const handleRemoveExisting = (image) => {
    setGalleryState((prev) => {
      if (prev.pending.some((p) => p.image_url === image.image_url)) return prev;
      return {
        existing: prev.existing.filter((i) => i.image_url !== image.image_url),
        pending: [...prev.pending, image],
      };
    });
  };

  const handleUndoRemoval = (image) => {
    setGalleryState((prev) => ({
      pending: prev.pending.filter((p) => p.image_url !== image.image_url),
      existing: [...prev.existing, image],
    }));
  };

  const handleAddFiles = (files) => {
    const imageFiles = Array.from(files).filter((file) =>
      file.type?.startsWith("image/")
    );
    if (imageFiles.length === 0) return;
    setGalleryState((prev) => ({
      newFiles: [...prev.newFiles, ...imageFiles],
      newPreviews: [
        ...prev.newPreviews,
        ...imageFiles.map((file) => URL.createObjectURL(file)),
      ],
    }));
  };

  const handleRemoveNew = (index) => {
    setGalleryState((prev) => {
      if (prev.newPreviews[index]) {
        URL.revokeObjectURL(prev.newPreviews[index]);
      }
      const nextFiles = [...prev.newFiles];
      const nextPreviews = [...prev.newPreviews];
      nextFiles.splice(index, 1);
      nextPreviews.splice(index, 1);
      return { ...prev, newFiles: nextFiles, newPreviews: nextPreviews };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccess(null);

    if (!form.name || !form.name.trim()) {
      setError("Bundle name is required.");
      return;
    }
    if (form.description === undefined) {
      setError("Description is required.");
      return;
    }

    setSubmitting(true);
    try {
      await api.put(`/bundle/update/${bundleId}`, {
        name: form.name.trim(),
        description: form.description,
      });

      if (logoFile) {
        const logoFormData = new FormData();
        logoFormData.append("logo", logoFile);
        logoFormData.append("compId", String(bundleId));
        logoFormData.append("component", "bundleLogos");
        logoFormData.append(
          "path",
          bundle?.logo_path ?? `${bundleId}/logo.webp`
        );
        await api.put("/image/changeCompLogo", logoFormData);
      }

      if (galleryState.pending.length > 0) {
        const hasIds = galleryState.pending.every(
          (image) => image.id != null
        );
        if (!hasIds) {
          throw new Error(
            "Unable to delete existing gallery images: the gallery list endpoint does not return image IDs, which are required by the image deletion endpoint. Please undo the removals before saving; otherwise the images will remain on the server."
          );
        }
        await api.delete("/image/deleteGalleryImages", {
          data: {
            imagesId: galleryState.pending.map((image) => image.id),
            imagesPath: galleryState.pending.map((image) => image.path),
            mode: "bundleGalleries",
          },
        });
      }

      if (galleryState.newFiles.length > 0) {
        const galleryFormData = new FormData();
        galleryFormData.append("componentId", String(bundleId));
        galleryFormData.append("component", "bundle");
        galleryState.newFiles.forEach((file) =>
          galleryFormData.append("images", file)
        );
        await api.post(`/gallery/createGallery/bundle`, galleryFormData);
      }

      setSuccess("Bundle updated successfully.");
      await fetchBundle();
      setLogoFile(null);
      setLogoObjectUrl(null);
      setGalleryState((prev) => ({
        ...prev,
        pending: [],
        newFiles: [],
        newPreviews: [],
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save bundle. Pending changes were not discarded."
      );
      console.error("Error saving bundle:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => navigate("/bundles");

  if (loading) return <div className="page__loader">Loading bundle...</div>;
  if (error && !bundle) return <div className="page__error">{error}</div>;

  const logoSrc = logoObjectUrl || (bundle ? bundle.logo_url : null);

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Edit Bundle</h1>
          <p className="page__subtitle">
            Edit bundle <code>#{bundleId}</code> using the admin bundle APIs.
          </p>
        </div>
        <Link to="/bundles" className="btn btn--outline">
          ↩ Back to Bundles
        </Link>
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {success && <div className="alert alert--success">{success}</div>}

      <form className="edit-bundle__form" onSubmit={handleSave}>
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
          {logoSrc && (
            <div className="logo-preview">
              <img src={logoSrc} alt="Logo preview" />
            </div>
          )}
          <p className="form__helper">
            Upload a replacement bundle logo.
          </p>
        </div>

        <div className="form__field form__field--full">
          <GalleryEditor
            existing={galleryState.existing}
            pending={galleryState.pending}
            newFiles={galleryState.newFiles}
            newPreviews={galleryState.newPreviews}
            onRemoveExisting={handleRemoveExisting}
            onUndo={handleUndoRemoval}
            onAddFiles={handleAddFiles}
            onRemoveNew={handleRemoveNew}
          />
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

