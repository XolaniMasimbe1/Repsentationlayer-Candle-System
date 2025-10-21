import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Minus, Plus, Trash2, ShoppingBag, CreditCard, FileText, Check, AlertCircle, User, Calendar, Lock, Building, X } from 'lucide-react';
import { OrderApi, InvoiceApi, DeliveryApi } from '../services';
import Header from '../components/Header';

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, getTotalPrice, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  // Checkout state
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Calculate shipping and total
  const calculateShipping = () => 0; // Free shipping like mobile app
  const calculateTotal = () => getTotalPrice() + calculateShipping();

  // Create order function
  const createOrderSimple = async () => {
    try {
      console.log('Creating order...');
      
      // Prepare order data - ensure we have valid product references
      const orderData = {
        orderStatus: 'Pending',
        retailStore: user, // Use user data as store info
        orderItems: cartItems.map(item => {
          // Validate that the product exists and has the correct structure
          if (!item.productNumber) {
            throw new Error(`Invalid product data for item: ${item.name}`);
          }
          
          return {
            product: {
              productNumber: item.productNumber
            },
            quantity: item.quantity,
            unitPrice: item.price
          };
        }),
        totalAmount: calculateTotal()
      };

      console.log('Order data prepared:', orderData);
      console.log('Cart items being processed:', cartItems);
      
      // Create the complete order
      const createdOrder = await OrderApi.createCompleteOrder(orderData);
      console.log('Order created successfully:', createdOrder);
      
      return createdOrder;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  };

  // Handle order confirmation
  const handleConfirmOrder = async () => {
    setOrderLoading(true);
    setCheckoutError('');

    try {
      // Validate user information
      if (!user) {
        throw new Error('User information is required. Please complete your profile first.');
      }

      // Create order
      const createdOrder = await createOrderSimple();
      
      // Show success message
      alert(
        `Order Confirmed!\n\nOrder ${createdOrder.orderNumber} has been created successfully.\n\nTotal Amount: R${calculateTotal().toFixed(2)}\nStatus: ${createdOrder.orderStatus}`
      );

      // Clear cart and close checkout
      clearCart();
      setShowCheckout(false);
      
      // Navigate to orders
      navigate('/orders');
      
    } catch (error) {
      setCheckoutError(`Failed to create order: ${error.message}`);
      console.error('Order creation error:', error);
    } finally {
      setOrderLoading(false);
    }
  };

  // Show cart even when not authenticated, but with sign-in button
  if (!isAuthenticated) {
    return (
      <div className="App">
        <Header />
        <div className="container">
          <div className="cart-container">
            <h2>Shopping Cart ({cartItems.length} items)</h2>
            
            {cartItems.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={64} color="#9CA3AF" />
                <h2>Your cart is empty</h2>
                <p>Add some candles to get started</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate('/')}
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cartItems.map(item => (
                    <div key={item.productNumber} className="cart-item">
                      <img 
                        src={item.image || item.productImage || 'https://via.placeholder.com/100x100?text=No+Image'} 
                        alt={item.name || 'Product'}
                        className="cart-item-image"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                        }}
                      />
                      
                      <div className="cart-item-details">
                        <h3>{item.name}</h3>
                        <p>{item.scent} • {item.color} • {item.size}</p>
                        <p className="manufacturer">By {item.manufacturerName}</p>
                      </div>
                      
                      <div className="cart-item-quantity">
                        <button 
                          className="quantity-btn"
                          onClick={() => updateQuantity(item.productNumber, item.quantity - 1)}
                        >
                          <Minus size={16} />
                        </button>
                        <span className="quantity">{item.quantity}</span>
                        <button 
                          className="quantity-btn"
                          onClick={() => updateQuantity(item.productNumber, item.quantity + 1)}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      
                      <div className="cart-item-price">
                        <span className="price">R{item.price * item.quantity}</span>
                      </div>
                      
                      <button 
                        className="remove-btn"
                        onClick={() => removeFromCart(item.productNumber)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                
                <div className="cart-summary">
                  <div className="summary-row">
                    <span>Subtotal:</span>
                    <span>R{getTotalPrice().toFixed(2)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Shipping:</span>
                    <span>FREE</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total:</span>
                    <span>R{getTotalPrice().toFixed(2)}</span>
                  </div>
                  
                  <div className="cart-actions">
                    <button 
                      className="btn btn-secondary"
                      onClick={() => navigate('/')}
                    >
                      Continue Shopping
                    </button>
                    <div className="auth-actions">
                      <button 
                        className="btn btn-primary checkout-btn"
                        onClick={() => navigate('/login')}
                      >
                        <User size={20} />
                        Sign In to Complete Order
                      </button>
                      <button 
                        className="btn btn-outline"
                        onClick={() => navigate('/register')}
                      >
                        Create Account
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="App">
        <Header />
        <div className="container">
          <div className="empty-cart">
            <ShoppingBag size={64} color="#9CA3AF" />
            <h2>Your cart is empty</h2>
            <p>Add some candles to get started</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/')}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Header />
      
      <div className="container">
        <div className="cart-container">
          <h2>Shopping Cart ({cartItems.length} items)</h2>
          
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.productNumber} className="cart-item">
                <img 
                  src={item.image || item.productImage || 'https://via.placeholder.com/100x100?text=No+Image'} 
                  alt={item.name || 'Product'}
                  className="cart-item-image"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/100x100?text=No+Image';
                  }}
                />
                
                <div className="cart-item-details">
                  <h3>{item.name}</h3>
                  <p>{item.scent} • {item.color} • {item.size}</p>
                  <p className="manufacturer">By {item.manufacturerName}</p>
                </div>
                
                <div className="cart-item-quantity">
                  <button 
                    className="quantity-btn"
                    onClick={() => updateQuantity(item.productNumber, item.quantity - 1)}
                  >
                    <Minus size={16} />
                  </button>
                  <span className="quantity">{item.quantity}</span>
                  <button 
                    className="quantity-btn"
                    onClick={() => updateQuantity(item.productNumber, item.quantity + 1)}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                
                <div className="cart-item-price">
                  <span className="price">R{item.price * item.quantity}</span>
                </div>
                
                <button 
                  className="remove-btn"
                  onClick={() => removeFromCart(item.productNumber)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          
          <div className="cart-summary">
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>R{getTotalPrice().toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping:</span>
              <span>FREE</span>
            </div>
            <div className="summary-row total">
              <span>Total:</span>
              <span>R{getTotalPrice().toFixed(2)}</span>
            </div>
            
            <div className="cart-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => navigate('/')}
              >
                Continue Shopping
              </button>
              <button 
                className="btn btn-primary checkout-btn"
                onClick={() => setShowCheckout(true)}
                disabled={!user}
              >
                <CreditCard size={20} />
                {!user ? 'Complete Profile First' : 'Complete Order'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="checkout-modal-overlay">
          <div className="checkout-modal">
            <div className="checkout-modal-header">
              <h3>Confirm Order</h3>
              <button 
                className="close-btn"
                onClick={() => setShowCheckout(false)}
              >
                <X size={24} />
              </button>
            </div>

            <div className="checkout-modal-content">
              {checkoutError && (
                <div className="checkout-error">
                  <AlertCircle size={20} />
                  {checkoutError}
                </div>
              )}

              {/* Order Summary */}
              <div className="checkout-order-summary">
                <h4>Order Summary</h4>
                <div className="order-items">
                  {cartItems.map(item => (
                    <div key={item.productNumber} className="order-item">
                      <div className="order-item-info">
                        <h5>{item.name}</h5>
                        <p>{item.scent} • {item.color} • {item.size}</p>
                        <p className="manufacturer">By {item.manufacturerName}</p>
                      </div>
                      <div className="order-item-details">
                        <span className="quantity">Qty: {item.quantity}</span>
                        <span className="price">R{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="order-totals">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>R{getTotalPrice().toFixed(2)}</span>
                  </div>
                  <div className="total-row">
                    <span>Shipping:</span>
                    <span>FREE</span>
                  </div>
                  <div className="total-row final-total">
                    <span>Total:</span>
                    <span>R{getTotalPrice().toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Order Processing Info */}
              <div className="checkout-info">
                <div className="info-step">
                  <Check size={20} className="step-icon" />
                  <div>
                    <h5>Order Processing</h5>
                    <p>Order will be processed and confirmed</p>
                  </div>
                </div>
                <div className="info-step">
                  <Calendar size={20} className="step-icon" />
                  <div>
                    <h5>Delivery</h5>
                    <p>Estimated delivery: 3-5 business days</p>
                  </div>
                </div>
                <div className="info-step">
                  <Building size={20} className="step-icon" />
                  <div>
                    <h5>Store Information</h5>
                    <p>{user?.storeName || user?.username} • {user?.storeEmail}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="checkout-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => setShowCheckout(false)}
                  disabled={orderLoading}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-primary confirm-order-btn"
                  onClick={handleConfirmOrder}
                  disabled={orderLoading || !user}
                >
                  {orderLoading ? (
                    <>
                      <div className="loading-spinner"></div>
                      Processing Order...
                    </>
                  ) : (
                    <>
                      <Check size={20} />
                      {!user ? 'User Info Required' : 'Confirm Order'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
