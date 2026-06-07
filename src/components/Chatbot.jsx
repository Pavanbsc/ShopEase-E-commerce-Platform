import { useEffect, useState, useRef } from 'react';
import { FaRobot, FaTimes, FaBox, FaArrowRight, FaCreditCard, FaHeadset } from 'react-icons/fa';
import helpImage from '../assets/help.png';
import '../styles/chatbot.css';
import { getLoggedInUser, getOrdersForUser, getProductById } from '../services/api';

const POS_KEY = 'se_chatbot_pos';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [isSuppressed, setIsSuppressed] = useState(false);
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [showGreeting, setShowGreeting] = useState(true);
  const [conversationMode, setConversationMode] = useState(null); // 'track-order', 'product-help', 'returns', etc.
  const [userOrders, setUserOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [searchProductName, setSearchProductName] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const draggingRef = useRef(false);
  const pointerIdRef = useRef(null);
  const startRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });

  const [pos, setPos] = useState(() => {
    try {
      const raw = localStorage.getItem(POS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [panelPos, setPanelPos] = useState({ top: 0, left: 0 });

  // Calculate optimal panel position based on viewport
  useEffect(() => {
    if (!open) return;

    const calculatePanelPosition = () => {
      const padding = 24;
      const fabSize = 64;
      const isMobile = window.innerWidth <= 480;

      // Dynamic panel dimensions based on viewport
      let panelWidth = isMobile ? Math.min(380, window.innerWidth - padding) : 380;
      let panelHeight = isMobile ? Math.min(600, window.innerHeight - 80) : 600;

      // FAB position
      const fabX = pos?.x ?? (window.innerWidth - padding - fabSize);
      const fabY = pos?.y ?? (window.innerHeight - padding - fabSize);

      let panelLeft = fabX - panelWidth + fabSize;
      let panelTop = fabY - panelHeight;

      // On mobile devices, center the panel horizontally
      if (isMobile) {
        panelLeft = (window.innerWidth - panelWidth) / 2;
        panelTop = Math.max(padding, (window.innerHeight - panelHeight) / 2);
      } else {
        // Adjust if panel goes off-screen
        // Left boundary check
        if (panelLeft < padding) {
          panelLeft = padding;
        }

        // Right boundary check
        if (panelLeft + panelWidth > window.innerWidth - padding) {
          panelLeft = window.innerWidth - panelWidth - padding;
        }

        // Top boundary check
        if (panelTop < padding) {
          panelTop = padding;
        }

        // Bottom boundary check
        if (panelTop + panelHeight > window.innerHeight - padding) {
          panelTop = window.innerHeight - panelHeight - padding;
        }
      }

      setPanelPos({ top: panelTop, left: panelLeft });
    };

    calculatePanelPosition();
    window.addEventListener('resize', calculatePanelPosition);
    return () => window.removeEventListener('resize', calculatePanelPosition);
  }, [open, pos]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Show pulse hint once per session
  useEffect(() => {
    if (!sessionStorage.getItem('se_chatbot_animated')) {
      sessionStorage.setItem('se_chatbot_animated', '1');
    }
  }, []);

  // Auto-focus input when chat opens
  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // Hide chatbot whenever a modal/dialog is open on screen
  useEffect(() => {
    const checkSuppressed = () => {
      const hasModal = Boolean(
        document.querySelector('[role="dialog"][aria-modal="true"], .se-promo-modal-overlay')
      );
      setIsSuppressed(hasModal);
      if (hasModal) {
        setOpen(false);
      }
    };

    checkSuppressed();
    const observer = new MutationObserver(checkSuppressed);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'aria-modal'],
    });

    return () => observer.disconnect();
  }, []);

  const savePos = (p) => {
    try {
      localStorage.setItem(POS_KEY, JSON.stringify(p));
    } catch {}
  };

  const addBotMessage = (text, options = null) => {
    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, { type: 'bot', text, options, timestamp: new Date() }]);
      setIsTyping(false);
    }, 600);
  };

  const addUserMessage = (text) => {
    setMessages((prev) => [...prev, { type: 'user', text, timestamp: new Date() }]);
    setShowWelcome(false);
  };

  const formatOrderMessage = (order) => {
    const returnStatusLower = (order.returnStatus || '').toLowerCase();
    const hasReturn = returnStatusLower && !['not_requested', 'none', ''].includes(returnStatusLower);
    const status = hasReturn ? 'Product Returned' : (order.status || 'Processing');
    const statusColor = {
      'pending': '⏳',
      'processing': '🔄',
      'shipped': '📦',
      'delivered': '✅',
      'cancelled': '❌',
    };
    const icon = hasReturn ? '🔁' : (statusColor[(order.status || '').toLowerCase()] || '📋');
    
    return `${icon} **Order #${order.id}**\n• Date: ${new Date(order.createdAt).toLocaleDateString()}\n• Status: ${status}\n• Total: ₹${order.totalAmount || 0}\n• Items: ${order.items?.length || 0}`;
  };

  const formatProductMessage = (product) => {
    if (!product) return 'Product not found.';
    
    return `📦 **${product.name}**\n\n**Price:** ₹${product.price}\n**Category:** ${product.category}\n**Stock:** ${product.stock > 0 ? `${product.stock} items available` : 'Out of stock'}\n\n**Description:**\n${product.description || 'No description available'}\n\n**Rating:** ${product.rating ? `${product.rating}/5 ⭐` : 'Not rated yet'}\n**Warranty:** ${product.warranty || 'N/A'}`;
  };

  const fetchUserOrders = async (mode = 'track-order') => {
    setIsLoadingOrders(true);
    try {
      const user = getLoggedInUser();
      if (!user) {
        addBotMessage("Please log in to track your orders. You'll need to provide your credentials to access your order history.");
        setConversationMode(null);
        setIsLoadingOrders(false);
        return;
      }

      let orders = await getOrdersForUser(user.id);
      
      // Filter orders based on mode - handle case-insensitive status
      if (orders && orders.length > 0) {
        if (mode === 'track-order') {
          // Show only non-delivered orders (Pending, Processing, Shipped)
          orders = orders.filter(o => {
            const status = (o.status || '').toLowerCase();
            return status !== 'delivered' && status !== 'cancelled';
          });
        } else if (mode === 'product-help') {
          // Show only delivered or cancelled orders
          orders = orders.filter(o => {
            const status = (o.status || '').toLowerCase();
            return status === 'delivered' || status === 'completed' || status === 'done' || status === 'cancelled';
          });
        } else if (mode === 'returns') {
          // Show only cancelled orders
          orders = orders.filter(o => {
            const status = (o.status || '').toLowerCase();
            return status === 'cancelled' || status === 'return_requested' || status === 'returned';
          });
        }
      }

      if (orders && orders.length > 0) {
        setUserOrders(orders);
        const orderListText = `Great! You have ${orders.length} order${orders.length > 1 ? 's' : ''}. Here they are:`;
        addBotMessage(orderListText);
        setMessages((prev) => [...prev, { 
          type: 'bot', 
          orderList: orders,
          timestamp: new Date() 
        }]);
      } else {
        const noOrdersMessages = {
          'track-order': "You don't have any pending orders. All your orders have been delivered! 🎉",
          'product-help': "You don't have any delivered orders yet to check product details.",
          'returns': "Great news! You don't have any cancelled orders.",
        };
        addBotMessage(noOrdersMessages[mode] || "No orders found.");
        setConversationMode(null);
      }
    } catch (error) {
      addBotMessage("Sorry, I'm having trouble fetching your orders. Please try again later or contact our support team.");
      setConversationMode(null);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const handleOrderSelection = async (order) => {
    setSelectedOrder(order);
    addUserMessage(`Show me details for Order #${order.id}`);
    
    // Format address properly - check multiple field variations
    let addressText = 'Not specified';
    
    // Check all possible address fields
    const possibleAddressFields = [
      order.deliveryAddress,
      order.shippingAddress,
      order.address,
      order.billingAddress,
      order.recipientAddress,
      order.orderAddress
    ];
    
    for (const addr of possibleAddressFields) {
      if (addr) {
        if (typeof addr === 'string' && addr.trim()) {
          addressText = addr;
          break;
        } else if (typeof addr === 'object') {
          const parts = [];
          if (addr.street || addr.Address) parts.push(addr.street || addr.Address);
          if (addr.city || addr.City) parts.push(addr.city || addr.City);
          if (addr.state || addr.State) parts.push(addr.state || addr.State);
          if (addr.pincode || addr.zipCode || addr.Pincode || addr.ZipCode) 
            parts.push(addr.pincode || addr.zipCode || addr.Pincode || addr.ZipCode);
          if (addr.country || addr.Country) parts.push(addr.country || addr.Country);
          
          if (parts.length > 0) {
            addressText = parts.join(', ');
            break;
          }
        }
      }
    }

    // If backend uses separate address fields (addressLine1, city, postalCode, etc.), assemble them
    if (addressText === 'Not specified') {
      const addrParts = [];
      if (order.addressLine1) addrParts.push(order.addressLine1);
      if (order.addressLine2) addrParts.push(order.addressLine2);
      const cityState = [order.city, order.state].filter(Boolean).join(', ');
      if (cityState) addrParts.push(cityState + (order.postalCode ? ` - ${order.postalCode}` : ''));
      else if (order.postalCode) addrParts.push(order.postalCode);
      if (order.country) addrParts.push(order.country);

      const contactParts = [];
      if (order.name) contactParts.push(order.name);
      if (order.phone) contactParts.push(`Phone: ${order.phone}`);

      if (addrParts.length > 0) {
        // Prefer showing contact (name/phone) followed by assembled address
        addressText = (contactParts.length > 0 ? contactParts.join(' — ') + ' — ' : '') + addrParts.join(', ');
      }
    }
    
    const orderDetails = `
📋 **Order Details**

**Order ID:** ${order.id}
**Order Date:** ${new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
**Status:** ${order.status || 'Processing'}
**Total Amount:** ₹${order.totalAmount || 0}

**Items Ordered:**
${order.items?.map((item, i) => {
  const itemInfo = `${i + 1}. ${item.productName || 'Product'}`;
  const qty = item.quantity || 1;
  const price = item.price || 0;
  const subtotal = price * qty;
  return `  ${itemInfo}\n     Qty: ${qty} × ₹${price} = ₹${subtotal}`;
}).join('\n') || 'No items'}

**Delivery Address:**
📍 ${addressText}

**Estimated Delivery:** ${order.expectedDeliveryDate ? new Date(order.expectedDeliveryDate).toLocaleDateString('en-IN') : 'To be updated'}

${order.trackingNumber ? `**Tracking Number:** ${order.trackingNumber}` : ''}

Is there anything specific about this order you'd like help with?`;

    addBotMessage(orderDetails);
  };

  const handleProductSearch = async (productName) => {
    if (!productName.trim()) {
      addBotMessage("Please provide a product name to search for.");
      return;
    }

    setIsLoadingOrders(true);
    try {
      // For now, we'll show a message asking for product ID
      // In a real scenario, you'd have a search endpoint
      addBotMessage(`I couldn't find a direct search endpoint. However, you can browse our products by category on the main page. What category interests you? (Electronics, Fashion, Mobiles, Laptops, etc.)`);
    } catch (error) {
      addBotMessage("I'm having trouble searching for products. Please try browsing our categories on the main page.");
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const handleQuickAction = (action) => {
    if (action === 'track') {
      setConversationMode('track-order');
      addUserMessage("I'd like to track my orders");
      addBotMessage("Fetching your active orders...");
      fetchUserOrders('track-order');
    } else if (action === 'product') {
      setConversationMode('product-help');
      addUserMessage("I need product help");
      addBotMessage("Fetching your completed orders to show product details...");
      fetchUserOrders('product-help');
    } else if (action === 'returns') {
      setConversationMode('returns');
      addUserMessage("I want to return or exchange an item");
      addBotMessage("Fetching your cancelled orders...");
      fetchUserOrders('returns');
    } else if (action === 'payments') {
      addUserMessage("I have a payment question");
      const paymentInfo = `
💳 **Payment & Refund Help**

**Payment Methods Accepted:**
✓ Credit/Debit Cards (Visa, Mastercard, Amex)
✓ Net Banking
✓ UPI (Google Pay, PhonePe, PayTM)
✓ Wallet
✓ EMI Options (on selected orders)

**Common Payment Issues:**

🔴 **Payment Failed**: Retry payment. Check your card/account details. Contact your bank if issue persists.

🟡 **Amount Deducted but Order Not Placed**: Our system is verifying. If not resolved in 24 hours, contact support.

🟢 **Refund Status**: Refunds appear in 3-5 business days after verification. Check your bank account.

**Refund Exceptions:**
• Cancelled orders: 3-5 business days
• Failed payments: Already reversed by bank
• Returns: 3-5 days after inspection

**Need more help?** Contact our support team!`;
      addBotMessage(paymentInfo);
    } else if (action === 'support') {
      addUserMessage("I need immediate support");
      const supportInfo = `
📞 **Customer Support**

We're here to help 24/7!

**Support Channels:**
📧 Email: support@shopease.com
💬 Live Chat: Available 9 AM - 9 PM IST
📱 Mobile App: Chat feature in your profile
☎️ Phone: +91-XXXX-XXXX-XXXX (coming soon)

**Response Times:**
• Chat: Usually within 5-10 minutes
• Email: Within 24 hours
• Phone: Connect immediately during business hours

**For Urgent Issues:**
1. Order not placed successfully
2. Payment issues
3. Damaged product delivery
4. Missing items

What's your concern? I'll help or connect you with our team!`;
      addBotMessage(supportInfo);
    }
  };

  const handleSendMessage = () => {
    if (!userInput.trim()) return;
    
    if (conversationMode === 'product-help') {
      addUserMessage(userInput);
      handleProductSearch(userInput);
    } else if (conversationMode === 'track-order') {
      // Generic response for other queries during order tracking
      addUserMessage(userInput);
      addBotMessage("You can select one of your orders above to view details, or type 'back' to return to the main menu.");
    } else {
      addUserMessage(userInput);
    }
    
    setUserInput('');
  };

  const handleOpen = (e) => {
    if (draggingRef.current) return;
    setOpen(true);
    setShowGreeting(false);
    sessionStorage.setItem('se_chatbot_animated', '1');
  };

  const handleClose = () => {
    setOpen(false);
    setShowGreeting(true);
  };

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    draggingRef.current = false;
    pointerIdRef.current = e.pointerId;
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = pos?.x ?? (window.innerWidth - 24 - 64);
    const origY = pos?.y ?? (window.innerHeight - 24 - 64);
    startRef.current = { x: startX, y: startY, origX, origY };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    const moved = Math.hypot(dx, dy) > 4;
    if (moved) draggingRef.current = true;
    const nextX = startRef.current.origX + dx;
    const nextY = startRef.current.origY + dy;
    const clampedX = clamp(nextX, 8, window.innerWidth - 64 - 8);
    const clampedY = clamp(nextY, 8, window.innerHeight - 64 - 8);
    setPos({ x: clampedX, y: clampedY });
  };

  const onPointerUp = (e) => {
    try {
      e.target.releasePointerCapture && e.target.releasePointerCapture(e.pointerId);
    } catch {}
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    if (draggingRef.current) {
      savePos(pos);
    }

    // small timeout to allow click handler to see draggingRef
    setTimeout(() => {
      draggingRef.current = false;
    }, 10);
  };

  const fabStyle = pos
    ? { left: `${pos.x}px`, top: `${pos.y}px`, right: 'auto', bottom: 'auto' }
    : undefined;

  const rootStyle = isSuppressed
    ? { ...(fabStyle || {}), display: 'none' }
    : fabStyle;

  return (
    <div className="se-chatbot-root" style={rootStyle}>
      {!open && showGreeting && (
        <div className="se-greeting-bubble">
          <div className="se-greeting-content">
            <p className="se-greeting-text">👋 Hi! I'm ShopEase Assistant</p>
            <p className="se-greeting-subtext">Need help with your order?</p>
          </div>
          <div className="se-greeting-arrow"></div>
        </div>
      )}

      {!open && (
        <button
          className="se-chatbot-fab se-fab-animate"
          aria-label="Open chat"
          onClick={handleOpen}
          onPointerDown={onPointerDown}
          title="ShopEase Assistant"
        >
          <img src={helpImage} alt="Help" className="se-fab-image" />
        </button>
      )}

      {open && (
        <div className="se-chatbot-panel se-panel-open" style={{ top: `${panelPos.top}px`, left: `${panelPos.left}px` }}>
          <div className="se-chatbot-header">
            <div className="se-header-content">
              <div className="se-header-icon">
                <FaRobot />
              </div>
              <div className="se-header-text">
                <h3>ShopEase Assistant</h3>
                <p>Always here to help</p>
              </div>
            </div>
            <button className="se-chatbot-close" onClick={handleClose} aria-label="Close">
              <FaTimes />
            </button>
          </div>

          <div className="se-chatbot-messages">
            {showWelcome && messages.length === 0 && (
              <div className="se-welcome-container">
                <div className="se-welcome-icon">
                  <FaRobot />
                </div>
                <h4>Welcome to ShopEase!</h4>
                <p>Your AI-powered shopping assistant is ready to help you find the perfect products and resolve any concerns.</p>
              </div>
            )}

            {messages.map((msg, idx) => (
              <div key={idx}>
                {msg.orderList && (
                  <div className="se-order-list">
                    {msg.orderList.map((order) => (
                      <div
                        key={order.id}
                        className="se-order-item"
                        onClick={() => handleOrderSelection(order)}
                      >
                        <div className="se-order-item-header">
                          <span className="se-order-id">Order #{order.id}</span>
                          <span className={`se-order-status se-status-${order.status?.toLowerCase().replace(' ', '-')}`}>
                            {order.status || 'Processing'}
                          </span>
                        </div>
                        <div className="se-order-item-details">
                          <p>📅 {new Date(order.createdAt).toLocaleDateString()}</p>
                          <p>💰 ₹{order.totalAmount || 0}</p>
                          <p>📦 {order.items?.length || 0} items</p>
                          <p>📍 {order.deliveryAddress ? (typeof order.deliveryAddress === 'string' ? order.deliveryAddress.substring(0, 40) + (order.deliveryAddress.length > 40 ? '...' : '') : 'Address on file') : 'Not specified'}</p>
                        </div>
                        <button className="se-order-select-btn">View Details ↗</button>
                      </div>
                    ))}
                  </div>
                )}
                {msg.type && !msg.orderList && (
                  <div className={`se-message se-message-${msg.type}`}>
                    <div className="se-message-bubble">
                      {msg.text && msg.text.split('\n').map((line, i) => (
                        <div key={i}>
                          {line.includes('**') ? (
                            line.split(/\*\*(.*?)\*\*/).map((part, j) => 
                              j % 2 === 1 ? <strong key={j}>{part}</strong> : <span key={j}>{part}</span>
                            )
                          ) : (
                            line
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="se-message se-message-bot">
                <div className="se-message-bubble se-typing-bubble">
                  <div className="se-typing-dot"></div>
                  <div className="se-typing-dot"></div>
                  <div className="se-typing-dot"></div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {showWelcome && messages.length === 0 && (
            <div className="se-quick-actions">
              <p className="se-quick-label">Quick Help</p>
              <button className="se-quick-btn" onClick={() => handleQuickAction('track')}>
                <FaBox />
                <span>Track Order</span>
              </button>
              <button className="se-quick-btn" onClick={() => handleQuickAction('product')}>
                <FaArrowRight />
                <span>Product Help</span>
              </button>
              <button className="se-quick-btn" onClick={() => handleQuickAction('returns')}>
                <FaArrowRight />
                <span>Returns & Exchange</span>
              </button>
              <button className="se-quick-btn" onClick={() => handleQuickAction('payments')}>
                <FaCreditCard />
                <span>Payments</span>
              </button>
              <button className="se-quick-btn" onClick={() => handleQuickAction('support')}>
                <FaHeadset />
                <span>Contact Support</span>
              </button>
            </div>
          )}

          <div className="se-chatbot-input-area">
            {conversationMode && (
              <button
                className="se-back-btn"
                onClick={() => {
                  setConversationMode(null);
                  setSelectedOrder(null);
                  setUserOrders([]);
                  setSearchProductName('');
                  setMessages([]);
                  setShowWelcome(true);
                }}
                title="Back to main menu"
              >
                ← Back
              </button>
            )}
            <input
              ref={inputRef}
              type="text"
              placeholder={conversationMode === 'product-help' ? "Enter product name..." : "Type your message..."}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              className="se-input-field"
              disabled={isTyping || isLoadingOrders}
            />
            <button
              className="se-send-btn"
              onClick={handleSendMessage}
              disabled={!userInput.trim() || isTyping || isLoadingOrders}
              aria-label="Send message"
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
