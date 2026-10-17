import { NavLink } from "react-router-dom";
import "./SideBar.css";

function SideBar() {
    return (
        <nav className="sidebar">
            <NavLink to="/" end className="nav-link">
                Home
            </NavLink>
            <NavLink to="/ItemsPage" className="nav-link">
                Categories  
            </NavLink>
             <NavLink to="/Bundles" className="nav-link">
                Bundles  
            </NavLink>
              <NavLink to="/CustomItem" className="nav-link">
                Customize Your Item  
            </NavLink>
            <NavLink to="/AboutGeorgette" className="nav-link">
                About Georgette
            </NavLink>
        </nav>
    );
}

export default SideBar;
