import { Link } from "react-router-dom";
import "./ItemComp.css";

/* Item card: an elegant, "majestic" product card — richer than a plain
   card, but deliberately calmer than the mystical category card. The image
   sits in a framed window with a crest hairline above it; a single sheen
   sweeps across on hover, a soft veil reveals "View piece", and a small
   ornament (line · diamond · line) rests under the name. */
function ItemComp(props) {
    const card = (
        <div className="item-media">
                <img
                    className="item-image"
                    src={props.src}
                    alt={props.name || "Item"}
                    loading="lazy"
                />
                
                <span className="item-sheen" aria-hidden="true" />
                <span className="item-veil" aria-hidden="true">
                    <span className="item-veil-label">View piece</span>
                </span>
                
            </div>
            
    );

    const copy = (
        <div className="item-copy">
                <p className="item-name">{props.name}</p>
                {props.price !== undefined && props.price !== null && (
                    <p className="item-price">${Number(props.price).toFixed(2)}</p>
                )}
                <span className="item-ornament" aria-hidden="true">
                    <span className="item-ornament-line" />
                    <span className="item-ornament-diamond" />
                    <span className="item-ornament-line" />
                </span>
                <p className="item-desc">{props.desc}</p>
            </div>
    );

    if (props.index === undefined || props.index === null) {
        return (
            <div className="item">
                {card}
                {copy}
            </div>
        );
    }

    return (
        <Link
            className="item"
            to={`/item/${props.index}`}
            aria-label={`View ${props.name}`}
        >
            {card}
            {copy}
        </Link>
    );
}

export default ItemComp;
