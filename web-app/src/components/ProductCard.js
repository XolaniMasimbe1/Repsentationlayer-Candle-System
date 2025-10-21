import React from 'react';
import { Star, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product, onAddToCart, isAdded, disabled }) => {
  const { 
    addToCart, 
    removeFromCart, 
    updateQuantity, 
    isProductInCart, 
    getProductQuantityInCart 
  } = useCart();

  const isInCart = isProductInCart(product.productNumber);
  const cartQuantity = getProductQuantityInCart(product.productNumber);

  const handleAddToCart = () => {
    if (!disabled) {
      addToCart(product);
      if (onAddToCart) onAddToCart(product);
    }
  };

  const handleRemoveFromCart = () => {
    removeFromCart(product.productNumber);
  };

  const handleQuantityChange = (newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(product.productNumber);
    } else {
      updateQuantity(product.productNumber, newQuantity);
    }
  };

  // Remove quantity controls from product card - only show in cart
  const renderQuantityControls = () => {
    return null; // No quantity controls on product cards
  };

  const renderAddToCartButton = () => {
    if (isInCart) {
      return (
        <div className="in-cart-indicator">
          <ShoppingCart size={16} color="#10B981" />
          <span className="in-cart-text">In Cart</span>
        </div>
      );
    }

    return (
      <button className="add-to-cart-btn" onClick={handleAddToCart}>
        Add to Cart
      </button>
    );
  };

  return (
    <div className="product-card">
      <img 
        src={product.image} 
        alt={product.name}
        className="product-image"
        onError={(e) => {
          e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
        }}
      />
      
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-details">
          {product.scent} • {product.color} • {product.size}
        </p>
        
        <div className="rating-container">
          <Star size={14} color="#F59E0B" fill="#F59E0B" />
          <span className="rating">{product.rating || '4.5'}</span>
        </div>
        
        <div className="price-row">
          <span className="price">R{product.price}</span>
        </div>

        {/* Action row below price */}
        <div className="action-row">
          {renderAddToCartButton()}
        </div>
        
        <span className="stock">{product.stockQuantity} in stock</span>
      </div>
    </div>
  );
};

export default ProductCard;
