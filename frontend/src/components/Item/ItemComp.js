import { Link } from "react-router-dom";
import "./ItemComp.css";

/* Product card. When `index` is provided the whole card links to that
   piece's page (/item/:pieceIndex); otherwise it renders as a plain card. */
function ItemComp(props) {
    const card = (
        <div className="item-media">
                <img
                    className="item-image"
                    src={props.src}
                    alt={props.name || "Item"}
                    loading="lazy"
                />
                {/* Hover veil with a soft "view" affordance */}
                <span className="item-veil" aria-hidden="true">
                    <span className="item-veil-label">View piece</span>
                </span>
            </div>
    );

    const copy = (
        <div className="item-copy">
                <p className="item-name">{props.name}</p>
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
