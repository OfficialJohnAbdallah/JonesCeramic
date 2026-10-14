import SideBar from "../../components/SideBar/SideBar";
import "./HomePage.css";
import Item from "../../components/Item/ItemComp";
import Logo from '../../Images/Logo.png';
function HomePage() {
    return (
        <div>
            <SideBar />

            <h1>This is the homepage</h1>

            <p>This is primary:</p>
            <div className="primary"></div>

            <p>This is secondary:</p>
            <div className="secondary"></div>

            <p>This is third:</p>
            <div className="third"></div>
            <Item  src= {Logo}
                   name="Artistic Shirt"
                   desc="A handmade artistic shirt"/>
        </div>
    );
}

export default HomePage;