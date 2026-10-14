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
        </nav>
    );
}

export default SideBar;
