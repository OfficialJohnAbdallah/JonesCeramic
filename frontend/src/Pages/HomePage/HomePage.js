import Header from "../../components/Header/Header";
import PageHolder from "../../components/PageHolder/PageHolder";
import SideBar from "../../components/SideBar/SideBar";
import SlideShow from "../../components/SlideShow/SlideShow";
import Item from "../../components/Item/ItemComp";

import caraf from "../../Images/caraf_fnejin.webp";
import square from "../../Images/square_plate.webp";
import fnejin from "../../Images/fnjin6.webp";
import mug from "../../Images/mug.webp";
import square4 from "../../Images/sqaure4.webp";
import tecila from "../../Images/tekila.webp";
import arac from "../../Images/arac.webp";
import wisk from "../../Images/wsikey.webp";
import itemsBackground from "../../Images/backgroundTiny.webp";
import twinkle from "../../Images/TSB.webp";
import automne from "../../Images/automngif.webp";
import "./HomePage.css";

function HomePage() {
  return (
  <>
      <Header />
      <PageHolder>
        <div className="home-page">
          <div style={{ marginTop: -60 }}></div>
          <SideBar />
          <SlideShow title="Automne Sale" backgroundImage={itemsBackground} titleBackgroundImage= {automne}>
            <Item
              src={caraf}
              name="Artistic Shirt"
              desc="A handmade artistic shirt"/>
            <Item
              src={square}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
            <Item
              src={fnejin}
              name="Dinner Plate"
              desc="An elegant glazed dinner plate"
            />
            <Item
              src={mug}
              name="Tea Cup"
              desc="A delicate porcelain tea cup"
            />
            <Item
              src={arac}
              name="Candle Holder"
              desc="A sculpted ceramic candle holder"
            />
            <Item
              src={tecila}
              name="Serving Bowl"
              desc="A large family serving bowl"
            />
             <Item
              src={square4}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
             <Item
              src={wisk}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
               <Item
              src={wisk}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
               <Item
              src={wisk}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
            
          </SlideShow>
          <SlideShow title="Most Popular" backgroundImage={itemsBackground} titleBackgroundImage={twinkle}>
             <Item
              src={caraf}
              name="Artistic Shirt"
              desc="A handmade artistic shirt"/>
            <Item
              src={square}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
            <Item
              src={fnejin}
              name="Dinner Plate"
              desc="An elegant glazed dinner plate"
            />
            <Item
              src={mug}
              name="Tea Cup"
              desc="A delicate porcelain tea cup"
            />
            <Item
              src={arac}
              name="Candle Holder"
              desc="A sculpted ceramic candle holder"
            />
            <Item
              src={tecila}
              name="Serving Bowl"
              desc="A large family serving bowl"
            />
             <Item
              src={square4}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
             <Item
              src={wisk}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
               <Item
              src={wisk}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
               <Item
              src={wisk}
              name="Ceramic Vase"
              desc="A hand-painted decorative vase"
            />
          </SlideShow>
        </div>
      </PageHolder>
    </>
  );
}

export default HomePage;
