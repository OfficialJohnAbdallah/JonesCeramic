import { useState } from "react";
import { Link } from "react-router-dom";

import API from "../../apiConfig";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import PageHolder from "../../components/PageHolder/PageHolder";

import { useCart } from "../../context/CartContext";
import orderService from "../../orderService";

import "./CheckoutPage.css";

// Constants must come after all imports
const API_ORIGIN = API.defaults.baseURL.replace(/\/jonesCeramic\/?$/, "");

function CheckoutPage() {
  const { cart = [], totalPrice, totalCount, loading, resetCart } = useCart();
  const DELIVERY_FEE = 5;
  const ORDER_TOTAL = Number(totalPrice) + DELIVERY_FEE;
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setCustomer((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckout = async (e) => {
    e.preventDefault();

    setError("");

    if (!cart?.length) {
      setError("Your cart is empty.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await orderService.checkout(customer);

      // Clear frontend cart after successful order creation
      resetCart();

      setCompletedOrder(response.data.order);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while placing your order.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <PageHolder>
          <div className="checkout-loading">Loading your order...</div>
        </PageHolder>
        <Footer />
      </>
    );
  }

  if (completedOrder) {
    return (
      <>
        <Header />

        <PageHolder>
          <section className="checkout-success">
            <div className="success-icon">✓</div>

            <p className="checkout-eyebrow">JONES CERAMIC</p>

            <h1>Thank you for your order.</h1>

            <p>
              Your order has been received successfully. We will contact you to
              confirm the delivery details.
            </p>

            <div className="success-order-number">
              Order #{completedOrder.orderId}
            </div>

            <div className="success-order-details">
              <div>
                <span>Total</span>
                <strong>${Number(completedOrder.total).toFixed(2)}</strong>
              </div>

              <div>
                <span>Payment</span>
                <strong>Cash on delivery</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{completedOrder.status}</strong>
              </div>
            </div>

           <Link
    to="/my-orders"
    className="checkout-home-button"
>
    Track your order
</Link>
          </section>
        </PageHolder>

        <Footer />
      </>
    );
  }

  if (!cart?.length) {
    return (
      <>
        <Header />

        <PageHolder>
          <section className="checkout-empty">
            <p className="checkout-eyebrow">JONES CERAMIC</p>

            <h1>Your cart is empty.</h1>

            <p>There is nothing to checkout just yet.</p>

            <Link to="/ItemsPage" className="checkout-home-button">
              Explore our pieces
            </Link>
          </section>
        </PageHolder>

        <Footer />
      </>
    );
  }
  console.log("API BASE:", API.defaults.baseURL);
  console.log("CART DATA:", cart);
  console.log(
    "IMAGE PATHS:",
    cart.map((item) => ({
      name: item.name,
      logo_path: item.logo_path,
      imageUrl: `${API.defaults.baseURL}/itemLogos/${item.logo_path}`,
    })),
  );
  return (
    <>
      <Header />

      <PageHolder>
        <main className="checkout-page">
          <div className="checkout-heading">
            <p className="checkout-eyebrow">JONES CERAMIC / YOUR ORDER</p>

            <h1>Almost yours.</h1>

            <p>
              Complete your details and let us prepare something special for
              you.
            </p>
          </div>

          <div className="checkout-layout">
            {/* CUSTOMER INFORMATION */}
            <form className="checkout-form" onSubmit={handleCheckout}>
              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <span>01</span>

                  <div>
                    <h2>Delivery details</h2>
                    <p>Where should we deliver your pieces?</p>
                  </div>
                </div>

                <div className="checkout-fields">
                  <div className="checkout-field">
                    <label htmlFor="customer-name">Full name</label>

                    <input
                      id="customer-name"
                      name="name"
                      type="text"
                      placeholder="Your full name"
                      value={customer.name}
                      onChange={handleChange}
                      maxLength={150}
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="customer-phone">Phone number</label>

                    <input
                      id="customer-phone"
                      name="phone"
                      type="tel"
                      placeholder="03 123 456"
                      value={customer.phone}
                      onChange={handleChange}
                      maxLength={30}
                      required
                    />
                  </div>

                  <div className="checkout-field">
                    <label htmlFor="customer-address">Delivery address</label>

                    <textarea
                      id="customer-address"
                      name="address"
                      placeholder="Street, building, floor, area..."
                      value={customer.address}
                      onChange={handleChange}
                      maxLength={500}
                      rows={4}
                      required
                    />
                  </div>
                </div>
              </section>

              {/* PAYMENT */}
              <section className="checkout-section">
                <div className="checkout-section-heading">
                  <span>02</span>

                  <div>
                    <h2>Payment method</h2>
                    <p>Simple and secure payment.</p>
                  </div>
                </div>

                <div className="payment-option">
                  <div className="payment-radio">
                    <span />
                  </div>

                  <div className="payment-info">
                    <strong>Cash on delivery</strong>
                    <p>Pay when your order arrives.</p>
                  </div>

                  <span className="payment-label">SELECTED</span>
                </div>
              </section>

              {error && <div className="checkout-error">{error}</div>}

              <button
                type="submit"
                className="checkout-submit"
                disabled={submitting}
              >
                {submitting ? "Placing your order..." : "Place order"}
              </button>

              <p className="checkout-terms">
                By placing your order, you confirm that your delivery
                information is correct.
              </p>
            </form>

            {/* ORDER SUMMARY */}
            <aside className="checkout-summary">
              <div className="summary-heading">
                <h2>Your selection</h2>

                <span>{totalCount} pieces</span>
              </div>

              <div className="summary-items">
                {cart.map((item) => (
                  <div className="summary-item" key={item.cartItemId}>
                    <div className="summary-item-image">
                      {item.logo_path ? (
                        <img
                          src={`${API_ORIGIN}/itemLogos/${item.logo_path}`}
                          alt={item.name}
                          onError={(e) => {
                            console.error("Image failed:", e.target.src);
                          }}
                        />
                      ) : (
                        <div className="summary-image-placeholder">JC</div>
                      )}
                      <span>{item.quantity}</span>
                    </div>

                    <div className="summary-item-info">
                      <strong>{item.name}</strong>
                      <span>${Number(item.price).toFixed(2)} each</span>
                    </div>

                    <strong className="summary-item-price">
                      ${(Number(item.price) * item.quantity).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="summary-divider" />

              <div className="summary-row">
                <span>Subtotal</span>

                <strong>${Number(totalPrice).toFixed(2)}</strong>
              </div>

              <div className="summary-row">
                <span>Delivery</span>
                <strong>${DELIVERY_FEE.toFixed(2)}</strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Total</span>
                <strong>${ORDER_TOTAL.toFixed(2)}</strong>
              </div>

              <p className="summary-note">
                Delivery charges will be confirmed before your order is
                dispatched.
              </p>

              <Link to="/cart" className="edit-cart-link">
                ← Edit your cart
              </Link>
            </aside>
          </div>
        </main>
      </PageHolder>

      <Footer />
    </>
  );
}

export default CheckoutPage;
