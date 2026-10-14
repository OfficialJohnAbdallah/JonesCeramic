import logo from "../../Images/Logo.png";
import "./Header.css";

function Header() {
    return (
        <header className="site-header">
            <div className="site-header-logo-wrap">
                <img
                    className="site-header-logo"
                    src={logo}
                    alt="Jones Ceramic logo"
                />
            </div>
        </header>
    );
}

export default Header;

