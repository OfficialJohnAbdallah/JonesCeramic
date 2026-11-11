import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../../Images/Logo.webp";
import "./Header.css";
import Searchbar from "../SearchBar/Searchbar";
import { createPortal } from "react-dom";
/* Scroll distance (px) after which the big header counts as hidden */
const MINI_HEADER_THRESHOLD = 140;

function Header() {
    const [miniVisible, setMiniVisible] = useState(false);
useEffect(() => {
    const handleScroll = () => {
        setMiniVisible(window.scrollY > MINI_HEADER_THRESHOLD);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
        passive: true,
    });

    return () => {
        window.removeEventListener("scroll", handleScroll);
    };
}, []);

    return (
        <>

            <header className="site-header">
                <div className="site-header-inner">
                    {/* Brand lockup: logo, wordmark, tagline */}
                    <Link to="/" className="site-header-brand" aria-label="Jones Ceramic home">
                        <span className="site-header-logo-wrap">
                            <img
                                className="site-header-logo"
                                src={logo}
                                alt="Jones Ceramic logo"
                            />
                        </span>
                        <span className="site-header-wordmark">
                            <span className="site-header-title">Jones Ceramic</span>
                            <span className="site-header-tagline">Handmade Art by Georgette Kassih</span>
                        </span>
                    </Link>

                    <div className="site-header-search">
                        <Searchbar debounceMs={300} />
                    </div>
                </div>
            </header>

            {/* Small header: slides down from the top once the big one is hidden.
                Portaled to <body> so .App's route-in transform can't turn it
                into a scrolling (non-fixed) element. */}
            {createPortal(
                <div
                    className={
                        miniVisible
                            ? "site-header-mini site-header-mini-visible"
                            : "site-header-mini"
                    }
                    aria-hidden={!miniVisible}
                >
                    <Link to="/" className="site-header-mini-brand" aria-label="Jones Ceramic home">
                        <span className="site-header-mini-logo-wrap">
                            <img
                                className="site-header-mini-logo"
                                src={logo}
                                alt="Jones Ceramic logo"
                            />
                        </span>
                        <span className="site-header-mini-title">Jones Ceramic</span>
                    </Link>

                    <div className="site-header-mini-search">
                        <Searchbar debounceMs={300} />
                    </div>
                </div>,
                document.body
            )}
        </>
    );
}

export default Header;
