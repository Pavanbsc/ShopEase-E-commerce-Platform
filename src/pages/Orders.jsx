import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaBoxOpen, FaChevronRight, FaMoneyBillWave, FaReceipt, FaTruck, 
  FaCheck, FaClock, FaCalendarAlt, FaRupeeSign, FaShoppingBag,
  FaArrowRight, FaExclamationCircle, FaFilter, FaSearch, FaUndo
} from 'react-icons/fa';
import TopNavbar from '../components/TopNavbar';
import Footer from '../components/Footer';
import { getLoggedInUser, getOrdersForUser, cancelOrder } from '../services/api';
import { toast } from 'react-toastify';
import '../styles/orders.css';

const formatCurrency = (paise) => `₹${(Number(paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const formatDate = (value) => (value ? new Date(value).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-');

const getOrderActionLabel = (order) => {
  const status = String(order?.status || '').toUpperCase();
  const returnStatus = String(order?.returnStatus || '').toUpperCase();

  if (status === 'DELIVERED') {
    if (returnStatus && returnStatus !== 'NOT_REQUESTED') {
      return 'Track Return';
    }
    return 'Return Product';
  }

  return 'Track Order';
};

const getStatusIcon = (status, returnStatus) => {
  const rs = String(returnStatus || '').toLowerCase();
  const hasReturn = rs && !['not_requested', 'none', ''].includes(rs);
  if (hasReturn) {
    return <FaUndo />;
  }
  switch (String(status || '').toLowerCase()) {
    case 'delivered':
      return <FaCheck />;
    case 'processing':
    case 'shipped':
      return <FaTruck />;
    case 'pending':
      return <FaClock />;
    default:
      return <FaShoppingBag />;
  }
};

function Orders() {
  const navigate = useNavigate();
  const [user] = useState(() => getLoggedInUser());
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [cancelOption, setCancelOption] = useState('Ordered by mistake');
  const [customReason, setCustomReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }

    const loadOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getOrdersForUser(user.id);
        setOrders(data);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load your orders.');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [navigate, user]);


  return (
    <div className="se-dashboard-page">
      <TopNavbar />
      <main className="se-main-content orders-main">
        <section className="se-home-section">
          {/* Header */}
          <div className="orders-header">
            <div className="header-content">
              <div>
                <h1 className="page-title">My Orders</h1>
                <p className="page-subtitle">Track and manage all your purchases</p>
              </div>
            </div>
          </div>

          {/* Controls */}

          {/* Loading */}
          {loading && (
            <div className="state-container loading-state">
              <div className="spinner"></div>
              <p>Loading your orders...</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="state-container error-state">
              <div className="error-icon-box">
                <FaExclamationCircle />
              </div>
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button className="retry-button" onClick={() => window.location.reload()}>
                Retry
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !error && orders.length === 0 && (
            <div className="state-container empty-state">
              <div className="empty-icon">
                <FaBoxOpen />
              </div>
              <h2>No Orders Yet</h2>
              <p>Start shopping to place your first order</p>
              <button className="primary-button" onClick={() => navigate('/products')}>
                Continue Shopping
              </button>
            </div>
          )}

          {/* No Results */}

          {/* Orders Grid */}
            {!loading && !error && orders.length > 0 && (
            <div className="orders-grid">
              {orders.map((order) => {
                const statusLower = String(order.status || '').toLowerCase();
                const returnStatusLower = String(order.returnStatus || '').toLowerCase();
                const hasReturn = returnStatusLower && !['not_requested', 'none', ''].includes(returnStatusLower);
                const isReturned = hasReturn || statusLower === 'returned' || statusLower === 'refunded';
                const displayStatus = isReturned ? 'Product Returned' : (order.status || 'Processing');
                const statusClass = isReturned ? 'returned' : (statusLower || 'processing');

                return (
                  <article key={order.id} className={`order-item status-${statusClass}`}>
                    {/* Top Section */}
                    <div className="order-top">
                      <div className="order-id-section">
                        <h3>Order ID: <span>#{order.id}</span></h3>
                        <p className="order-date">{formatDate(order.createdAt)}</p>
                      </div>
                      <div className="status-wrapper">
                        <span className={`status-pill status-${statusClass}`}>
                          {getStatusIcon(order.status, order.returnStatus)}
                          <span>{displayStatus}</span>
                        </span>
                      </div>
                    </div>

                    {/* Middle Section - Items */}
                    <div className="order-items">
                      <div className="items-list">
                        {(order.items || []).slice(0, 2).map((item) => (
                          <div key={item.id} className="item-row">
                            <img 
                              src={item.imageUrl || 'https://via.placeholder.com/60x60'} 
                              alt={item.productName}
                              className="item-img"
                            />
                            <div className="item-info">
                              <p className="item-name">{item.productName}</p>
                              <p className="item-qty">Qty: {item.quantity}</p>
                            </div>
                            <p className="item-price">{formatCurrency(item.pricePaise)}</p>
                          </div>
                        ))}
                        {(order.items || []).length > 2 && (
                          <p className="more-items-text">+{order.items.length - 2} more items</p>
                        )}
                      </div>
                    </div>

                    {/* Bottom Section */}
                    <div className="order-bottom">
                      <div className="payment-info">
                        <span className="label">Payment: </span>
                        <span className={`payment-method ${order.paymentMethod.toLowerCase()}`}>
                          {order.paymentMethod}
                          {order.paymentMethod === 'COD' && order.codPaymentStatus && (
                            <> ({order.codPaymentStatus})</>
                          )}
                        </span>
                      </div>
                      <div className="order-meta">
                        <div className="total-box">
                          <span className="total-label">Total</span>
                          <span className="total-price">{formatCurrency(order.totalAmountPaise)}</span>
                        </div>
                        <div style={{display: 'flex', gap: 8, alignItems: 'center'}}>
                          {/* Cancel button - available only when cancellable */}
                          {['SHIPPED','OUT_FOR_DELIVERY','DELIVERED','CANCELLED'].indexOf(String(order.status || '').toUpperCase()) === -1 && (
                            <button
                              className="cancel-btn"
                              onClick={() => {
                                setCancellingOrder(order);
                                setCancelOption('Ordered by mistake');
                                setCustomReason('');
                                setShowCancelModal(true);
                              }}
                            >
                              Cancel Order
                            </button>
                          )}

                          <button className="view-btn" onClick={() => navigate(`/orders/${order.id}`)}>
                            <span>{getOrderActionLabel(order)}</span>
                            <FaArrowRight />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Cancel Modal */}
          {showCancelModal && cancellingOrder && (
            <div className="modal-overlay">
              <div className="modal-card">
                <h3>Cancel Order #{cancellingOrder.id}</h3>
                <p>Please select a reason for cancellation</p>
                <div className="reason-options">
                  <label>
                    <input type="radio" name="reason" value="Ordered by mistake" checked={cancelOption==='Ordered by mistake'} onChange={() => setCancelOption('Ordered by mistake')} />
                    <span>Ordered by mistake</span>
                  </label>
                  <label>
                    <input type="radio" name="reason" value="Found lower price" checked={cancelOption==='Found lower price'} onChange={() => setCancelOption('Found lower price')} />
                    <span>Found lower price elsewhere</span>
                  </label>
                  <label>
                    <input type="radio" name="reason" value="Delivery time too long" checked={cancelOption==='Delivery time too long'} onChange={() => setCancelOption('Delivery time too long')} />
                    <span>Delivery time too long</span>
                  </label>
                  <label>
                    <input type="radio" name="reason" value="Other" checked={cancelOption==='Other'} onChange={() => setCancelOption('Other')} />
                    <span>Other reason</span>
                  </label>
                </div>
                {cancelOption === 'Other' && (
                  <textarea placeholder="Please tell us why you'd like to cancel..." value={customReason} onChange={(e) => setCustomReason(e.target.value)} />
                )}
                <div className="modal-footer">
                  <button className="secondary-button" onClick={() => setShowCancelModal(false)}>Keep Order</button>
                  <button className="primary-button" disabled={isCancelling} onClick={async () => {
                    setIsCancelling(true);
                    try {
                      const reason = cancelOption === 'Other' ? customReason || 'Other' : cancelOption;
                      const updated = await cancelOrder(cancellingOrder.id, reason);
                      // dispatch global event so admin/product pages can react
                      try { window.dispatchEvent(new CustomEvent('orderCancelled', { detail: updated })); } catch(e) {}
                      toast.success('Order cancelled successfully');

                      setShowCancelModal(false);
                      setCancellingOrder(null);
                      // reload orders
                      const data = await getOrdersForUser(user.id);
                      setOrders(data);
                    } catch (err) {
                      const serverData = err?.response?.data;
                      const msg = serverData?.message || (typeof serverData === 'string' ? serverData : JSON.stringify(serverData)) || err?.message || 'Unable to cancel order';
                      // also log to console for debugging
                      console.error('Cancel order failed', err);
                      alert(msg);
                    } finally {
                      setIsCancelling(false);
                    }
                  }}>{isCancelling ? 'Cancelling...' : 'Proceed to Cancel'}</button>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default Orders;
