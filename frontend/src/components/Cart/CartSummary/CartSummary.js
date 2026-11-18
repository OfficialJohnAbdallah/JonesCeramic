
import { Link } from "react-router-dom";
import { useCart } from "../../../context/CartContext";
import "./CartSummary.css";

function CartSummary() {
    const { totalCount, totalPrice } = useCart();

    return (
        <div className="cart-summary">
            <h2>Order Summary</h2>

            <div className="cart-summary-row">
                <span>Items</span>
                <span>{totalCount}</span>
            </div>

            <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>
                    {Number(totalPrice || 0).toFixed(2)} USD
                </span>
            </div>
              <div className="cart-summary-row">
                <span>Approximate delivery</span>
                <span>
                    {Number(5).toFixed(2)} USD
                </span>
            </div>

            <div className="cart-summary-divider" />

            <div className="cart-summary-row cart-summary-total">
                <span>Total</span>
                <span>
                    {Number(totalPrice + 5 || 0).toFixed(2)}
                </span>
            </div>

            <p className="cart-summary-note">
                Delivery fees will be calculated during checkout.
            </p>

            <Link
                to="/checkout"
                className="cart-checkout-button"
            >
                Proceed to Checkout
            </Link>
        </div>
    );
}

export default CartSummary;
