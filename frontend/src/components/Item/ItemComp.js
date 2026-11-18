
import { Link } from "react-router-dom";
import AddToCartButton from "../AddToCartButton/AddToCartButton";
import "./ItemComp.css";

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
                <p className="item-price">
                    ${Number(props.price).toFixed(2)}
                </p>
            )}

            <div
                className="item-add-cart"
                onClick={(e) => e.stopPropagation()}
            >
                <AddToCartButton itemId={props.itemId} />
            </div>

            <span className="item-ornament" aria-hidden="true">
                <span className="item-ornament-line" />
                <span className="item-ornament-diamond" />
                <span className="item-ornament-line" />
            </span>

            <p className="item-desc">{props.desc}</p>
        </div>
    );

    return (
        <div className="item">
            <Link
                className="item-card-link"
                to={`/item/${props.itemId}`}
                aria-label={`View ${props.name}`}
            >
                {card}
            </Link>

            {copy}
        </div>
    );
}

export default ItemComp;
