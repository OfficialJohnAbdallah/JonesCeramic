import API from "../../apiConfig.js";
import { useEffect, useState } from "react"; 

import Header from "../../components/Header/Header";
import PageHolder from "../../components/PageHolder/PageHolder";
import SideBar from "../../components/SideBar/SideBar";
import Item from "../../components/Item/ItemComp";
import Reveal from "../../components/Reveal/Reveal";
import Footer from "../../components/Footer/Footer";
import PIECES from "../../data/pieces";
import "./CategoriePage.css";

/* Collections page: the full catalog as a staggered-reveal grid */
function ItemPage() {
  
  const [categories, setCategories] = useState([]);

  useEffect(()=>{
      API.get("/category")
      .then((data)=>{
        setCategories(data.data);        
      })
      .catch((error)=>{
        console.log("Error fetch cat API :", error);
      })

  },[])
  return (
    <>
      <Header />
      <PageHolder>
        <div className="items-page">
          <SideBar />

          <Reveal className="items-page-head">
            <p className="items-page-eyebrow">The full catalog</p>
            <h1 className="items-page-title">Categories</h1>
            <p className="items-page-sub">
              Tableware, vases and objects from the current studio rotation 
            </p>
          </Reveal>

          <div className="items-page-grid">
            {categories.map((piece, index) => (
              <Reveal
                key={`${piece.name}-${index}`}
                className="items-page-cell"
                delay={(index % 4) * 90}
              >
                <Item src={piece.src} name={piece.name} desc={piece.desc} index={index} />
              </Reveal>
            ))}
          </div>
        </div>

        <Footer />
      </PageHolder>
    </>
  );
}

export default ItemPage;