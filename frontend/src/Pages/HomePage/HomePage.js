import Header from "../../components/Header/Header";
import PageHolder from "../../components/PageHolder/PageHolder";
import SideBar from "../../components/SideBar/SideBar";
import ItemsHolder from "../../components/ItemHolder/ItemHolderCom";
import Item from "../../components/Item/ItemComp";
import caraf from "../../Images/caraf_fnejin.jpeg"
import square from "../../Images/square_plate.jpeg"
import fnejin from "../../Images/fnjin6.jpeg"
import mug from "../../Images/mug.jpeg"
import square4 from "../../Images/sqaure4.jpeg"
import tecila from "../../Images/tekila.jpeg"
import arac from "../../Images/arac.jpeg"
import wisk from "../../Images/wsikey.jpeg"
import "./HomePage.css";

function HomePage() {
    return (
        <>
            {/* Full-width site header sits behind the page */}
            <Header />

            {/* Page container: rounded top edges overlap the header */}
            <PageHolder>
                <div className="home-page">
                    {/* Horizontal page routing nav */}
                    <SideBar />

                    {/* Item showcase: 1 row collapsed, expands on arrow press */}
                    <ItemsHolder title="What's new">
                        <Item src={caraf} name="Artistic Shirt" desc="A handmade artistic shirt" />
                        <Item src={square} name="Ceramic Vase" desc="A hand-painted decorative vase" />
                        <Item src={fnejin} name="Dinner Plate" desc="An elegant glazed dinner plate" />
                        <Item src={mug} name="Tea Cup" desc="A delicate porcelain tea cup" />
                        <Item src={square4} name="Wall Decor" desc="A unique decorative wall piece" />
                        <Item src={tecila} name="Serving Bowl" desc="A large family serving bowl" />
                        <Item src={arac} name="Candle Holder" desc="A sculpted ceramic candle holder" />
                        <Item src={wisk} name="Picture Frame" desc="A handcrafted ceramic frame" />
                    </ItemsHolder>

                    <ItemsHolder title="Sales">
                        <Item src={caraf} name="Artistic Shirt" desc="A handmade artistic shirt" />
                        <Item src={square} name="Ceramic Vase" desc="A hand-painted decorative vase" />
                        <Item src={fnejin} name="Dinner Plate" desc="An elegant glazed dinner plate" />
                        <Item src={mug} name="Tea Cup" desc="A delicate porcelain tea cup" />
                        <Item src={square4} name="Wall Decor" desc="A unique decorative wall piece" />
                        <Item src={tecila} name="Serving Bowl" desc="A large family serving bowl" />
                        <Item src={arac} name="Candle Holder" desc="A sculpted ceramic candle holder" />
                        <Item src={wisk} name="Picture Frame" desc="A handcrafted ceramic frame" />
                    </ItemsHolder>
                </div>
            </PageHolder>
        </>
    );
}

export default HomePage;
