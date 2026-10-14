import "./ItemComp.css";

function ItemComp(props) {
    return (
        <div className="item">
            <img
                className="item-image"
                src={props.src}
                alt={props.name || "Item"}
            />
            <p className="item-name">{props.name}</p>
            <p className="item-desc">{props.desc}</p>
        </div>
    );
}

export default ItemComp;
