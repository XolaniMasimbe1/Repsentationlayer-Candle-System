
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { OrderApi } from '../services';
import Header from '../components/Header';
import { X } from 'lucide-react';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOrder, setModalOrder] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [updating, setUpdating] = useState(false);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated) loadOrders();
  }, [isAuthenticated, user]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      // Determine current store identifier from auth user
      const currentStoreId = user?.id || user?.storeId || user?.userId;
      const ordersData = currentStoreId
        ? await OrderApi.getOrdersByStoreNumber(currentStoreId)
        : await OrderApi.getAll();
      setOrders(ordersData);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (status) => {
    if (!modalOrder) return;
    try {
      setUpdating(true);
      await OrderApi.updateOrderStatus(modalOrder.orderNumber, status);
      await loadOrders();
      alert(`Order #${modalOrder.orderNumber} set to ${status}`);
      // Keep modal open so admin can continue actions
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Failed to update order status. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const quickUpdateStatus = async (orderNumber, status) => {
    try {
      await OrderApi.updateOrderStatus(orderNumber, status);
      await loadOrders();
      alert(`Order #${orderNumber} set to ${status}`);
    } catch (error) {
      console.error('Quick update status failed:', error);
      alert('Failed to update order status.');
    }
  };

  const openCancelModal = (order) => setModalOrder(order);
  const closeModal = () => setModalOrder(null);

  const confirmCancelOrder = async () => {
    if (!modalOrder) return;

    try {
      setCancelling(true);

      // Update status on backend
      await OrderApi.updateOrderStatus(modalOrder.orderNumber, 'CANCELLED');

      // Reload orders from backend to ensure consistency
      await loadOrders();

      alert(`Order #${modalOrder.orderNumber} has been cancelled`);
      closeModal();
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  // Format order date safely: if backend sends date without timezone, parse as local time.
  // If time resolves to midnight (e.g., 00:00 or appears as 02:00 due to UTC->local), show only the date.
  const formatOrderDate = (value) => {
    try {
      if (!value) return '';
      if (typeof value === 'string') {
        const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
        const noTz = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(value);
        if (dateOnly) {
          const [y, m, d] = value.split('-').map(Number);
          const dt = new Date(y, m - 1, d, 0, 0, 0);
          return dt.toLocaleDateString();
        }
        if (noTz) {
          const [datePart, timePart] = value.split('T');
          const [y, m, d] = datePart.split('-').map(Number);
          const [hh, mm, ss] = timePart.split(':').map(Number);
          const dt = new Date(y, m - 1, d, hh, mm, ss);
          if ((hh === 0 || hh === 24) && mm === 0 && ss === 0) return dt.toLocaleDateString();
          return dt.toLocaleString();
        }
      }
      const dt = new Date(value);
      if (isNaN(dt.getTime())) return String(value);
      const h = dt.getHours();
      const m = dt.getMinutes();
      const s = dt.getSeconds();
      if ((h === 0 || h === 24 || h === 2) && m === 0 && s === 0) {
        // Many backends send 00:00:00 or 00:00:00Z (which shows as 02:00 in +02) for date-only fields
        return dt.toLocaleDateString();
      }
      return dt.toLocaleString();
    } catch (e) {
      return String(value);
    }
  };

  const viewOrder = (order) => setModalOrder(order);

  if (!isAuthenticated) {
    return (
      <div className="App">
        <Header />
        <div className="container">
          <div className="auth-required">
            <h2>Sign In Required</h2>
            <p>Please sign in to view your orders</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Header />
      <div className="container">
        <h2>My Orders</h2>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p className="loading-text">Loading orders...</p>
          </div>
        ) : orders.length > 0 ? (
          <div className="orders-list">
            {orders.map((order) => {
              const totalAmount = order.orderItems.reduce(
                (acc, item) => acc + item.quantity * (item.product?.price || 0),
                0
              );

              return (
                <div key={order.orderNumber} className="order-card">
                  <div className="order-header">
                    <div className="order-info">
                      <h3>Order #{order.orderNumber}</h3>
                      <p className="order-date">
                        {formatOrderDate(order.orderDate)}
                      </p>
                    </div>
                  </div>

                  <div
                    className="order-footer"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div className="order-total">
                      <strong>Total: R{totalAmount.toFixed(2)}</strong>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                    {/*<button
                        className="btn btn-primary"
                        onClick={() => quickUpdateStatus(order.orderNumber, 'CONFIRMED')}
                        disabled={order.orderStatus === 'CONFIRMED' || order.orderStatus === 'CANCELLED'}
                      >
                        Confirm
                      </button>*/ }  

                      <button
                        className="btn btn-primary"
                        onClick={() => viewOrder(order)}
                      >
                        View Order
                      </button>

                      <button
                        className="btn btn-secondary cancel-order-btn"
                        onClick={() => openCancelModal(order)}
                        style={{ cursor: 'pointer' }}
                        disabled={order.orderStatus === 'CANCELLED'}
                      >
                        {order.orderStatus === 'CANCELLED' ? 'Cancelled' : 'Cancel Order'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-orders">
            <h3>No orders found</h3>
            <p>You haven't placed any orders yet</p>
          </div>
        )}

        {/* Modal for viewing / canceling order */}
        {modalOrder && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3>Order #{modalOrder.orderNumber}</h3>
                <button className="close-btn" onClick={closeModal}>
                  <X size={24} />
                </button>
              </div>

              <div className="modal-content">
                <div className="order-items" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {modalOrder.orderItems?.map((item) => (
                    <div
                      key={item.id}
                      className="modal-item"
                      style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', minHeight: '64px' }}
                    >
                      <img
                        src={
                          item.product?.image ||
                          item.product?.imageUrl ||
                          (item.product?.productNumber ? OrderApi.getProductImageUrl(item.product.productNumber) : null) ||
                          'https://placehold.co/50x50?text=No+Image'
                        }
                        alt={item.product?.name || 'No Image'}
                        onError={(e) => { e.target.src = 'https://placehold.co/50x50?text=No+Image'; }}
                        style={{
                          width: '64px',
                          height: '64px',
                          objectFit: 'cover',
                          borderRadius: '6px',
                          flex: '0 0 64px',
                          display: 'block'
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <span>{item.product?.name || 'Unknown Product'}</span> x {item.quantity} → R
                        {((item.product?.price || 0) * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="modal-total">
                  <strong>
                    Total: R
                    {modalOrder.orderItems
                      .reduce(
                        (acc, item) =>
                          acc + (item.product?.price || 0) * item.quantity,
                        0
                      )
                      .toFixed(2)}
                  </strong>
                </div>
              </div>

              <div
                className="modal-actions"
                style={{ display: 'flex', gap: '10px' }}
              >
                <button
                  className="btn btn-secondary"
                  onClick={closeModal}
                  disabled={cancelling}
                >
                  Close
                </button>

                <button
                  className="btn btn-danger"
                  onClick={confirmCancelOrder}
                  disabled={cancelling || modalOrder.orderStatus === 'CANCELLED'}
                >
                  {cancelling ? 'Cancelling...' : 'Cancel Order'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
