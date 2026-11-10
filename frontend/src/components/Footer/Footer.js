import { Link } from "react-router-dom";
import "./Footer.css";
import { MapPin, PhoneCall  } from 'lucide-react';
/* Site footer: brand line, quick links, studio note */

function Footer() {
    return (
        <footer className="site-footer">
            <div className="site-footer-inner">
                <div className="site-footer-brand">
                    <p className="site-footer-name">Jones Ceramic</p>
                    <p className="site-footer-brand">
                     {new Date().getFullYear()} Jones Ceramic. <br/>
                    This Website is proudly handmaded by John Abdallah 
                </p>
                </div>

                <nav className="site-footer-links" aria-label="Footer">
                    <Link to="/" className="site-footer-link">Home</Link>
                    <Link to="/ItemsPage" className="site-footer-link">Categories</Link>
                    <Link to="/Bundles" className="site-footer-link">Bundles</Link>
                </nav>

                <div className="site-footer-location">
                    <a
                        href="https://maps.app.goo.gl/sptCg6sgK4hbKEXE8"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="site-footer-location-link"
                    >
                        <span className="site-footer-location-icon"><MapPin /></span>
                        <span className="site-footer-location-text">
                            Studio Location
                        </span>
                    </a>
                    <br/>
                     <a
                        href="https://wa.me/+96181674586"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="site-footer-location-link"
                    >
                        <span className="site-footer-location-icon"><PhoneCall /></span>
                        <span className="site-footer-location-text">
                            Get in contact
                        </span>
                    </a>
                </div>

                 <div className="site-footer-location">
                   
                </div>

                
            </div>
        </footer>
    );
}

export default Footer;