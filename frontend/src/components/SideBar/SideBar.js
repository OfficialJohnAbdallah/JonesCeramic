import { NavLink } from "react-router-dom";
function SideBar(){
    return(<div>
        <NavLink to="/">
            HomePage
        </NavLink>
        <NavLink to="ItemsPage">
            ItemsPage
        </NavLink>
    </div>)
}
export default SideBar;