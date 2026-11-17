import API from "../../apiConfig.js";
import { useEffect, useState } from "react";
import SEO from "../../SEO/SEO.jsx";
import Header from "../../components/Header/Header";
import PageHolder from "../../components/PageHolder/PageHolder";
import SideBar from "../../components/SideBar/Sidebar.js"
import BundleHolder from "../../components/bundleHodler/bundleHolder";
import Reveal from "../../components/Reveal/Reveal";
import Footer from "../../components/Footer/Footer";
import "./BundlesPage.css";
import StructuredData from "../../SEO/StructuredData.jsx";
/* The bundle endpoint returns raw rows (logo_path is only a file name);
   the static mount that serves those files lives at /bundleLogos. Build
   the absolute URL from the API origin so the card can show the picture. */

const bundleImage = (logoPath) => {
  if (!logoPath) return null;

  return `${API.defaults.baseURL.replace(/\/jonesCeramic\/?$/, "")}/bundleLogos/${logoPath}`;
};


/* Bundles page: fetch every bundle and show it as a grid of BundleHolder
   cards; clicking one opens that bundle's own page. Same shape as the
   categories page, but populated from /bundle/ and styled with the more
   magical enchanted-vault bundle cards. */
function BundlesPage() {
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    API.get("/bundle/")
      .then((res) => {
        setBundles(res.data);
      })
      .catch((err) => {
        console.log("Error fetch bundle API :", err);
        setError("We could not load the bundles right now.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <>
    
      <SEO
        title="Jones Ceramic | Bundles"
        description="Explore Bundles that combines artistic items from the same family"
        url="/Bundles"
        lang="en"
      />
      <StructuredData
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",

        name: "Jones Ceramic | Bundles",
        url: "https://jonesceramic.com/Bundles",

        logo: "https://jonesceramic.com/SEOLogo.webp",

        description:
            "Explore Bundles that combines artistic items from the same family",

        founder: {
            "@type": "Person",
            name: "Georgette Kassih"
        },

        sameAs: [
            // Add your official social media URLs here
        ]
    }}
/>
      <Header />
      <PageHolder>
        <div className="home-page">
          <SideBar />

          <Reveal className="items-page-head">
            <p className="items-page-eyebrow">Enchanted sets</p>
            <h1 className="items-page-title">Bundles</h1>
            <p className="items-page-sub">
              Hand-picked studio pieces, boxed together as magical sets
            </p>
          </Reveal>

          {loading && <p className="cat-status">Conjuring bundles…</p>}
          {error && <p className="cat-status cat-status-error">{error}</p>}
          {!loading && !error && bundles.length === 0 && (
            <p className="cat-status">No bundles to show yet.</p>
          )}

          <div className="items-page-grid">
            {bundles.map((bundle, index) => (
              <Reveal
                key={bundle.id ?? `${bundle.name}-${index}`}
                className="items-page-cell"
                delay={(index % 4) * 90}
              >
                <BundleHolder
                  id={bundle.id}
                  name={bundle.name}
                  description={bundle.description}
                  picture={bundleImage(bundle.logo_path) ?? bundle.logo_url}
                  itemCount={bundle.itemCount ?? 0}
                />
              </Reveal>
            ))}
          </div>
        </div>

        <Footer />
      </PageHolder>
    </>
  );
}

export default BundlesPage;