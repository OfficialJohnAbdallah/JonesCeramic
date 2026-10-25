import { Link } from "react-router-dom";
import "./Footer.css";

/* Site footer: brand line, quick links, studio note */
function Footer() {
    return (
        <footer className="site-footer">
            <div className="site-footer-inner">
                <div className="site-footer-brand">
                    <p className="site-footer-name">Jones Ceramic</p>
                    <p className="site-footer-note">
                        Small-batch stoneware and porcelain, thrown and glazed by hand
                        in the studio.
                    </p>
                </div>

                <nav className="site-footer-links" aria-label="Footer">
                    <Link to="/" className="site-footer-link">Home</Link>
                    <Link to="/ItemsPage" className="site-footer-link">Collections</Link>
                </nav>

                <p className="site-footer-copy">
                    © {new Date().getFullYear()} Jones Ceramic. All rights reserved.<br/>
                    This Website is proudly handmaded by John Abdallah 
                </p>
            </div>
        </footer>
    );
}

export default Footer;