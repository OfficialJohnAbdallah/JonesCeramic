import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";  
import Reveal from "../../components/Reveal/Reveal";
import Footer from "../../components/Footer/Footer";
import PIECES from "../../data/pieces";
import logo from "../../Images/Logo.webp";
import "./ItemPage.css";

/* Each gallery view holds for 5 seconds before the show moves on — the
   vertical progress bar on the side gallery fills over the same span. */
const SLIDE_MS = 5000;

/* The catalog stores a single photo per piece for now, so the gallery is
   padded with this many placeholder views (real multi-shot photography
   can replace them later). */
const DUMMY_VIEWS = 4;

const pad = (number) => String(number).padStart(2, "0");

/* The piece's real photo first, then the placeholder views for this piece. */
function buildGallery(piece, pieceIndex) {
  const dummies = Array.from(
    { length: DUMMY_VIEWS },
    (_, i) =>
      `https://picsum.photos/seed/jones-ceramic-${pieceIndex}-${i + 1}/900/1100`,
  );
  return [piece.src, ...dummies];
}

/* Piece page: back arrow + enchanted logo up top, a vertical gallery rail
   with a vertical countdown bar beside it, the big auto-advancing image
   stage, the piece name on the right and the description along the bottom. */
function ItemPage() {
  const { pieceIndex } = useParams();
  const navigate = useNavigate();

  const index = Number(pieceIndex);
  const valid = Number.isInteger(index) && index >= 0 && index < PIECES.length;
  const piece = valid ? PIECES[index] : null;

  const gallery = useMemo(
    () => (valid ? buildGallery(PIECES[index], index) : []),
    [index, valid],
  );
  const count = gallery.length;

  const [current, setCurrent] = useState(0);
  /* Bumped whenever a fresh countdown should start (advance, manual pick,
     resume after a hover pause) — also keys the progress-bar animation. */
  const [cycle, setCycle] = useState(0);
  

  /* Reset when a different piece is opened on an already-mounted route. */
  useEffect(() => {
    setCurrent(0);
    setCycle((c) => c + 1);
    window.scrollTo(0, 0);
  }, [pieceIndex]);

  /* Auto-advance. The timer only runs while the stage is not hovered, so
     the frozen progress bar and the countdown always agree. */
  useEffect(() => {
    if (count < 2 ) return undefined;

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

  if (!valid) {
    return <Navigate to="/" replace />;
  }

  const goTo = (target) => {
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

  /* A placeholder that fails to load falls back to the piece's real photo
     instead of leaving a broken frame. */
  const handleImageError = (event, fallbackSrc) => {
    const img = event.currentTarget;
    if (img.dataset.fallback === "1" || !fallbackSrc) return;
    img.dataset.fallback = "1";
    img.src = fallbackSrc;
  };

  return (
    <>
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
          </div>

          <Reveal className="item-stage">
            {/* Vertical gallery rail: click a view to jump to it */}
            <div className="item-gallery" aria-label="Item gallery">
              {gallery.map((src, viewIndex) => {
                const active = viewIndex === current;
                return (
                  <button
                    key={src}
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
                      onError={(event) => handleImageError(event, piece.src)}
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

                style={{ animationDuration: `${SLIDE_MS}ms` }}
              />
            </div>

            {/* Big stage: the current view, zooming in on every switch */}
            <div
              className="item-display"
              
            >
              <div className="item-display-frame">
                <img
                  key={current}
                  className="item-display-img"
                  src={gallery[current]}
                  alt={`${piece.name} — view ${current + 1} of ${count}`}
                  onError={(event) => handleImageError(event, piece.src)}
                />
                <span className="item-display-sheen" aria-hidden="true" />

                {count > 1 && (
                  <>
                    <button
                      type="button"
                      className="item-display-arrow item-display-arrow-left"
                      onClick={() => goTo(current - 1)}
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
                      onClick={() => goTo(current + 1)}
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

                <span className="item-display-counter" aria-hidden="true">
                  {pad(current + 1)}{" "}
                  <span className="item-display-counter-sep">/</span>{" "}
                  {pad(count)}
                </span>
              </div>
            </div>

            {/* Piece name — sits to the right of the display image */}
            <div className="item-info">
              <p className="item-info-eyebrow">The piece</p>
              <h1 className="item-info-name">{piece.name}</h1>
              <span className="item-info-rule" aria-hidden="true" />
              <p className="item-info-note">
                Handmade by Georgette Kassih — photographed in the studio, one
                view at a time.
              </p>
              <p className="item-info-index">
                Piece {pad(index + 1)} of {pad(PIECES.length)}
              </p>
            </div>
          </Reveal>

          {/* Description along the bottom */}
          <Reveal className="item-about">
            <p className="item-about-eyebrow">Description</p>
            <p className="item-about-lead">{piece.desc}</p>
            <p className="item-about-text">
              Part of the current studio rotation — each piece is thrown,
              trimmed and glazed by hand, so small variations in tone and
              texture are part of the character. Use the gallery on the left to
              browse every view; the show advances on its own every few seconds.
            </p>
          </Reveal>

        </div>

        <Footer />
    </>
  );
}

export default ItemPage;
