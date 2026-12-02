import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import "./Orders.css";
import { useConfirmation } from "../../components/ConfirmationProvider";

const STATUSES = ["processing", "preparing", "delivered", "cancelled"];

const money = (value) => `$${Number(value || 0).toFixed(2)}`;
const dateTime = (value) => value ? new Date(value).toLocaleString() : "—";

function StatusBadge({ status }) {
  return <span className={`orders__status orders__status--${status}`}>{status || "unknown"}</span>;
}

export default function Orders() {
  const { notify } = useConfirmation();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState({});

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/admin/orders");
      setOrders(response.data.orders || []);
    } catch (err) {
      console.error("Load orders:", err);
      setError(err.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      const matchesSearch = !term ||
        String(order.orderId).includes(term) ||
        String(order.customer_name || "").toLowerCase().includes(term) ||
        String(order.phone || "").toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, search]);

  const changeStatus = async (orderId, status) => {
    setSaving((prev) => ({ ...prev, [orderId]: true }));
    try {
      const response = await api.patch(`/admin/orders/${orderId}/status`, { status });
      const updated = response.data.order;
      setOrders((prev) => prev.map((order) =>
        order.orderId === orderId ? { ...order, status: updated.status, updated_at: updated.updated_at } : order
      ));
    } catch (err) {
      notify(err.response?.data?.message || "Unable to update order status.", "Update failed");
      fetchOrders();
    } finally {
      setSaving((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  if (loading) return <div className="orders__state">Loading orders...</div>;
  if (error) return <div className="orders__state orders__state--error">{error} <button onClick={fetchOrders}>Retry</button></div>;

  return (
    <section className="orders">
      <header className="orders__header">
        <div>
          <h1>Orders</h1>
          <p>Review customer orders and manage their progress.</p>
        </div>
        <button className="orders__refresh" onClick={fetchOrders}>Refresh</button>
      </header>

      <div className="orders__summary">
        <div><span>Total orders</span><strong>{orders.length}</strong></div>
        <div><span>Processing</span><strong>{orders.filter(o => o.status === "processing").length}</strong></div>
        <div><span>Preparing</span><strong>{orders.filter(o => o.status === "preparing").length}</strong></div>
        <div><span>Delivered</span><strong>{orders.filter(o => o.status === "delivered").length}</strong></div>
      </div>

      <div className="orders__toolbar">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order number, customer or phone..."
          aria-label="Search orders"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {STATUSES.map(status => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="orders__empty">No orders match your search.</div>
      ) : (
        <div className="orders__table-wrap">
          <table className="orders__table">
            <thead><tr>
              <th>Order</th><th>Customer</th><th>Phone</th><th>Items</th>
              <th>Total</th><th>Placed</th><th>Status</th><th>Update status</th><th />
            </tr></thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.orderId}>
                  <td className="orders__id">#{order.orderId}</td>
                  <td>{order.customer_name}</td>
                  <td>{order.phone}</td>
                  <td>{order.item_count}</td>
                  <td className="orders__total">{money(order.total)}</td>
                  <td>{dateTime(order.created_at)}</td>
                  <td><StatusBadge status={order.status} /></td>
                  <td>
                    <select
                      className="orders__status-select"
                      value={order.status}
                      disabled={!!saving[order.orderId]}
                      onChange={(e) => changeStatus(order.orderId, e.target.value)}
                    >
                      {STATUSES.map(status => <option key={status} value={status}>{status}</option>)}
                    </select>
                    {saving[order.orderId] && <small className="orders__saving">Saving...</small>}
                  </td>
                  <td><Link className="orders__details-link" to={`/orders/${order.orderId}`}>Details</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="orders__count">Showing {filteredOrders.length} of {orders.length} orders</p>
    </section>
  );
}
