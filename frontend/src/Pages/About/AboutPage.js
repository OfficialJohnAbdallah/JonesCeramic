import { useEffect, useState } from "react";
import API from "../../apiConfig.js";
import Header from "../../components/Header/Header.js";
import Footer from "../../components/Footer/Footer.js";
import PageHolder from "../../components/PageHolder/PageHolder.js";
import SideBar from "../../components/SideBar/Sidebar.js";
import "./AboutPage.css";
import image from "../../Images/about_georgette.webp"
import SEO from "../../SEO/SEO.jsx";
import StructuredData from "../../SEO/StructuredData.jsx";
function AboutPage() {    
  return (
    <>
    <SEO
        title="Jones Ceramic | Georgette"
        description="Meet our humble Leader, Georgette Kassih"
        url="/AboutGeorgette"
        lang="en"
      />
       <StructuredData
      data={{
        "@context": "https://schema.org",
        "@type": "Organization",

        name: "Jones Ceramic | Georgette Kassih",
        url: "https://jonesceramic.com/AboutGeorgette",

        logo: "https://jonesceramic.com/SEOLogo.webp",

        description:
            "Meet our humble Leader, Georgette Kassih.",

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
          <div className="about-layout">
            <div className="about-image-wrap">
              <img
                src={image}
                alt="Georgette Kassih"
                className="about-image"
              />
            </div>
            <div className="about-text-wrap">
            <p className="about-text">
  Georgette Kassih is no stranger to the world of art.<br />
  Her talent was recognised at an early age by her teachers.<br />
  What began as a desire to outperform her classmates soon revealed something extraordinary: a artistic gift.<br /><br />

  She continued to develop her abilities, attending art schools across Lebanon, where her talent quickly set her apart. Yet, she initially pursued art as a passion rather than a profession.<br /><br />

  That changed when a serious crisis struck her family, pushing her to turn her talent into a livelihood.<br />
  And so, <strong>Jones Ceramic</strong> was born — a business with over 12 years of history.<br /><br />

  <strong>Jones Ceramic</strong> is more than art; it is a way of expressing emotions and telling stories through a single brushstroke.
</p>
            </div>
          </div>
        </div>
        <Footer />
      </PageHolder>
      
    </>
  );
}
export default AboutPage;
