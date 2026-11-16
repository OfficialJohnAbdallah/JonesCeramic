import { useEffect, useState, useRef  } from "react";
import API from "../../apiConfig";
import { useParams, Link } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import ItemComp from "../../components/Item/ItemComp";
import Reveal from "../../components/Reveal/Reveal";
import "./bundle.css";
import logo from "../../Images/Logo.webp";
const SLIDE_MS = 5000;

const pad = (number) => String(number).padStart(2, "0");

function BundlePage() {
  const { bundleId } = useParams();
  const id = Number(bundleId);

  const [bundle, setBundle] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [items, setItems] = useState([]);
  const [current, setCurrent] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);
    setBundle(null);
    setGallery([]);
    setItems([]);
    setCurrent(0);
    setCycle((c) => c + 1);
    window.scrollTo(0, 0);

    Promise.all([
      API.get("/bundle/"),
      API.get(`/gallery/bundle/${bundleId}`),
      API.get(`/item/bundle/${bundleId}`),
    ])
      .then(([bundlesResponse, galleryResponse, itemsResponse]) => {
        if (cancelled) return;

        const allBundles = bundlesResponse.data || [];
        const found = allBundles.find((b) => Number(b.id) === id);

        if (!found) {
          setError("This bundle could not be found.");
          setLoading(false);
          return;
        }

        setBundle(found);

        const pictures = (galleryResponse.data.images || [])
          .map((image) => image.image_url)
          .filter(Boolean);
        setGallery(
          pictures.length > 0
            ? pictures
            : found.logo_url
            ? [found.logo_url]
            : []
        );

        setItems(itemsResponse.data || []);
        setLoading(false);
      })
      .catch((requestError) => {
        if (cancelled) return;
        console.error("Error loading bundle:", requestError);
        setError("We could not load this bundle right now. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bundleId, id]);

  const count = gallery.length;
  const activeIndex = count > 0 ? ((current % count) + count) % count : 0;
  const picture = count > 0 ? gallery[activeIndex] : null;

  /* Auto-advance the gallery view every SLIDE_MS. */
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
      window.history.back();
    } else {
      window.location.href = "/Bundles";
    }
  };

  /* A picture that fails to load falls back to the bundle logo. */
  const handleImageError = (event, fallbackSrc) => {
    const img = event.currentTarget;
    if (img.dataset.fallback === "1" || !fallbackSrc) return;
    img.dataset.fallback = "1";
    img.src = fallbackSrc;
  };
const touchStartX = useRef(0);

const handleTouchStart = (e) => {
  touchStartX.current = e.touches[0].clientX;
};

const handleTouchEnd = (e) => {
  const touchEndX = e.changedTouches[0].clientX;
  const difference = touchStartX.current - touchEndX;

  if (Math.abs(difference) < 50) return;

  if (difference > 0) {
    // Swipe left → Next image
    goTo(activeIndex + 1);
  } else {
    // Swipe right → Previous image
    goTo(activeIndex - 1);
  }
};
  if (loading) {
    return (
      <>
        <div className="bundle-page">
          <p className="bundle-status">Conjuring the bundle…</p>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <div className="bundle-page">
          <p className="bundle-status bundle-status-error">{error}</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <div className="home-page">
        <div className="bundle-topbar">
          <button type="button" className="bundle-back" onClick={handleBack}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
            <span className="bundle-back-label">Back</span>
          </button>
          <Link to="/Bundles" className="bundle-logo" aria-label="Jones Ceramic home">
            <span className="bundle-logo-halo" aria-hidden="true" />
            <span className="bundle-logo-ring" aria-hidden="true" />
            {/* Use the bundle's own logo if available, otherwise the default logo */}
             <Link to="/" className="item-logo" aria-label="Jones Ceramic home">
                        <span className="item-logo-halo" aria-hidden="true" />
                        <span className="item-logo-ring" aria-hidden="true" />
                        <img className="item-logo-img" src={logo} alt="Jones Ceramic logo" />
                        <span className="item-logo-shine" aria-hidden="true" />
                        <span className="item-spark item-spark-1" aria-hidden="true">✦</span>
                        <span className="item-spark item-spark-2" aria-hidden="true">✦</span>
                        <span className="item-spark item-spark-3" aria-hidden="true">✦</span>
                      </Link>
            <span className="bundle-spark bundle-spark-1" aria-hidden="true">✦</span>
            <span className="bundle-spark bundle-spark-2" aria-hidden="true">✦</span>
            <span className="bundle-spark bundle-spark-3" aria-hidden="true">✦</span>
          </Link>
        </div>

        {!loading && (error || !bundle) && (
          <div className="bundle-status-panel">
            <p className="bundle-status-title">Bundle unavailable</p>
            <p className="bundle-status-text">
              {error || "This bundle could not be found."}
            </p>
          </div>
        )}

        {!loading && !error && bundle && (
          <>
            <Reveal className="bundle-stage">
              <div className="bundle-gallery" aria-label="Bundle gallery">
                {gallery.map((src, viewIndex) => {
                  const active = viewIndex === activeIndex;
                  return (
                    <button
                      key={`${viewIndex}-${src}`}
                      type="button"
                      className={active ? "bundle-thumb bundle-thumb-active" : "bundle-thumb"}
                      onClick={() => goTo(viewIndex)}
                      aria-label={`Show view ${viewIndex + 1} of ${count}`}
                      aria-current={active ? "true" : undefined}
                    >
                      <img src={src} alt="" loading={viewIndex === 0 ? "eager" : "lazy"} onError={(event) => handleImageError(event, bundle.logo_url)} />
                      {active && <span className="bundle-thumb-pulse" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              <div className="bundle-progress" aria-hidden="true">
                <span key={cycle} className="bundle-progress-fill" style={{ animationDuration: `${SLIDE_MS}ms` }} />
              </div>
              <div className="bundle-display">
               <div
  className="bundle-display-frame"
  onTouchStart={handleTouchStart}
  onTouchEnd={handleTouchEnd}
>
                  {picture ? (
                    <img key={activeIndex} className="bundle-display-img" src={picture} alt={`${bundle.name} — view ${activeIndex + 1} of ${count}`} onError={(event) => handleImageError(event, bundle.logo_url)} />
                  ) : (
                    <div className="bundle-empty-frame">No pictures are available for this bundle yet.</div>
                  )}
                  <span className="bundle-display-sheen" aria-hidden="true" />
                  {count > 1 && (
                    <>
                      <button type="button" className="bundle-display-arrow bundle-display-arrow-left" onClick={() => goTo(activeIndex - 1)} aria-label="Previous view">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
                      </button>
                      <button type="button" className="bundle-display-arrow bundle-display-arrow-right" onClick={() => goTo(activeIndex + 1)} aria-label="Next view">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                      </button>
                    </>
                  )}
                  {count > 0 && (
                    <span className="bundle-display-counter">{pad(activeIndex + 1)} / {pad(count)}</span>
                  )}
                </div>
              </div>
              <div className="bundle-info">
                <p className="bundle-info-eyebrow">The bundle</p>
                <h1 className="bundle-info-name">{bundle.name}</h1>
                <span className="bundle-info-rule" aria-hidden="true" />
                <p className="bundle-info-note">Curated by Georgette Kassih — photographed in the studio, one view at a time.</p>
                <p className="bundle-info-index">Bundle No. {pad(bundle.id || id)}{count > 0 && (<> · {pad(count)} {count === 1 ? "view" : "views"}</>)}</p>
              </div>
            </Reveal>
            <Reveal className="bundle-about">
              <p className="bundle-about-eyebrow">Description</p>
              <p className="bundle-about-lead">{bundle.description || "A curated selection from the current studio rotation."}</p>
              <p className="bundle-about-text">Part of the current studio rotation — each piece is thrown, trimmed and glazed by hand, so small variations in tone and texture are part of the character. Use the gallery on the left to browse every view; the show advances on its own every few seconds.</p>
            </Reveal>
          </>
        )}
      </div>
      <Reveal className="bundle-section">
        <h2 className="bundle-section-title">Buy separately</h2>
        <div className="bundle-items-grid">
          {items.length > 0 ? (
            items.map((item) => (
              <ItemComp key={item.id} src={item.logo_url} name={item.name} desc={item.description} price={item.price} index={item.id} />
            ))
          ) : (
            <p className="bundle-status">No items in this bundle yet.</p>
          )}
        </div>
      </Reveal>
      <Footer />
    </>
  );
}

export default BundlePage;
