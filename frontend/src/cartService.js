
import api from "./apiConfig";

export const cartService = {
    getCart: () => api.get("/cart"),

    addToCart: (itemId, quantity = 1) =>
        api.post("/cart/add", { itemId, quantity }),

    updateCartItem: (itemId, quantity) =>
        api.patch(`/cart/item/${itemId}`, { quantity }),

    removeFromCart: (itemId) =>
        api.delete(`/cart/item/${itemId}`),

    clearCart: () =>
        api.delete("/cart/clear"),
};
