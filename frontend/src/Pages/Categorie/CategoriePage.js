import API from "../../apiConfig.js";
import { useEffect, useState } from "react";

import Header from "../../components/Header/Header";
import PageHolder from "../../components/PageHolder/PageHolder";
import SideBar from "../../components/SideBar/Sidebar.js"
import CategorieHolder from "../../components/CategorieHolder/CategorieHolder";
import Reveal from "../../components/Reveal/Reveal";
import Footer from "../../components/Footer/Footer";
import "./CategoriePage.css";
import StructuredData from "../../SEO/StructuredData.jsx";
import SEO from "../../SEO/SEO.jsx";
/* The category endpoint returns raw rows (logo_path is only a file name);
   the static mount that serves those files lives at /categoryLogos. Build
   the absolute URL from the API origin so the card can show the picture. */
const STATIC_ORIGIN = API.defaults.baseURL.replace(/\/jonesCeramic\/?$/, "");
const categoryImage = (logoPath) =>
  logoPath ? `${STATIC_ORIGIN}/categoryLogos/${logoPath}` : null;

/* Categories page: fetch every category and show it as a grid of
   CategorieHolder cards; clicking one goes to that category's ItemsPage. */
function CategoriePage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    API.get("/category")
      .then((res) => {
        setCategories(res.data);
      })
      .catch((err) => {
        console.log("Error fetch cat API :", err);
        setError("We could not load the categories right now.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <>
      <SEO
        title="Jones Ceramic | Categories"
        description="Explore our vast homemade art option."
        url="/ItemsPage"
        lang="en"
      />
      <StructuredData
    data={{
        "@context": "https://schema.org",
        "@type": "Organization",

        name: "Jones Ceramic | Categories",
        url: "https://jonesceramic.com/ItemsPage",

        logo: "https://jonesceramic.com/SEOLogo.webp",

        description:
            "Explore our vast homemade art option.",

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
            <p className="items-page-eyebrow">The full catalog</p>
            <h1 className="items-page-title">Categories</h1>
            <p className="items-page-sub">
             Explore an endless collection of handmade houseware, each piece brought to life with a brushstroke of pure artistry.
            </p>
          </Reveal>

          {loading && <p className="cat-status">Loading categories…</p>}
          {error && <p className="cat-status cat-status-error">{error}</p>}
          {!loading && !error && categories.length === 0 && (
            <p className="cat-status">No categories to show yet.</p>
          )}

          <div className="items-page-grid">
            {categories.map((category, index) => (
              <Reveal
                key={category.id ?? `${category.name}-${index}`}
                className="items-page-cell"
                delay={(index % 4) * 90}
              >
                <CategorieHolder
                  src={categoryImage(category.logo_path)}
                  name={category.name}
                  desc={category.description}
                  id={category.id}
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

export default CategoriePage;
