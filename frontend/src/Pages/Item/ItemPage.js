import { useEffect, useState, useRef  } from "react";
import API from "../../apiConfig";
import { Link, useNavigate, useParams } from "react-router-dom";
import Reveal from "../../components/Reveal/Reveal";
import Footer from "../../components/Footer/Footer";
import logo from "../../Images/Logo.webp";
import "./ItemPage.css";
import SEO from "../../SEO/SEO";
import StructuredData from "../../SEO/StructuredData"
import AddToCartButton from "../../components//AddToCartButton/AddToCartButton"
import CartButton from "../../components/Cart/CartButton/CartButton";
/* Each gallery view holds for 5 seconds before the show moves on — the
   vertical progress bar on the side gallery fills over the same span. */
const SLIDE_MS = 5000;

const pad = (number) => String(number).padStart(2, "0");

/* Loading / error panels are styled inline so only this file changes. */
const STATUS_PANEL = {
  width: "100%",
  maxWidth: "1100px",
  padding: "clamp(2.5rem, 6vw, 4.5rem) clamp(1.5rem, 3vw, 2.4rem)",
  boxSizing: "border-box",
  textAlign: "center",
  backgroundColor: "rgba(255, 255, 255, 0.88)",
  border: "1px solid var(--color-border)",
  borderRadius: "24px",
  boxShadow: "var(--shadow-soft)",
};

const STATUS_TITLE = {
  margin: "0 0 0.5rem",
  fontFamily: "var(--font-display)",
  fontSize: "clamp(1.3rem, 2.4vw, 1.7rem)",
  fontWeight: 500,
  color: "var(--color-text)",
};

const STATUS_TEXT = {
  margin: 0,
  fontFamily: "var(--font-body)",
  fontSize: "1.02rem",
  lineHeight: 1.7,
  color: "var(--color-text-secondary)",
};

const EMPTY_FRAME = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  height: "100%",
  padding: "1.5rem",
  boxSizing: "border-box",
  fontFamily: "var(--font-body)",
  fontSize: "0.95rem",
  color: "var(--color-text-secondary)",
  textAlign: "center",
};

function ItemPage() {
  const { pieceIndex } = useParams();
  const navigate = useNavigate();

  const index = Number(pieceIndex);

  /* Info comes from GET /item/:itemId and the pictures from
     GET /itemGallery/getGallery/:itemId — the route param doubles as the
     item id the backend expects. */
  const [item, setItem] = useState(null);
  const [pictures, setPictures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [current, setCurrent] = useState(0);
  /* Bumped whenever a fresh countdown should start (advance, manual pick,
     resume after a hover pause) — also keys the progress-bar animation. */
  const [cycle, setCycle] = useState(0);

  /* Fetch both endpoints together whenever the piece route changes, and
     reset the slideshow for the new piece. */
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);
    setItem(null);
    setPictures([]);
    setCurrent(0);
    setCycle((c) => c + 1);
    window.scrollTo(0, 0);

    Promise.all([
      API.get(`/item/${pieceIndex}`),
      API.get(`/gallery/item/${pieceIndex}`),
    ])
      .then(([itemResponse, galleryResponse]) => {
        if (cancelled) return;

        const loadedItem = itemResponse.data;
        if (!loadedItem || !loadedItem.id) {
          setError("This piece could not be found.");
          return;
        }

        const galleryPictures = (galleryResponse.data.images || [])
          .map((image) => image.image_url)
          .filter(Boolean);
          console.log(galleryPictures);
        setItem(loadedItem);
      
        /* An empty gallery still deserves a picture — the item logo stands in. */
        setPictures(
          galleryPictures.length > 0
            ? galleryPictures
            : loadedItem.logo_url
              ? [loadedItem.logo_url]
              : [],
        );
      })
      .catch((requestError) => {
        if (cancelled) return;
        console.error("Error fetching item details:", requestError);
        setError("We could not load this piece right now. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pieceIndex]);

  const count = pictures.length;
  /* Kept inside [0, count) even if the picture list shrinks between loads. */
  const activeIndex = count > 0 ? ((current % count) + count) % count : 0;
  const picture = count > 0 ? pictures[activeIndex] : null;

  /* Auto-advance. The timer only runs while there is more than one view, so
     the frozen progress bar and the countdown always agree. */
  useEffect(() => {
    if (count < 2) return undefined;

    const timerId = window.setTimeout(() => {
      setCurrent((prev) => (prev + 1) % count);
      setCycle((c) => c + 1);
    }, SLIDE_MS);

    return () => window.clearTimeout(timerId);
  }, [cycle, count]);

  /* Left/right arrow keys step through the views. */
  useEffect(() => {
    if (count < 2) return undefined;

    const handleKey = (event) => {
      if (event.key === "ArrowRight") {
        setCurrent((prev) => (prev + 1) % count);
        setCycle((c) => c + 1);
      } else if (event.key === "ArrowLeft") {
        setCurrent((prev) => (prev - 1 + count) % count);
        setCycle((c) => c + 1);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [count]);

  const goTo = (target) => {
    if (count < 1) return;
    setCurrent(((target % count) + count) % count);
    setCycle((c) => c + 1);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  /* A picture that fails to load falls back to the item logo instead of
     leaving a broken frame. */
  const handleImageError = (event, fallbackSrc) => {
    const img = event.currentTarget;
    if (img.dataset.fallback === "1" || !fallbackSrc) return;
    img.dataset.fallback = "1";
    img.src = fallbackSrc;
  };

  const touchStartX = useRef(0);
const touchEndX = useRef(0);

const handleTouchStart = (e) => {
  touchStartX.current = e.touches[0].clientX;
};

const handleTouchEnd = (e) => {
  touchEndX.current = e.changedTouches[0].clientX;

  const difference = touchStartX.current - touchEndX.current;

  // Ignore small movements
  if (Math.abs(difference) < 50) return;

  if (difference > 0) {
    // Swipe left → Next image
    goTo(activeIndex + 1);
  } else {
    // Swipe right → Previous image
    goTo(activeIndex - 1);
  }
};

  return (
    <>
   {!loading && item && !error && (
    <>
        <SEO
            title={`${item.name} | Jones Ceramic`}
            description={item.description}
            url={`/item/${item.id}`}
            image={item.logo_url}
            type="product"
        />

        <StructuredData
            data={{
                "@context": "https://schema.org",
                "@type": "Product",

                name: item.name,
                description: item.description,

                image: pictures.length > 0
                    ? pictures
                    : [item.logo_url],

                brand: {
                    "@type": "Brand",
                    name: "Jones Ceramic"
                },

                offers: {
                    "@type": "Offer",
                    url: `https://jonesceramic.com/item/${item.id}`,
                    priceCurrency: "USD",
                    price: item.price,
                    availability: "https://schema.org/InStock"
                }
            }}
        />
    </>
)}
      <div className="item-page">
        {/* Top row: back arrow on the left, enchanted logo on the right */}
        <div className="item-topbar">
          <button type="button" className="item-back" onClick={handleBack}>
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
            <span className="item-back-label">Back</span>
          </button>

          <Link to="/" className="item-logo" aria-label="Jones Ceramic home">
            <span className="item-logo-halo" aria-hidden="true" />
            <span className="item-logo-ring" aria-hidden="true" />
            <img className="item-logo-img" src={logo} alt="Jones Ceramic logo" />
            <span className="item-logo-shine" aria-hidden="true" />
            <span className="item-spark item-spark-1" aria-hidden="true">✦</span>
            <span className="item-spark item-spark-2" aria-hidden="true">✦</span>
            <span className="item-spark item-spark-3" aria-hidden="true">✦</span>
          </Link>
          <CartButton/>
        </div>

        {/* Both APIs are still in flight */}
        {loading && (
          <div style={STATUS_PANEL} role="status" aria-live="polite">
            <p style={STATUS_TITLE}>Loading the piece…</p>
            <p style={STATUS_TEXT}>
              Fetching its details and gallery pictures.
            </p>
          </div>
        )}

        {/* Request failed or the id does not match any item */}
        {!loading && (error || !item) && (
          <div style={STATUS_PANEL} role="alert">
            <p style={STATUS_TITLE}>Piece unavailable</p>
            <p style={STATUS_TEXT}>
              {error || "This piece could not be found."}
            </p>
          </div>
        )}

        {/* Item info + gallery pictures, once both APIs have answered */}
        {!loading && !error && item && (
          <>
            <Reveal className="item-stage">
              {/* Vertical gallery rail: click a view to jump to it */}
              <div className="item-gallery" aria-label="Item gallery">
                {pictures.map((src, viewIndex) => {
                  const active = viewIndex === activeIndex;
                  return (
                    <button
                      key={`${viewIndex}-${src}`}
                      type="button"
                      className={
                        active ? "item-thumb item-thumb-active" : "item-thumb"
                      }
                      onClick={() => goTo(viewIndex)}
                      aria-label={`Show view ${viewIndex + 1} of ${count}`}
                      aria-current={active ? "true" : undefined}
                    >
                      <img
                        src={src}
                        alt=""
                        loading={viewIndex === 0 ? "eager" : "lazy"}
                        onError={(event) =>
                          handleImageError(event, item.logo_url)
                        }
                      />
                      {active && (
                        <span className="item-thumb-pulse" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Vertical countdown bar: fills top → bottom until the next view */}
              <div className="item-progress" aria-hidden="true">
                <span
                  key={cycle}
                  className="item-progress-fill"
                  style={{ animationDuration: `${SLIDE_MS}ms` }}
                />
              </div>

              {/* Big stage: the current view, zooming in on every switch */}
              <div className="item-display">
                <div
  className="item-display-frame"
  onTouchStart={handleTouchStart}
  onTouchEnd={handleTouchEnd}
>
                  {picture ? (
                    <img
                      key={activeIndex}
                      className="item-display-img"
                      src={picture}
                      alt={`${item.name} — view ${activeIndex + 1} of ${count}`}
                      onError={(event) =>
                        handleImageError(event, item.logo_url)
                      }
                    />
                  ) : (
                    <div style={EMPTY_FRAME}>
                      No pictures are available for this piece yet.
                    </div>
                  )}
                  <span className="item-display-sheen" aria-hidden="true" />

                  {count > 1 && (
                    <>
                      <button
                        type="button"
                        className="item-display-arrow item-display-arrow-left"
                        onClick={() => goTo(activeIndex - 1)}
                        aria-label="Previous view"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="20"
                          height="20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M15 18l-6-6 6-6" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        className="item-display-arrow item-display-arrow-right"
                        onClick={() => goTo(activeIndex + 1)}
                        aria-label="Next view"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="20"
                          height="20"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M9 6l6 6-6 6" />
                        </svg>
                      </button>
                    </>
                  )}

                  {count > 0 && (
                    <span className="item-display-counter" aria-hidden="true">
                      {pad(activeIndex + 1)}{" "}
                      <span className="item-display-counter-sep">/</span>{" "}
                      {pad(count)}
                    </span>
                  )}
                </div>
              </div>

              {/* Piece name — sits to the right of the display image */}
              <div className="item-info">
                <p className="item-info-eyebrow">The piece</p>
                <h1 className="item-info-name">{item.name}</h1>
                <span className="item-info-rule" aria-hidden="true" />
                <p className="item-info-note">
                  Handmade by Georgette Kassih — photographed in the studio, one
                  view at a time.
                </p>
                <p className="item-info-index">
                  Piece No. {pad(item.id || index + 1)}
                  {count > 0 && (
                    <>
                      {" "}
                      · {pad(count)} {count === 1 ? "view" : "views"}
                    </>
                  )}
                </p>
                    <AddToCartButton itemId={item.id} />
              </div>
            </Reveal>

            {/* Description along the bottom */}
            <Reveal className="item-about">
              <p className="item-about-eyebrow">Description</p>
              <p className="item-about-lead">
                {item.description ||
                  "A handmade piece from the current studio rotation."}
              </p>
              <p className="item-about-text">
                Part of the current studio rotation — each piece is thrown,
                trimmed and glazed by hand, so small variations in tone and
                texture are part of the character. Use the gallery on the left
                to browse every view; the show advances on its own every few
                seconds.
              </p>
            </Reveal>
          </>
        )}
      </div>

      <Footer />
    </>
  );
}

export default ItemPage;




