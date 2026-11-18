
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createPortal } from "react-dom";

import CartButton from "../Cart/CartButton/CartButton";
import logo from "../../Images/Logo.webp";
import Searchbar from "../SearchBar/Searchbar";

import "./Header.css";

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
            {/* NORMAL HEADER */}
            <header className="site-header">
                <div className="site-header-inner">

                    <Link
                        to="/"
                        className="site-header-brand"
                        aria-label="Jones Ceramic home"
                    >
                        <span className="site-header-logo-wrap">
                            <img
                                className="site-header-logo"
                                src={logo}
                                alt="Jones Ceramic logo"
                            />
                        </span>

                        <span className="site-header-wordmark">
                            <span className="site-header-title">
                                Jones Ceramic
                            </span>

                            <span className="site-header-tagline">
                                Handmade Art by Georgette Kassih
                            </span>
                        </span>
                    </Link>

                   

                </div>
            </header>

            {/* MINI HEADER */}
            {createPortal(
                <div
                    className={
                        miniVisible
                            ? "site-header-mini site-header-mini-visible"
                            : "site-header-mini"
                    }
                    aria-hidden={!miniVisible}
                >
                    <Link
                        to="/"
                        className="site-header-mini-brand"
                        aria-label="Jones Ceramic home"
                    >
                        <span className="site-header-mini-logo-wrap">
                            <img
                                className="site-header-mini-logo"
                                src={logo}
                                alt="Jones Ceramic logo"
                            />
                        </span>

                        <span className="site-header-mini-title">
                            Jones Ceramic
                        </span>
                    </Link>

                    <div className="site-header-mini-search">
                        <Searchbar debounceMs={300} />
                    </div>

                    <div className="site-header-mini-actions">
                       
                        <Link
                            to="/my-orders"
                            className="header-track-order"
                        >
                            Track Order
                        </Link>

                        <CartButton />

                    </div>

                </div>,
                document.body
            )}
        </>
    );
}

export default Header;
