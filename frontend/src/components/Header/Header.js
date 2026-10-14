import { useEffect, useState } from "react";
import logo from "../../Images/Logo.png";
import "./Header.css";
import Searchbar from "../SearchBar/Searchbar";

/* Scroll distance (px) after which the big header counts as hidden */
const MINI_HEADER_THRESHOLD = 140;

function Header() {
    const [miniVisible, setMiniVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
             console.log("Scroll position:", window.scrollY);
            setMiniVisible(window.scrollY > MINI_HEADER_THRESHOLD);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <>
            <header className="site-header">
                <div className="site-header-logo-wrap">
                    <img
                        className="site-header-logo"
                        src={logo}
                        alt="Jones Ceramic logo"
                    />
                </div>
             
            </header>

            {/* Small header: slides down from the top once the big one is hidden */}
            <div
                className={
                    miniVisible
                        ? "site-header-mini site-header-mini-visible"
                        : "site-header-mini"
                }
                aria-hidden={!miniVisible}
            >
                <div className="site-header-mini-logo-wrap">
                    <img
                        className="site-header-mini-logo"
                        src={logo}
                        alt="Jones Ceramic logo"
                    /> 
                </div>
               
             <Searchbar className="search-bar-tiny"/>
            </div>
        </>
    );
}

export default Header;

