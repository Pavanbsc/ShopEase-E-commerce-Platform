import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  FaArrowLeft, FaCheckCircle, FaClock, FaMoneyBillWave, FaTruck,
  FaBox, FaShippingFast, FaHome, FaMapMarkerAlt
} from 'react-icons/fa';
import TopNavbar from '../components/TopNavbar';
import Footer from '../components/Footer';
import { getLoggedInUser, getOrderById, cancelOrder, requestReturnForOrder } from '../services/api';
import { toast } from 'react-toastify';
import '../styles/orders.css';

const TRACK_STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const RETURN_STEPS = ['REQUESTED', 'APPROVED', 'PICKED_UP', 'RECEIVED', 'REFUNDED'];

const labels = {
  PLACED: 'Order Placed',
  CONFIRMED: 'Confirmed',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REQUESTED: 'Return Requested',
  APPROVED: 'Return Approved',
  PICKED_UP: 'Picked Up',
  RECEIVED: 'Received',
  REFUNDED: 'Refunded',
  REJECTED: 'Rejected',
};

const step_icons = {
  PLACED: <FaBox />,
  CONFIRMED: <FaCheckCircle />,
  PACKED: <FaBox />,
  SHIPPED: <FaTruck />,
  OUT_FOR_DELIVERY: <FaShippingFast />,
  DELIVERED: <FaHome />,
  REQUESTED: <FaBox />,
  APPROVED: <FaCheckCircle />,
  PICKED_UP: <FaTruck />,
  RECEIVED: <FaHome />,
  REFUNDED: <FaMoneyBillWave />,
  REJECTED: <FaClock />,
};

const formatCurrency = (paise) => `₹${(Number(paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const formatDate = (value) => (value ? new Date(value).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-');

function TrackOrder() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const [user] = useState(() => getLoggedInUser());
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [cancelOption, setCancelOption] = useState('Ordered by mistake');
  const [returnOption, setReturnOption] = useState('Product arrived damaged');
  const [customReason, setCustomReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [isRequestingReturn, setIsRequestingReturn] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getOrderById(orderId);
        if (user.role !== 'ADMIN' && Number(data.userId) !== Number(user.id)) {
          setError('You are not allowed to view this order.');
          setOrder(null);
        } else {
          setOrder(data);
        }
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to fetch order details.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [navigate, orderId, user]);

  const activeStep = useMemo(() => {
    if (!order?.status) return 0;
    const idx = TRACK_STEPS.indexOf(order.status);
    return idx >= 0 ? idx : 0;
  }, [order?.status]);

  const progressPercentage = ((activeStep + 1) / TRACK_STEPS.length) * 100;
  const returnStepIndex = useMemo(() => {
    const status = String(order?.returnStatus || '').toUpperCase();
    const idx = RETURN_STEPS.indexOf(status);
    return idx >= 0 ? idx : -1;
  }, [order?.returnStatus]);

  const returnProgressPercentage = returnStepIndex >= 0 ? ((returnStepIndex + 1) / RETURN_STEPS.length) * 100 : 0;
  const canRequestReturn = String(order?.status || '').toUpperCase() === 'DELIVERED'
    && (!order?.returnStatus || String(order.returnStatus).toUpperCase() === 'NOT_REQUESTED');
  const hasReturnFlow = Boolean(order?.returnStatus && String(order.returnStatus).toUpperCase() !== 'NOT_REQUESTED');

  return (
    <div className="se-dashboard-page">
      <TopNavbar />
      <main className="se-main-content track-main">
        <section className="se-home-section">
          {/* Back Button */}
          <button type="button" className="back-button" onClick={() => navigate('/orders')}>
            <FaArrowLeft /> Back to Orders
          </button>

          {/* Loading */}
          {loading && (
            <div className="state-container loading-state">
              <div className="spinner"></div>
              <p>Loading order details...</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="state-container error-state">
              <div className="error-icon-box">
                <FaTruck />
              </div>
              <h3>Unable to Load Order</h3>
              <p>{error}</p>
            </div>
          )}

          {/* Order Details */}
          {!loading && !error && order && (
            <>
              {/* Header Card */}
              <div className="track-header-card">
                <div className="header-top">
                  <div className="header-title">
                    <h1>Order #{order.id}</h1>
                    <p className="order-date-text">{formatDate(order.createdAt)}</p>
                  </div>
                    <div style={{display:'flex', gap:12, alignItems:'center'}}>
                      <div className={`status-badge-large status-${String(order.status || '').toLowerCase()}`}>
                        <span className="status-icon">{step_icons[order.status] || <FaTruck />}</span>
                        <span>{labels[order.status] || order.status}</span>
                      </div>
                      {['SHIPPED','OUT_FOR_DELIVERY','DELIVERED','CANCELLED'].indexOf(String(order.status || '').toUpperCase()) === -1 && (
                        <button className="cancel-btn" onClick={() => { setShowCancelModal(true); setCancelOption('Ordered by mistake'); setCustomReason(''); }}>Cancel Order</button>
                      )}
                      {canRequestReturn && (
                        <button className="cancel-btn" onClick={() => { setShowReturnModal(true); setReturnOption('Product arrived damaged'); setCustomReason(''); }}>
                          Return Product
                        </button>
                      )}
                      {!canRequestReturn && hasReturnFlow && (
                        <button className="cancel-btn" onClick={() => setShowReturnModal(true)}>
                          Track Return
                        </button>
                      )}
                    </div>
                </div>

                <div className="header-info-grid">
                  <div className="info-card">
                    <span className="info-icon">₹</span>
                    <div>
                      <p className="info-label">Total Amount</p>
                      <p className="info-value">{formatCurrency(order.totalAmountPaise)}</p>
                    </div>
                  </div>
                  <div className="info-card">
                    <span className="info-icon">💳</span>
                    <div>
                      <p className="info-label">Payment Method</p>
                      <p className="info-value">{order.paymentMethod}</p>
                    </div>
                  </div>
                  {order.paymentMethod === 'COD' && (
                    <div className="info-card">
                      <span className="info-icon">📦</span>
                      <div>
                        <p className="info-label">Payment Status</p>
                        <p className={`info-value cod-${String(order.codPaymentStatus || '').toLowerCase()}`}>
                          {order.codPaymentStatus}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="progress-section">
                <div className="progress-container">
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${progressPercentage}%` }}></div>
                  </div>
                  <p className="progress-text">{Math.round(progressPercentage)}% Complete</p>
                </div>
              </div>

              {/* Timeline */}
              <div className="timeline-section">
                <h2 className="timeline-title">Delivery Timeline</h2>
                <div className="timeline-container">
                  {TRACK_STEPS.map((step, index) => {
                    const done = index <= activeStep && order.status !== 'CANCELLED';
                    const isCurrent = index === activeStep && order.status !== 'CANCELLED';
                    return (
                      <div key={step} className={`timeline-item ${done ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                        <div className={`timeline-marker ${done ? 'done' : ''} ${isCurrent ? 'active' : ''}`}>
                          {done ? <FaCheckCircle /> : (isCurrent ? <FaClock /> : <div className="pending-dot"></div>)}
                        </div>
                        <div className="timeline-content">
                          <h4 className="timeline-label">{labels[step]}</h4>
                          <p className="timeline-status">{done ? '✓ Completed' : (isCurrent ? 'In Progress' : 'Pending')}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {hasReturnFlow && (
                <div className="timeline-section">
                  <h2 className="timeline-title">Return Tracking</h2>
                  <div className="timeline-container">
                    {RETURN_STEPS.map((step, index) => {
                      const done = index <= returnStepIndex;
                      const isCurrent = index === returnStepIndex;
                      return (
                        <div key={step} className={`timeline-item ${done ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                          <div className={`timeline-marker ${done ? 'done' : ''} ${isCurrent ? 'active' : ''}`}>
                            {done ? <FaCheckCircle /> : (isCurrent ? <FaClock /> : <div className="pending-dot"></div>)}
                          </div>
                          <div className="timeline-content">
                            <h4 className="timeline-label">{labels[step]}</h4>
                            <p className="timeline-status">{done ? '✓ Completed' : (isCurrent ? 'In Progress' : 'Pending')}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="progress-container" style={{ marginTop: '1rem' }}>
                    <div className="progress-bar-track">
                      <div className="progress-bar-fill" style={{ width: `${returnProgressPercentage}%` }}></div>
                    </div>
                    <p className="progress-text">{Math.round(returnProgressPercentage)}% Return Progress</p>
                    <p className="progress-text">Tracking ID: {order.returnTrackingNumber || '-'}</p>
                  </div>
                </div>
              )}

              {/* Items Section */}
              <div className="order-items-section">
                <h2 className="section-title">Order Items</h2>
                <div className="items-container">
                  {(order.items || []).map((item) => (
                    <div className="item-card" key={item.id}>
                      <div className="item-image">
                        <img 
                          src={item.imageUrl || 'https://via.placeholder.com/100x100'} 
                          alt={item.productName}
                        />
                      </div>
                      <div className="item-content">
                        <h3 className="item-title">{item.productName}</h3>
                        <div className="item-details-grid">
                          <div className="detail">
                            <span className="detail-label">Quantity</span>
                            <span className="detail-value">{item.quantity}</span>
                          </div>
                          <div className="detail">
                            <span className="detail-label">Price</span>
                            <span className="detail-value">{formatCurrency(item.pricePaise)}</span>
                          </div>
                          <div className="detail">
                            <span className="detail-label">Total</span>
                            <span className="detail-value total">{formatCurrency(item.pricePaise * item.quantity)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary Card */}
              <div className="summary-card">
                <h2 className="summary-title">Order Summary</h2>
                <div className="summary-details">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>{formatCurrency(order.totalAmountPaise)}</span>
                  </div>
                  <div className="summary-row total-row">
                    <span>Total Amount</span>
                    <span>{formatCurrency(order.totalAmountPaise)}</span>
                  </div>
                </div>
              </div>
              {showCancelModal && (
                <div className="modal-overlay">
                  <div className="modal-card">
                    <h3>Cancel Order #{order.id}</h3>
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
                          const updated = await cancelOrder(order.id, reason);
                          try { window.dispatchEvent(new CustomEvent('orderCancelled', { detail: updated })); } catch(e) {}
                          toast.success('Order cancelled successfully');

                          setShowCancelModal(false);
                          const data = await getOrderById(orderId);
                          setOrder(data);
                        } catch (err) {
                          const serverData = err?.response?.data;
                          const msg = serverData?.message || (typeof serverData === 'string' ? serverData : JSON.stringify(serverData)) || err?.message || 'Unable to cancel order';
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

              {showReturnModal && (
                <div className="modal-overlay">
                  <div className="modal-card">
                    <h3>{canRequestReturn ? `Return Order #${order.id}` : `Track Return #${order.id}`}</h3>
                    {canRequestReturn ? <p>Please select a reason for the return request</p> : <p>Your return request is already in progress.</p>}
                    {canRequestReturn ? (
                      <>
                        <div className="reason-options">
                          <label>
                            <input type="radio" name="returnReason" value="Product arrived damaged" checked={returnOption === 'Product arrived damaged'} onChange={() => setReturnOption('Product arrived damaged')} />
                            <span>Product arrived damaged</span>
                          </label>
                          <label>
                            <input type="radio" name="returnReason" value="Wrong item received" checked={returnOption === 'Wrong item received'} onChange={() => setReturnOption('Wrong item received')} />
                            <span>Wrong item received</span>
                          </label>
                          <label>
                            <input type="radio" name="returnReason" value="Quality issue" checked={returnOption === 'Quality issue'} onChange={() => setReturnOption('Quality issue')} />
                            <span>Quality issue</span>
                          </label>
                          <label>
                            <input type="radio" name="returnReason" value="Other" checked={returnOption === 'Other'} onChange={() => setReturnOption('Other')} />
                            <span>Other reason</span>
                          </label>
                        </div>
                        {returnOption === 'Other' && (
                          <textarea placeholder="Please tell us why you'd like to return this product..." value={customReason} onChange={(e) => setCustomReason(e.target.value)} />
                        )}
                        <div className="modal-footer">
                          <button className="secondary-button" onClick={() => setShowReturnModal(false)}>Keep Product</button>
                          <button className="primary-button" disabled={isRequestingReturn} onClick={async () => {
                            setIsRequestingReturn(true);
                            try {
                              const reason = returnOption === 'Other' ? customReason || 'Other' : returnOption;
                              const updated = await requestReturnForOrder(order.id, reason);
                              toast.success('Return request submitted');
                              setShowReturnModal(false);
                              const data = await getOrderById(orderId);
                              setOrder(data);
                              try { window.dispatchEvent(new CustomEvent('orderReturned', { detail: updated })); } catch (e) {}
                            } catch (err) {
                              const serverData = err?.response?.data;
                              const msg = serverData?.message || (typeof serverData === 'string' ? serverData : JSON.stringify(serverData)) || err?.message || 'Unable to request return';
                              console.error('Return request failed', err);
                              alert(msg);
                            } finally {
                              setIsRequestingReturn(false);
                            }
                          }}>{isRequestingReturn ? 'Submitting...' : 'Proceed to Return'}</button>
                        </div>
                      </>
                    ) : (
                      <div className="summary-details">
                        <div className="summary-row">
                          <span>Return Status</span>
                          <span>{labels[order.returnStatus] || order.returnStatus}</span>
                        </div>
                        <div className="summary-row">
                          <span>Tracking ID</span>
                          <span>{order.returnTrackingNumber || '-'}</span>
                        </div>
                        <div className="summary-row">
                          <span>Reason</span>
                          <span>{order.returnReason || '-'}</span>
                        </div>
                        <div className="modal-footer">
                          <button className="primary-button" onClick={() => setShowReturnModal(false)}>Close</button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default TrackOrder;
