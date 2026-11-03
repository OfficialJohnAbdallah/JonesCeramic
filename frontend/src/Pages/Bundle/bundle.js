import { useEffect, useState } from "react";
import API from "../../apiConfig";
import { useParams, Link } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import ItemComp from "../../components/Item/ItemComp";
import Reveal from "../../components/Reveal/Reveal";
import logo from "../../Images/Logo.webp";
import "./bundle.css";

/* Bundle detail page.
   - Bundle name + description come from GET /bundle/ (all bundles, then the
     one matching the route id is picked).
   - Gallery pictures come from GET /gallery/bundle/:bundleId.
   - Items to buy separately come from GET /item/bundle/:bundleId.
 */
function BundlePage() {
  const { bundleId } = useParams();
  const id = Number(bundleId);

  const [bundle, setBundle] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);
    setBundle(null);
    setGallery([]);
    setItems([]);
    setCurrentIndex(0);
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
        setGallery(pictures);

        setItems(itemsResponse.data || []);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Error loading bundle page:", err);
        setError("We could not load this bundle right now.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bundleId, id]);

  const currentImage =
    gallery.length > 0 ? gallery[currentIndex] : bundle?.logo_url || null;

  const goTo = (index) => {
    setCurrentIndex((index + gallery.length) % gallery.length);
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
      <div className="bundle-page">
        {/* Enchanted logo centered at the top of the screen */}
        <div className="bundle-logo-wrap">
          <div className="bundle-logo">
            <div className="bundle-logo-halo" aria-hidden="true" />
            <div className="bundle-logo-ring" aria-hidden="true" />
            <img
              src={logo}
              className="bundle-logo-img"
              alt="Jones Ceramic logo"
            />
            <div className="bundle-logo-shine" aria-hidden="true" />
            <span className="bundle-spark bundle-spark-1" aria-hidden="true">
              ✦
            </span>
            <span className="bundle-spark bundle-spark-2" aria-hidden="true">
              ✦
            </span>
            <span className="bundle-spark bundle-spark-3" aria-hidden="true">
              ✦
            </span>
          </div>
        </div>

        <Link to="/Bundles" className="bundle-back">
          ← Back to bundles
        </Link>

        <Reveal className="bundle-hero">
          {/* Name | current gallery picture | description */}
          <div className="bundle-hero-row">
            <div className="bundle-name">
              <h1 className="bundle-name-text">{bundle.name}</h1>
            </div>

            <div className="bundle-media">
              <div className="bundle-display">
                {currentImage ? (
                  <img
                    className="bundle-display-img"
                    src={currentImage}
                    alt={bundle.name}
                  />
                ) : (
                  <div className="bundle-display-empty">No gallery image</div>
                )}
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="bundle-arrow bundle-arrow-left"
                      onClick={() => goTo(currentIndex - 1)}
                      aria-label="Previous view"
                    >
                      <span aria-hidden="true">‹</span>
                    </button>
                    <button
                      type="button"
                      className="bundle-arrow bundle-arrow-right"
                      onClick={() => goTo(currentIndex + 1)}
                      aria-label="Next view"
                    >
                      <span aria-hidden="true">›</span>
                    </button>
                  </>
                )}
                {gallery.length > 0 && (
                  <span className="bundle-counter">
                    {String(currentIndex + 1).padStart(2, "0")} /{" "}
                    {String(gallery.length).padStart(2, "0")}
                  </span>
                )}
              </div>

              {/* List of gallery images beneath the main picture */}
              <div className="bundle-thumbnails">
                {gallery.map((image, index) => (
                  <img
                    key={index}
                    src={image}
                    alt={`${bundle.name} view ${index + 1}`}
                    className={`bundle-thumb${
                      index === currentIndex ? " bundle-thumb-active" : ""
                    }`}
                    onClick={() => setCurrentIndex(index)}
                  />
                ))}
                {gallery.length === 0 && bundle.logo_url && (
                  <img
                    src={bundle.logo_url}
                    alt={bundle.name}
                    className="bundle-thumb bundle-thumb-active"
                  />
                )}
              </div>
            </div>

            <div className="bundle-description">
              <p className="bundle-description-text">
                {bundle.description || "No description available."}
              </p>
            </div>
          </div>
        </Reveal>

        {/* Buy separately section */}
        <Reveal className="bundle-section">
          <h2 className="bundle-section-title">Buy separately</h2>
          <div className="bundle-items-grid">
            {items.length > 0 ? (
              items.map((item) => (
                <ItemComp
                  key={item.id}
                  src={item.logo_url}
                  name={item.name}
                  desc={item.description}
                  price={item.price}
                  index={item.id}
                />
              ))
            ) : (
              <p className="bundle-status">
                No items in this bundle yet.
              </p>
            )}
          </div>
        </Reveal>
      </div>
      <Footer />
    </>
  );
}

export default BundlePage;

