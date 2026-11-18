import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import PageHolder from "../../components/PageHolder/PageHolder";

import orderService from "../../orderService";

import "./MyOrders.css";

const statusLabels = {
  processing: "Order received",
  preparing: "Being prepared",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await orderService.getMyOrders();

        setOrders(response.data.orders || []);
      } catch (err) {
        if (err.response?.status === 401) {
          // No order session or expired session.
          setOrders([]);
        } else {
          setError("Unable to load your orders.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <>
      <Header />

      <PageHolder>
        <main className="my-orders-page">
          <header className="my-orders-heading">
            <p>JONES CERAMIC / YOUR ACCOUNT</p>
            <h1>My Orders</h1>
            <span>Follow your orders and their journey.</span>
          </header>

          {loading && <p className="orders-message">Loading your orders...</p>}

          {!loading && error && <div className="orders-message">{error}</div>}

          
{!loading && !error && orders.length === 0 && (
    <section className="orders-empty">

        <div className="orders-empty-icon">
            <span>JC</span>
        </div>

        <p className="orders-empty-eyebrow">
            JONES CERAMIC
        </p>

        <h2>No orders to track yet.</h2>

        <p>
            Your orders will appear here once you make a purchase.
            After placing an order, you can follow its progress,
            view its details and manage eligible cancellations.
        </p>

        <Link to="/ItemsPage">
            Explore our collection
        </Link>

    </section>
)}


          {!loading && !error && orders.length > 0 && (
            <section className="orders-list">
              {orders.map((order) => (
                <article className="order-card" key={order.orderId}>
                  <div className="order-card-top">
                    <div>
                      <span>ORDER NUMBER</span>
                      <h2>#{order.orderId}</h2>
                    </div>

                    <span className={`order-status status-${order.status}`}>
                      {statusLabels[order.status]}
                    </span>
                  </div>

                  <div className="order-card-details">
                    <div>
                      <span>Placed on</span>
                      <strong>
                        {new Date(order.created_at).toLocaleDateString()}
                      </strong>
                    </div>

                    <div>
                      <span>Items</span>
                      <strong>{order.item_count}</strong>
                    </div>

                    <div>
                      <span>Total</span>
                      <strong>${Number(order.total).toFixed(2)}</strong>
                    </div>
                  </div>

                  <div className="order-card-bottom">
                    <span>Cash on delivery</span>

                    <Link to={`/my-orders/${order.orderId}`}>
                      View order details →
                    </Link>
                  </div>
                </article>
              ))}
            </section>
          )}
        </main>
        <Footer />
      </PageHolder>

      
    </>
  );
}

export default MyOrders;
