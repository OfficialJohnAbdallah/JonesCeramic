import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PopupWindow from "../../components/PopupWindow/PopupWindow";
import API from "../../apiConfig";

import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import PageHolder from "../../components/PageHolder/PageHolder";

import orderService from "../../orderService";

import "./OrderDetails.css";

const API_ORIGIN = API.defaults.baseURL.replace(/\/jonesCeramic\/?$/, "");

const statuses = ["processing", "preparing", "shipped", "delivered"];

const statusLabels = {
  processing: "Order received",
  preparing: "Preparing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCancelPopup, setShowCancelPopup] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  const fetchOrder = async () => {
    try {
      const response = await orderService.getOrder(id);
      setOrder(response.data.order);
    } catch (err) {
      setError(
        err.response?.status === 401
          ? "Your order session has expired."
          : err.response?.status === 404
            ? "Order not found."
            : "Unable to load order details.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleCancel = async () => {
    if (cancelling) return;

    try {
      setCancelling(true);
      setCancelError("");

      await orderService.cancelOrder(id);

      setShowCancelPopup(false);

      await fetchOrder();
    } catch (err) {
      setCancelError(
        err.response?.data?.message ||
          "Unable to cancel this order. Please try again.",
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <PageHolder>
          <p className="order-details-message">Loading order...</p>
        </PageHolder>
        <Footer />
      </>
    );
  }

  if (error || !order) {
    return (
      <>
        <Header />
        <PageHolder>
          <section className="order-details-message">
            <h2>{error || "Order not found."}</h2>
            <Link to="/my-orders">Back to my orders</Link>
          </section>
        </PageHolder>
        <Footer />
      </>
    );
  }

  const canCancel = ["processing", "preparing"].includes(order.status);

  const isCancelled = order.status === "cancelled";

  const currentStep = statuses.indexOf(order.status);

  return (
    <>
      <Header />

      <PageHolder>
        <main className="order-details-page">
          <Link to="/my-orders" className="order-back-link">
            ← Back to my orders
          </Link>

          <header className="order-details-heading">
            <p>JONES CERAMIC / ORDER TRACKING</p>

            <h1>Order #{order.id}</h1>

            <span>
              Placed on {new Date(order.created_at).toLocaleDateString()}
            </span>
          </header>

          {/* ORDER PROGRESS */}
          <section className="order-progress-section">
            <h2>Order progress</h2>

            {isCancelled ? (
              <div className="order-cancelled-message">
                This order has been cancelled.
              </div>
            ) : (
              <div className="order-progress">
                {statuses.map((status, index) => {
                  const completed = index <= currentStep;

                  return (
                    <div
                      className={`progress-step ${
                        completed ? "completed" : ""
                      }`}
                      key={status}
                    >
                      <div className="progress-dot">
                        {completed ? "✓" : index + 1}
                      </div>

                      <span>{statusLabels[status]}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="order-history">
              <h3>Status history</h3>

              {order.history.map((entry) => (
                <div
                  className="history-entry"
                  key={entry.id || entry.changed_at + entry.status}
                >
                  <span className="history-dot" />

                  <div>
                    <strong>{statusLabels[entry.status]}</strong>

                    <span>{new Date(entry.changed_at).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ORDERED ITEMS */}
          <section className="order-products-section">
            <h2>Your pieces</h2>

            {order.items.map((item) => (
              <div className="order-product" key={item.id}>
                <div className="order-product-image">
                  {item.logo_path ? (
                    <img
                      src={`${API_ORIGIN}/itemLogos/${item.logo_path}`}
                      alt={item.item_name}
                    />
                  ) : (
                    <span>JC</span>
                  )}
                </div>

                <div className="order-product-info">
                  <strong>{item.item_name}</strong>

                  <span>Quantity: {item.quantity}</span>

                  <span>${Number(item.unit_price).toFixed(2)} each</span>
                </div>

                <strong>${Number(item.total_price).toFixed(2)}</strong>
              </div>
            ))}
          </section>

          {/* CUSTOMER AND PAYMENT */}
          <section className="order-information">
            <div>
              <h2>Delivery information</h2>

              <p>{order.customer_name}</p>
              <p>{order.phone}</p>
              <p>{order.address}</p>
            </div>

            <div>
              <h2>Payment</h2>

              <p>Cash on delivery</p>
            </div>
          </section>

          {/* TOTALS */}
          <section className="order-totals">
            <div>
              <span>Subtotal</span>
              <strong>${Number(order.subtotal).toFixed(2)}</strong>
            </div>

            <div>
              <span>Delivery</span>
              <strong>${Number(order.delivery_fee).toFixed(2)}</strong>
            </div>

            <div className="order-grand-total">
              <span>Total</span>
              <strong>${Number(order.total).toFixed(2)}</strong>
            </div>
          </section>

          {/* CANCELLATION */}

          {/* CANCELLATION */}
          {canCancel && (
            <section className="order-cancellation">
              <p>
                Changed your mind? You can cancel this order before it is
                shipped.
              </p>

              <button
                onClick={() => {
                  setCancelError("");
                  setShowCancelPopup(true);
                }}
                disabled={cancelling}
              >
                Cancel order
              </button>

              {cancelError && (
                <p className="order-cancel-error">{cancelError}</p>
              )}
            </section>
          )}

          <PopupWindow
            isOpen={showCancelPopup}
            title="Cancel your order?"
            message={
              cancelError ||
              `Are you sure you want to cancel order #${order.id}? This action cannot be undone.`
            }
            confirmText={cancelling ? "Cancelling..." : "Yes, cancel order"}
            cancelText="Keep my order"
            onConfirm={handleCancel}
            onCancel={() => {
              if (!cancelling) {
                setShowCancelPopup(false);
                setCancelError("");
              }
            }}
            danger={true}
          />
        </main>
          <Footer />
      </PageHolder>

    
    </>
  );
}

export default OrderDetails;
