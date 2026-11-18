
import API from "./apiConfig";

const orderService = {

    // Existing checkout
    checkout: (customer) => {
        return API.post("/order/checkout", customer);
    },

    // Retrieve all orders from this browser
    getMyOrders: () => {
        return API.get("/order/myOrders");
    },

    // Retrieve one order
    getOrder: (orderId) => {
        return API.get(`/order/${orderId}`);
    },

    // Cancel an order
    cancelOrder: (orderId) => {
        return API.patch(`/order/${orderId}/cancel`);
    }
};

export default orderService;
