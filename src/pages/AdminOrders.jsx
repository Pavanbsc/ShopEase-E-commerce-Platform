import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getAllOrders, getLoggedInUser, updateOrderStatus, updateReturnStatus } from '../services/api';
import '../styles/admin.css';
import '../styles/orders.css';

const STATUS_OPTIONS = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
const RETURN_STATUS_OPTIONS = ['NOT_REQUESTED', 'REQUESTED', 'APPROVED', 'PICKED_UP', 'RECEIVED', 'REFUNDED', 'REJECTED'];

const formatCurrency = (paise) => `₹${(Number(paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

function AdminOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [updatingReturnId, setUpdatingReturnId] = useState(null);

  useEffect(() => {
    const user = getLoggedInUser();
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }
    if (user.role !== 'ADMIN') {
      navigate('/home', { replace: true });
      return;
    }

    const load = async () => {
      setLoading(true);
      try {
        const data = await getAllOrders();
        const sorted = [...data].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
        setOrders(sorted);
      } catch (err) {
        toast.error(err?.response?.data?.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    load();

    // reload orders when an order is cancelled elsewhere in the app
    const onCancelled = async (e) => {
      try {
        setLoading(true);
        const data = await getAllOrders();
        const sorted = [...data].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
        setOrders(sorted);
        toast.info('Order list refreshed (order cancelled)');
      } catch (err) {
        // ignore
      } finally {
        setLoading(false);
      }
    };

    window.addEventListener('orderCancelled', onCancelled);
    window.addEventListener('orderReturned', onCancelled);
    return () => {
      window.removeEventListener('orderCancelled', onCancelled);
      window.removeEventListener('orderReturned', onCancelled);
    };
  }, [navigate]);

  const handleStatusChange = (orderId, status) => {
    setOrders((prev) => prev.map((order) => (Number(order.id) === Number(orderId) ? { ...order, status } : order)));
  };

  const handleReturnStatusChange = (orderId, returnStatus) => {
    setOrders((prev) => prev.map((order) => (Number(order.id) === Number(orderId) ? { ...order, returnStatus } : order)));
  };

  const handleSaveStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      const updated = await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((order) => (Number(order.id) === Number(orderId) ? updated : order)));
      toast.success('Order status updated');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveReturnStatus = async (orderId, returnStatus) => {
    setUpdatingReturnId(orderId);
    try {
      const updated = await updateReturnStatus(orderId, returnStatus, 'Updated by admin');
      setOrders((prev) => prev.map((order) => (Number(order.id) === Number(orderId) ? updated : order)));
      toast.success('Return status updated');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update return status');
    } finally {
      setUpdatingReturnId(null);
    }
  };

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <nav>
          <ul>
            <li><Link to="/admin-dashboard">Dashboard</Link></li>
            <li><Link to="/admin-products">Products</Link></li>
            <li className="active"><Link to="/admin-orders">Orders</Link></li>
            <li><Link to="/admin-users">Users</Link></li>
            <li><Link to="/admin-inventory">Inventory</Link></li>
          </ul>
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div className="brand">ShopEase Admin</div>
          <button className="btn-logout" onClick={() => navigate('/admin-dashboard')}>Back</button>
        </header>

        <section className="admin-container">
          <h1>Order Management</h1>
          <p className="lead">Update shipment status and COD payment progression from one dashboard.</p>

          <div className="users-panel">
            {loading ? <div>Loading orders...</div> : null}

            {!loading && !orders.length ? <div>No orders found.</div> : null}

            {!loading && orders.length ? (
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>User</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>COD Status</th>
                    <th>Status</th>
                    <th>Return Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>#{order.id}</strong>
                        <div className="orders-table-sub">{new Date(order.createdAt).toLocaleString('en-IN')}</div>
                      </td>
                      <td>{order.name || `User ${order.userId}`}</td>
                      <td>{formatCurrency(order.totalAmountPaise)}</td>
                      <td>{order.paymentMethod}</td>
                      <td>{order.codPaymentStatus || '-'}</td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="order-status-select"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          value={order.returnStatus || 'NOT_REQUESTED'}
                          onChange={(e) => handleReturnStatusChange(order.id, e.target.value)}
                          className="order-status-select"
                          disabled={String(order.status || '').toUpperCase() !== 'DELIVERED' && String(order.returnStatus || '').toUpperCase() === 'NOT_REQUESTED'}
                        >
                          {RETURN_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="se-primary-button"
                            onClick={() => handleSaveStatus(order.id, order.status)}
                            disabled={updatingId === order.id}
                          >
                            {updatingId === order.id ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            className="se-primary-button"
                            onClick={() => handleSaveReturnStatus(order.id, order.returnStatus || 'NOT_REQUESTED')}
                            disabled={updatingReturnId === order.id || String(order.status || '').toUpperCase() !== 'DELIVERED'}
                          >
                            {updatingReturnId === order.id ? 'Saving...' : 'Save Return'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminOrders;
