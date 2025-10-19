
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
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) loadOrders();
  }, [isAuthenticated]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const ordersData = await OrderApi.getAll();
      setOrders(ordersData);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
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
                        {new Date(order.orderDate).toLocaleString()}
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
                <div className="modal-order-items">
                  {modalOrder.orderItems?.map((item) => (
                    <div
                      key={item.id}
                      className="modal-item"
                      style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                    >
                      <img
                        src={item.product?.imageUrl || 'https://placehold.co/50x50?text=No+Image'}
                        alt={item.product?.name || 'No Image'}
                        style={{
                          width: '50px',
                          height: '50px',
                          objectFit: 'cover',
                          borderRadius: '4px'
                        }}
                      />
                      <div>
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
