
import { useCart } from "../../../context/CartContext";
import { Plus, Minus, Trash2 } from "lucide-react";
import api from "../../../apiConfig";
import "./CartItem.css";

const API_ORIGIN = api.defaults.baseURL.replace(/\/jonesCeramic\/?$/, "");

function CartItem({ item }) {
    const { updateQuantity, removeFromCart } = useCart();

    const imageUrl = item.logo_path
        ? `${API_ORIGIN}/itemLogos/${item.logo_path}`
        : null;

    return (
        <div className="cart-item">

            <div className="cart-item-image">
                {imageUrl ? (
                    <img src={imageUrl} alt={item.name} />
                ) : (
                    <div className="cart-item-no-image">
                        No image
                    </div>
                )}
            </div>

            <div className="cart-item-details">
                <h3>{item.name}</h3>

                <p className="cart-item-description">
                    {item.description}
                </p>

                <div className="cart-item-actions">

                    <div className="cart-quantity">
                        <button
                            onClick={() =>
                                updateQuantity(
                                    item.itemId,
                                    item.quantity - 1
                                )
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                        >
                            <Minus size={15} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                            onClick={() =>
                                updateQuantity(
                                    item.itemId,
                                    item.quantity + 1
                                )
                            }
                            disabled={item.quantity >= 99}
                            aria-label="Increase quantity"
                        >
                            <Plus size={15} />
                        </button>
                    </div>

                    <button
                        className="cart-remove"
                        onClick={() => removeFromCart(item.itemId)}
                        aria-label={`Remove ${item.name}`}
                    >
                        <Trash2 size={17} />
                        Remove
                    </button>

                </div>
            </div>

        </div>
    );
}

export default CartItem;
