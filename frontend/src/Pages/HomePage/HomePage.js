import { useEffect, useState } from "react";
import API from "../../apiConfig.js";
import SEO from "../../SEO/SEO.jsx";
import Header from "../../components/Header/Header";
import PageHolder from "../../components/PageHolder/PageHolder";
import SideBar from "../../components/SideBar/Sidebar.js";
import SlideShow from "../../components/SlideShow/SlideShow";
import Item from "../../components/Item/ItemComp";
import Reveal from "../../components/Reveal/Reveal";
import Footer from "../../components/Footer/Footer";
import StructuredData from "../../SEO/StructuredData.jsx";
import itemsBackground from "../../Images/backgroundTiny.webp";
import twinkle from "../../Images/TSB.webp";
import automne from "../../Images/rain.webp";
import whatsnew from "../../Images/whatsnewcat.gif";

import "./HomePage.css";

function HomePage() {
  const [onSale, setOnSale] = useState([]);
  const [popular, setPop] = useState([]);
  const [newItems, setNewItems] = useState([]);
  useEffect(() => {
    API.get("/item/getByState/2")
      .then((response) => {
        setOnSale(response.data);
      })
      .catch((error) => {
        console.error("Error fetching items:", error);
      });
    API.get("/item/getByState/3")
      .then((response) => {
        setPop(response.data);
      })
      .catch((error) => {
        console.error("Error fetching items:", error);
      });
    API.get("/item/newItems")
      .then((response) => {
        setNewItems(response.data);
      })
      .catch((error) => {
        console.error("Error fetching items:", error);
      });
  }, []);

  return (
    <>
      <SEO
        title="Jones Ceramic | Handmade Art"
        description="Discover handmade ceramics by Jones Ceramic in Lebanon. Explore artistic porcelain coffee cups, ceramic tableware, decorative vases, unique gifts and handcrafted home accessories by Georgette Kassih."
        url="/"
        lang="en"
      />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": "https://jonesceramic.com/#organization",
              name: "Jones Ceramic",
              url: "https://jonesceramic.com/",
              logo: "https://jonesceramic.com/SEOLogo.webp",
              description:
                "Jones Ceramic is a Lebanese handmade ceramics brand creating artistic ceramic tableware, porcelain coffee cups, decorative vases, unique gifts and home accessories.",
              founder: {
                "@type": "Person",
                name: "Georgette Kassih",
              },
              areaServed: {
                "@type": "Country",
                name: "Lebanon",
              },
            },
            {
              "@type": "WebSite",
              "@id": "https://jonesceramic.com/#website",
              url: "https://jonesceramic.com/",
              name: "Jones Ceramic",
              description:
                "Discover handmade ceramic tableware, porcelain cups, vases and decorative art by Jones Ceramic.",
              publisher: {
                "@id": "https://jonesceramic.com/#organization",
              },
              inLanguage: "en",
            },
          ],
        }}
      />

      <Header />

      <PageHolder>
        <div className="home-page">
          <SideBar />

          <Reveal className="home-hero">
            <p className="home-hero-eyebrow">
              100% Handmade, Homemade and from the heart by Georgette Kassih
            </p>

            <h1 className="home-hero-title">
              Handmade Ceramics, Porcelain Tableware and Artistic Home Decor
            </h1>

            <p className="home-hero-sub">
              Discover unique handmade ceramic cups, tableware, decorative vases
              and artistic home accessories, carefully crafted by Georgette
              Kassih in Lebanon.
            </p>
          </Reveal>

          <div id="seasonal-edit" className="home-section-anchor">
            <Reveal className="home-section">
              <SlideShow
                title="Winter Sale"
                eyebrow="Seasonal offer"
                backgroundImage={itemsBackground}
                titleBackgroundImage={automne}
              >
                {onSale.map((piece, index) => (
                  <Item
                    key={piece.id}
                    src={piece.logo_url}
                    name={piece.name}
                    desc={piece.desc}
                    price={piece.price}
                    index={piece.id}
                  />
                ))}
              </SlideShow>
            </Reveal>
          </div>

          <Reveal className="home-section">
            <SlideShow
              title="Most Popular"
              eyebrow="Loved by customers"
              backgroundImage={itemsBackground}
              titleBackgroundImage={twinkle}
            >
              {popular.map((piece, index) => (
                <Item
                  key={piece.id}
                  src={piece.logo_url}
                  name={piece.name}
                  desc={piece.desc}
                  price={piece.price}
                  index={piece.id}
                />
              ))}
            </SlideShow>
          </Reveal>

          <Reveal className="home-section">
            <SlideShow
              title="What's New?"
              eyebrow="Freshly Made"
              backgroundImage={itemsBackground}
              titleBackgroundImage={whatsnew}
            >
              {newItems.map((piece, index) => (
                <Item
                  key={piece.id}
                  src={piece.logo_url}
                  name={piece.name}
                  desc={piece.desc}
                  price={piece.price}
                  index={piece.id}
                />
              ))}
            </SlideShow>
          </Reveal>
        </div>

        <Footer />
      </PageHolder>
    </>
  );
}

export default HomePage;
