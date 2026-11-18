
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useCart } from "../../../context/CartContext";
import "./CartButton.css";

function CartButton() {
    const { totalCount } = useCart();

    return (
        <Link to="/cart" className="cart-button" aria-label={`Shopping cart, ${totalCount} items`}>
            <ShoppingBag size={23} strokeWidth={1.6} />

            {totalCount > 0 && (
                <span className="cart-button-count">
                    {totalCount > 99 ? "99+" : totalCount}
                </span>
            )}
        </Link>
    );
}

export default CartButton;
