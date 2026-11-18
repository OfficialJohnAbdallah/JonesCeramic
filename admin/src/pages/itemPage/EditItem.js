  import { useState, useEffect, useCallback } from "react";
  import { useNavigate, useParams, Link } from "react-router-dom";
  import api from "../../api";
  import { IMAGE_BASE_URL } from "../../api";
  import GalleryEditor from "../../components/GalleryEditor";
  import "./EditItem.css";

  const STATES = [1, 2, 3, 4, 5];

  const EMPTY_FORM = {
    name: "",
    description: "",
    price: "",
    stateId: "1",
    categoryId: "",
    bundleId: "",
  };

  export default function EditItem() {
    const navigate = useNavigate();
    const { id } = useParams();
    const itemId = Number(id);

    const [item, setItem] = useState(null);
    const [categories, setCategories] = useState([]);
    const [bundles, setBundles] = useState([]);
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

    const fetchReferences = useCallback(async () => {
      await Promise.all([api.get("/category/"), api.get("/bundle/")]).then(
        ([catRes, bunRes]) => {
          setCategories(catRes.data || []);
          setBundles(bunRes.data || []);
        },
        () => {}
      );
    }, []);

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

    const fetchItem = useCallback(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/item/${itemId}`);
        const data = res.data || {};
        setItem(data);
        setForm({
          name: data.name ?? "",
          description: data.description ?? "",
          price: data.price ?? "",
          stateId: data.stateId != null ? String(data.stateId) : "1",
          categoryId: data.categoryId != null ? String(data.categoryId) : "",
          bundleId: data.bundleId != null ? String(data.bundleId) : "",
        });
        const galRes = await api.get(`/gallery/item/${itemId}`);
        const images = ((galRes.data && galRes.data.images) || [])
          .map((image) => {
            const path = deriveGalleryPath(image.image_url);
            return path ? { image_url: image.image_url, path } : null;
          })
          .filter(Boolean);
        setGalleryState((prev) => ({ ...prev, existing: images }));
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load item.");
        console.error("Error loading item:", err);
      } finally { 
        setLoading(false);
      }
    }, [itemId, deriveGalleryPath]);

    useEffect(() => {
      fetchReferences();
      if (Number.isFinite(itemId)) fetchItem();
    }, [fetchReferences, fetchItem, itemId]);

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
        setError("Item name is required.");
        return;
      }
      const price = Number(form.price);
      if (!form.price || Number.isNaN(price) || price < 0) {
        setError("A valid price is required.");
        return;
      }
      if (!form.stateId) {
        setError("State is required.");
        return;
      }
      if (!form.categoryId) {
        setError("Category is required.");
        return;
      }

      setSubmitting(true);
      try {
        await api.put(`/item/update/${itemId}`, {
          name: form.name.trim(),
          description: form.description,
          price,
          stateId: Number(form.stateId),
          categoryId: Number(form.categoryId),
          bundleId: form.bundleId ? Number(form.bundleId) : null,
        });

        if (logoFile) {
          const logoFormData = new FormData();
          logoFormData.append("logo", logoFile);
          logoFormData.append("compId", String(itemId));
          logoFormData.append("component", "itemLogos");
          logoFormData.append(
            "path",
            item?.logo_path ?? `${itemId}/logo.webp`
          );
          await api.put("/imageSys/changeCompLogo", logoFormData);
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
              mode: "itemGalleries",
            },
          });
        }

        if (galleryState.newFiles.length > 0) {
          const galleryFormData = new FormData();
          galleryFormData.append("componentId", String(itemId));
          galleryFormData.append("component", "item");
          galleryState.newFiles.forEach((file) =>
            galleryFormData.append("images", file)
          );
          await api.post(`/gallery/createGallery/item`, galleryFormData);
        }

        setSuccess("Item updated successfully.");
        await fetchItem();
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
            "Failed to save item. Pending changes were not discarded."
        );
        console.error("Error saving item:", err);
      } finally {
        setSubmitting(false);
      }
    };

    const handleCancel = () => navigate("/items");

    if (loading) return <div className="page__loader">Loading item...</div>;
    if (error && !item) return <div className="page__error">{error}</div>;

    const logoSrc = logoObjectUrl || (item ? item.logo_url : null);

    return (
      <div className="page">
        <div className="page__header">
          <div>
            <h1 className="page__title">Edit Item</h1>
            <p className="page__subtitle">
              Edit item <code>#{itemId}</code> using the admin item APIs.
            </p>
          </div>
          <Link to="/items" className="btn btn--outline">
            ↩ Back to Items
          </Link>
        </div>

        {error && <div className="alert alert--error">{error}</div>}
        {success && <div className="alert alert--success">{success}</div>}

        <form className="edit-item__form" onSubmit={handleSave}>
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
              <label className="form__label">
                Category ID <span className="form__required">*</span>
              </label>
              <select
                className="form__input"
                name="categoryId"
                value={form.categoryId || ""}
                onChange={handleChange}
              >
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
              {logoSrc && (
                <div className="logo-preview">
                  <img src={logoSrc} alt="Logo preview" />
                </div>
              )}
              <p className="form__helper">
                Upload a replacement item photo. Stored under{" "}
                <code>/itemLogos/</code> and saved to the item's{" "}
                <code>logo_path</code>.
              </p>
            </div>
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

