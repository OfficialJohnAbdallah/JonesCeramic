
import { useState } from "react";
import { ShoppingBag, Check } from "lucide-react";
import { useCart } from "../../context/CartContext";
import "./AddToCartButton.css";

function AddToCartButton({ itemId }) {
    const { addToCart } = useCart();
    const [loading, setLoading] = useState(false);
    const [added, setAdded] = useState(false);
    const [error, setError] = useState("");

    const handleAddToCart = async () => {
        if (loading) return;

        try {
            setLoading(true);
            setError("");

            await addToCart(itemId, 1);

            setAdded(true);

            setTimeout(() => {
                setAdded(false);
            }, 1500);
            

        } catch (err) {
            setError("Could not add item");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="add-to-cart-container">
            <button
                className={`add-to-cart-button ${added ? "added" : ""}`}
                onClick={handleAddToCart}
                disabled={loading}
                type="button"
            >
                {added ? (
                    <>
                        <Check size={17} />
                        Added to Cart
                    </>
                ) : (
                    <>
                        <ShoppingBag size={17} />
                        {loading ? "Adding..." : "Add to Cart"}
                    </>
                )}
            </button>

            {error && (
                <span className="add-to-cart-error">
                    {error}
                </span>
            )}
        </div>
    );
}

export default AddToCartButton;
