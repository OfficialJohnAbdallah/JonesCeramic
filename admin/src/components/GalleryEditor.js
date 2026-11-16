import { useState, useRef } from "react";
import "./GalleryEditor.css";

/**
 * Reusable gallery editor for item/bundle edit pages.
 *
 * Manages three collections of images:
 *  - existing: images already stored on the server (shown with a red X to mark for deletion)
 *  - pending : existing images the user marked for deletion (can be undone before saving)
 *  - new     : images selected by the client (previewed locally, uploaded only on save)
 *
 * The owning page keeps the collections in React state and coordinates the save workflow.
 */
export default function GalleryEditor({
  existing = [], // [{ image_url, path }]
  pending = [], // [{ image_url, path }]
  newFiles = [], // File[]
  newPreviews = [], // object URL strings
  onRemoveExisting, // (image) => void
  onUndo, // (image) => void
  onAddFiles, // (files) => void
  onRemoveNew, // (index) => void
}) {
  const galleryInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files || []).filter(
      (file) => file.type?.startsWith("image/")
    );
    if (files.length > 0) onAddFiles?.(files);
  };

  const handleInputChange = (e) => {
    const files = Array.from(e.target.files || []).filter(
      (file) => file.type?.startsWith("image/")
    );
    if (files.length > 0) onAddFiles?.(files);
    if (e.target) e.target.value = "";
  };

  const renderImageItem = (src, onRemove, extra) => (
    <div className="ge__item" key={src}>
      <img src={src} alt="Gallery image" />
      {extra}
      <button
        type="button"
        className="ge__remove"
        onClick={onRemove}
        aria-label="Remove image"
      >
        &times;
      </button>
    </div>
  );

  return (
    <div className="gallery-editor">
      {/* Existing images from the server */}
      <div className="ge__section">
        <h3 className="ge__title">Current Gallery Images</h3>
        <p className="ge__subtitle">
          Images already stored for this component. Click the red X to mark an
          image for deletion when you save.
        </p>
        {existing.length === 0 ? (
          <p className="ge__empty">No gallery images.</p>
        ) : (
          <div className="ge__grid">
            {existing.map((image) => (
              <div className="ge__item ge__item--existing" key={image.image_url}>
                <img src={image.image_url} alt="Gallery image" />
                <button
                  type="button"
                  className="ge__remove"
                  onClick={() => onRemoveExisting?.(image)}
                  aria-label="Remove image"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending removals (existing images the user wants deleted on save) */}
      {pending.length > 0 && (
        <div className="ge__section ge__section--pending">
          <h3 className="ge__title">Pending Removal</h3>
          <p className="ge__subtitle ge__subtitle--pending">
            Marked for deletion on the server when you save. Click Undo to restore.
          </p>
          <div className="ge__grid">
            {pending.map((image) => (
              <div
                className="ge__item ge__item--pending"
                key={image.image_url}
              >
                <img src={image.image_url} alt="Gallery image" />
                <span className="ge__badge ge__badge--pending">Pending removal</span>
                <button
                  type="button"
                  className="ge__undo"
                  onClick={() => onUndo?.(image)}
                  aria-label="Undo removal"
                >
                  Undo
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Newly selected images (uploaded only on save) */}
      <div className="ge__section">
        <h3 className="ge__title">Add New Gallery Images</h3>
        <div
          className={`ge__dropzone ${
            isDragging ? "ge__dropzone--active" : ""
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <p className="ge__dropzone-text">
            Drag &amp; drop images here, or
          </p>
          <label className="btn btn--outline ge__browse">
            Browse
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleInputChange}
            />
          </label>
        </div>
        {newPreviews.length > 0 && (
          <div className="ge__grid ge__grid--new">
            {newPreviews.map((src, index) => (
              <div
                className="ge__item ge__item--new"
                key={`${src}-${index}`}
              >
                <img src={src} alt={`New gallery image ${index + 1}`} />
                <span className="ge__badge ge__badge--new">New</span>
                <button
                  type="button"
                  className="ge__remove"
                  onClick={() => onRemoveNew?.(index)}
                  aria-label="Remove image"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        )}
        <p className="ge__helper">
          Selected images are previewed locally and uploaded to the server only
          when you save changes. Removing them here discards them before any
          upload happens.
        </p>
      </div>
    </div>
  );
}
