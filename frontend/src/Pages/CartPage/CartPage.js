
import { Link } from "react-router-dom";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";

import { useCart } from "../../context/CartContext";
import CartItem from "../../components/Cart/CartItem/CartItem";
import CartSummary from "../../components/Cart/CartSummary/CartSummary";
import ConfirmModal from "../../components/PopupWindow/PopupWindow";
import {  ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./CartPage.css";

function CartPage() {
    const navigate = useNavigate();
    const {
        cart,
        loading,
        error,
        clearCart
    } = useCart();

    const [showClearModal, setShowClearModal] = useState(false);

    if (loading) {
        return (
            <div className="cart-status">
                Loading your cart...
            </div>
        );
    }

    if (error) {
        return (
            <div className="cart-status cart-error">
                {error}
            </div>
        );
    }

    const items = cart || [];

    const handleClearCart = async () => {
        await clearCart();
        setShowClearModal(false);
    };

    return (
        <main className="cart-page">
            
<button
    className="cart-back-button"
    onClick={() => navigate(-1)}
>
    <ArrowLeft size={17} />
    Back
</button>
            <div className="cart-page-header">
                <span className="cart-page-eyebrow">
                    JONES CERAMIC
                </span>

                <h1>Your Shopping Bag</h1>

                <p>
                    Your selected handmade pieces, gathered in one place.
                </p>
            </div>

            {items.length === 0 ? (

                <div className="cart-empty">
                    <ShoppingBag size={48} strokeWidth={1.2} />

                    <h2>Your cart is empty</h2>

                    <p>
                        Discover our handmade ceramic collection.
                    </p>

                    <Link to="/ItemsPage">
                        Explore Collection
                    </Link>
                </div>

            ) : (

                <div className="cart-layout">

                    <section className="cart-products">

                        <div className="cart-products-header">
                            <h2>Your Items ({items.length})</h2>

                            <button
                                className="cart-clear-button"
                                onClick={() => setShowClearModal(true)}
                            >
                                <Trash2 size={15} />
                                Clear Cart
                            </button>
                        </div>

                        {items.map(item => (
                            <CartItem
                                key={item.cartItemId}
                                item={item}
                            />
                        ))}

                    </section>

                    <aside className="cart-sidebar">
                        <CartSummary />
                    </aside>

                </div>

            )}

            <ConfirmModal
                isOpen={showClearModal}
                title="Empty Your Shopping Bag?"
                message="Are you sure you want to remove all selected pieces from your shopping bag? This action cannot be undone."
                confirmText="Empty Cart"
                onConfirm={handleClearCart}
                onCancel={() => setShowClearModal(false)}
            />

        </main>
    );
}

export default CartPage;
