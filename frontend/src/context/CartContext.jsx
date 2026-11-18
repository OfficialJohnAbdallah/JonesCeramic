import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { cartService } from "../cartService";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await cartService.getCart();
      setCart(res.data.items || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load cart.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = useCallback(
    async (itemId, quantity = 1) => {
      try {
        await cartService.addToCart(itemId, quantity);
        await loadCart();
      } catch (err) {
        setError(err.response?.data?.message || "Failed to add item to cart.");
        throw err;
      }
    },
    [loadCart]
  );

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      try {
        await cartService.updateCartItem(itemId, quantity);
        await loadCart();
      } catch (err) {
        setError(err.response?.data?.message || "Failed to update cart item.");
        throw err;
      }
    },
    [loadCart]
  );

  const removeFromCart = useCallback(
    async (itemId) => {
      try {
        await cartService.removeFromCart(itemId);
        await loadCart();
      } catch (err) {
        setError(err.response?.data?.message || "Failed to remove item from cart.");
        throw err;
      }
    },
    [loadCart]
  );

  const clearCart = useCallback(async () => {
    try {
      await cartService.clearCart();
      setCart([]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to clear cart.");
      throw err;
    }
  }, []);

  const proceedToCheckout = useCallback(async () => {
    // Cart shipment behind the backend is not yet wired. Keep the cart
    // functionalities intact and hand control to the checkout flow.
    await clearCart();
  }, [clearCart]);

  const totalCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const totalPrice = cart.reduce((sum, item) => {
    const price = Number(item.price) || 0;
    return sum + price * (Number(item.quantity) || 0);
  }, 0);

  const value = {
    cart,
    loading,
    error,
    totalCount,
    totalPrice,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    proceedToCheckout,
    refreshCart: loadCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside a <CartProvider>");
  }
  return ctx;
}

