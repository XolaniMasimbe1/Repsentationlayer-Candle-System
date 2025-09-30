import React from 'react';
import { Star, ShoppingCart } from 'lucide-react';

const ProductCard = ({ product, onAddToCart, isAdded, disabled }) => {
  const handleAddToCart = () => {
    if (!disabled) {
      onAddToCart(product);
    }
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
        <p className="manufacturer">By {product.manufacturerName}</p>
        
        <div className="rating-container">
          <Star size={14} color="#F59E0B" fill="#F59E0B" />
          <span className="rating">4.5</span>
        </div>
        
        <div className="price-container">
          <span className="price">R{product.price}</span>
          <span className="stock">{product.stockQuantity} in stock</span>
        </div>
        
        <button
          className={`add-to-cart-btn ${isAdded ? 'added' : ''}`}
          onClick={handleAddToCart}
          disabled={disabled || product.stockQuantity === 0}
        >
          {isAdded ? (
            <>
              <ShoppingCart size={16} style={{ marginRight: '8px' }} />
              Added!
            </>
          ) : product.stockQuantity === 0 ? (
            'Out of Stock'
          ) : (
            'Add to Cart'
          )}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
