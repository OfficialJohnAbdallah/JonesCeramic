import { Link } from "react-router-dom";
import "./CategorieHolder.css";

/* Mystical category card — an "enchanted portal" to a category's pieces.
   Same Jones Ceramic theme, but richer than the item card: a glowing halo
   spills out behind the frame, a shine sweeps across the picture, sparks
   twinkle at the corners and the name grows a glowing underline on hover.
   The whole card links to that category's paginated ItemsPage. */
function CategorieHolder({ src, name, desc, id }) {
  return (
    <Link
      className="cat-card"
      to={`/ItemsPage/${id}`}
      aria-label={`Browse pieces in ${name}`}
    >
      <div className="cat-media">
        {/* Rotating plum/clay glow that spills out behind the frame */}
        <span className="cat-halo" aria-hidden="true" />

        {/* Clipping window: holds the picture and the magical overlays */}
        <div className="cat-window">
          {src ? (
            <img
              className="cat-image"
              src={src}
              alt={name || "Category"}
              loading="lazy"
            />
          ) : (
            <span className="cat-image-fallback" aria-hidden="true" />
          )}

          {/* Mystical eyebrow sigil pinned to the corner */}
         

          {/* Shine sweep across the picture on a slow loop */}
          <span className="cat-sheen" aria-hidden="true" />

          {/* Twinkling sparks */}
          <span className="cat-spark cat-spark-1" aria-hidden="true">✦</span>
          <span className="cat-spark cat-spark-2" aria-hidden="true">✦</span>
          <span className="cat-spark cat-spark-3" aria-hidden="true">✦</span>

          {/* Mist + call to action that rises on hover */}
          <span className="cat-veil">
            <span className="cat-veil-glow" aria-hidden="true" />
            <span className="cat-veil-label">Enter the collection</span>
          </span>
        </div>
      </div>

      <div className="cat-copy">
        <p className="cat-name">
      
          <span className="cat-name-text">{name}</span>
        </p>
        <p className="cat-desc">{desc}</p>
      </div>
    </Link>
  );
}

export default CategorieHolder;
