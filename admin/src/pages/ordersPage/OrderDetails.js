import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { IMAGE_BASE_URL } from "../../api";
import "./Orders.css";
import { useConfirmation } from "../../components/ConfirmationProvider";

const STATUSES = ["processing", "preparing", "delivered", "cancelled"];
const money = (value) => `$${Number(value || 0).toFixed(2)}`;
const dateTime = (value) => value ? new Date(value).toLocaleString() : "—";

export default function OrderDetails() {
  const { notify } = useConfirmation();
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchOrder = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(`/admin/orders/${id}`);
      setOrder(response.data.order);
      setStatus(response.data.order.status);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load this order.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchOrder(); }, [fetchOrder]);

  const saveStatus = async () => {
    setSaving(true);
    try {
      const response = await api.patch(`/admin/orders/${id}/status`, { status });
      setOrder(response.data.order);
      setStatus(response.data.order.status);
    } catch (err) {
      notify(err.response?.data?.message || "Unable to update order status.", "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="orders__state">Loading order...</div>;
  if (error) return <div className="orders__state orders__state--error">{error}</div>;
  if (!order) return null;

  return (
    <section className="orders">
      <div className="orders__header">
        <div>
          <Link className="orders__back" to="/orders">← Back to orders</Link>
          <h1>Order #{order.id}</h1>
          <p>Placed {dateTime(order.created_at)}</p>
        </div>
        <div className="orders__status-editor">
          <select value={status} onChange={e => setStatus(e.target.value)} disabled={saving}>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button onClick={saveStatus} disabled={saving || status === order.status}>
            {saving ? "Saving..." : "Save status"}
          </button>
        </div>
      </div>

      <div className="orders__detail-grid">
        <article className="orders__panel">
          <h2>Customer information</h2>
          <dl>
            <dt>Name</dt><dd>{order.customer_name}</dd>
            <dt>Phone</dt><dd><a href={`tel:${order.phone}`}>{order.phone}</a></dd>
            <dt>Delivery address</dt><dd>{order.address}</dd>
          </dl>
        </article>
        <article className="orders__panel">
          <h2>Order summary</h2>
          <dl>
            <dt>Order status</dt><dd><span className={`orders__status orders__status--${order.status}`}>{order.status}</span></dd>
            <dt>Subtotal</dt><dd>{money(order.subtotal)}</dd>
            <dt>Delivery fee</dt><dd>{money(order.delivery_fee)}</dd>
            <dt className="orders__grand-label">Total</dt><dd className="orders__grand-total">{money(order.total)}</dd>
            <dt>Last updated</dt><dd>{dateTime(order.updated_at)}</dd>
          </dl>
        </article>
      </div>

      <article className="orders__panel orders__products">
        <h2>Ordered products ({order.items?.length || 0})</h2>
        <div className="orders__product-list">
          {(order.items || []).map(item => (
            <div className="orders__product" key={item.id}>
              {item.logo_path ? (
                <img src={`${IMAGE_BASE_URL}itemLogos/${item.logo_path}`} alt="" />
              ) : <div className="orders__product-placeholder" />}
              <div className="orders__product-info">
                <strong>{item.item_name}</strong>
                <span>{money(item.unit_price)} × {item.quantity}</span>
              </div>
              <strong>{money(item.total_price)}</strong>
            </div>
          ))}
        </div>
      </article>

      <article className="orders__panel">
        <h2>Status history</h2>
        {order.history?.length ? (
          <ol className="orders__history">
            {order.history.map((entry, index) => (
              <li key={`${entry.status}-${entry.changed_at}-${index}`}>
                <span className={`orders__status orders__status--${entry.status}`}>{entry.status}</span>
                <time>{dateTime(entry.changed_at)}</time>
              </li>
            ))}
          </ol>
        ) : <p className="orders__muted">No status history is available for this order.</p>}
      </article>
    </section>
  );
}
