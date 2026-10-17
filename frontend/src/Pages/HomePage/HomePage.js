import Header from "../../components/Header/Header";
import PageHolder from "../../components/PageHolder/PageHolder";
import SideBar from "../../components/SideBar/SideBar";
import SlideShow from "../../components/SlideShow/SlideShow";
import Item from "../../components/Item/ItemComp";
import Reveal from "../../components/Reveal/Reveal";
import Footer from "../../components/Footer/Footer";
import PIECES from "../../data/pieces";

import itemsBackground from "../../Images/backgroundTiny.webp";
import twinkle from "../../Images/TSB.webp";
import automne from "../../Images/automngif.webp";
import "./HomePage.css";

function HomePage() {
  /* Render the shared catalog as slide-show children (keys stay unique) */
  const renderPieces = (prefix) =>
    PIECES.map((piece, index) => (
      <Item
        key={`${prefix}-${index}`}
        src={piece.src}
        name={piece.name}
        desc={piece.desc}
        index={index}
      />
    ));

  return (
    <>
      <Header />
    
      <PageHolder>
        <div className="home-page">
          <SideBar />

          {/* Hero: headline, supporting copy, actions, studio facts */}
          <Reveal className="home-hero">
            <p className="home-hero-eyebrow">
              We Deliver all over Lebanon
            </p>
            <h1 className="home-hero-title">
              {" "}
              Where beauty meets skilled craftsmanship, creating small
              masterpieces for everyday use and occasions.
            </h1>
            <p className="home-hero-sub"></p>
          </Reveal>

          {/* Seasonal edit */}
          <div id="seasonal-edit" className="home-section-anchor">
            <Reveal className="home-section">
              <SlideShow
                title="Automne Sale"
                eyebrow="Seasonal offer"
                backgroundImage={itemsBackground}
                titleBackgroundImage={automne}
              >
                {renderPieces("seasonal")}
              </SlideShow>
            </Reveal>
          </div>

          {/* Best sellers */}
          <Reveal className="home-section">
            <SlideShow
              title="Most Popular"
              eyebrow="Loved by customers"
              backgroundImage={itemsBackground}
              titleBackgroundImage={twinkle}
            >
              {renderPieces("popular")}
            </SlideShow>
          </Reveal>
        </div>

        <Footer />
      </PageHolder>
    </>
  );
}

export default HomePage;
