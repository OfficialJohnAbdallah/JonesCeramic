import { Link } from "react-router-dom";
import "./bundleHolder.css";

/* An "enchanted vault" card. It is the same shape as the category card, but it
   is deliberately more magical: the picture floats inside a deep glass frame,
   a slow moon-glow spills out behind, silver coins slide and twinkle on the
   surface, a shimmer sweeps across, and every hover wakes a small magical
   firework. A little valuation ticker sits at the bottom so the shopper can feel
   it before they click. The card links to the bundle's own page. */

function BundleHolder({
  id,
  name,
  description,
  price = 0,
  originalPrice = 0,
  discount = 0,
  picture,
  itemCount = 0,
}) {
  return (
    <Link
      className="bundle-card"
      to={`/Bundles/${id}`}
      aria-label={`Open bundle ${name}`}
    >
      {/* Floating anchor pin that glows underneath the whole frame */}
      <span className="bundle-pin" aria-hidden="true" />

      <div className="bundle-media">
        {/* Inner floating glass frame */}
        <div className="bundle-frame">
          {/* Deep night sky that rotates behind the picture */}
          <span className="bundle-sky" aria-hidden="true" />

          {/* Clipping window: picture + all magical overlays live here */}
          <div className="bundle-window">
            {picture ? (
              <img
                className="bundle-image"
                src={picture}
                alt={name || "Bundle"}
                loading="lazy"
              />
            ) : (
              <span className="bundle-image-fallback" aria-hidden="true" />
            )}

            {/* Shimmer sweep that travels slowly across the picture */}
            <span className="bundle-sheen" aria-hidden="true" />

            {/* Twinkling coins */}
            <span className="bundle-coin bundle-coin-1" aria-hidden="true">
              &#8226;
            </span>
            <span className="bundle-coin bundle-coin-2" aria-hidden="true">
              &#8226;
            </span>
            <span className="bundle-coin bundle-coin-3" aria-hidden="true">
              &#8226;
            </span>

            {/* Magical smoke + floating call-to-action that rises on hover */}
            <span className="bundle-veil">
              <span className="bundle-veil-glow" aria-hidden="true" />
              <span className="bundle-veil-label">Open Bundle</span>
            </span>

            {/* Small decorative emblem in the bottom-left corner */}
            <span className="bundle-emblem" aria-hidden="true">
              &#8226;
            </span>
          </div>
        </div>
      </div>

      <div className="bundle-copy">
        <p className="bundle-ticker">
          {" "}
          &#183; {itemCount} piece{itemCount !== 1 ? "s" : ""} inside
        </p>
        <h2 className="bundle-name">
          <span className="bundle-name-text">{name}</span>
        </h2>
        <p className="bundle-desc">{description}</p>
      </div>

      <div className="bundle-valuation">
        <span className="bundle-valuation-label">Current value</span>
        <div className="bundle-valuation-gauge" aria-hidden="true">
          <span
            className="bundle-valuation-fill"
            style={{ width: discount ? 60 : 100 }}
          />
        </div>
        <span className="bundle-valuation-price">
          {discount ? (
            <>
              <s className="bundle-valuation-original">
                {originalPrice.toFixed(2)}
              </s>
              <span className="bundle-valuation-discount">
                {discount.toFixed(2)} off
              </span>
            </>
          ) : (
            <span>{price.toFixed(2)}</span>
          )}
        </span>
      </div>
    </Link>
  );
}

export default BundleHolder;
