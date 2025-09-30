import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { OrderApi } from '../services';
import Header from '../components/Header';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      loadOrders();
    }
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
            {orders.map(order => (
              <div key={order.orderNumber} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <h3>Order #{order.orderNumber}</h3>
                    <p className="order-date">
                      {new Date(order.orderDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="order-status">
                    <span className={`status-badge ${order.orderStatus?.toLowerCase() || 'pending'}`}>
                      {order.orderStatus || 'Pending'}
                    </span>
                  </div>
                </div>
                
                <div className="order-items">
                  {order.orderItems?.map(item => (
                    <div key={item.id} className="order-item">
                      <img 
                        src={item.product?.image || item.product?.productImage || 'https://via.placeholder.com/60x60?text=No+Image'} 
                        alt={item.product?.name || 'Product'}
                        className="order-item-image"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/60x60?text=No+Image';
                        }}
                      />
                      <div className="order-item-details">
                        <h4>{item.product?.name}</h4>
                        <p>{item.product?.scent} • {item.product?.color}</p>
                        <p>Quantity: {item.quantity}</p>
                      </div>
                      <div className="order-item-price">
                        R{item.product?.price * item.quantity}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="order-footer">
                  <div className="order-total">
                    <span>Total: R{order.totalAmount}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-orders">
            <h3>No orders found</h3>
            <p>You haven't placed any orders yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
