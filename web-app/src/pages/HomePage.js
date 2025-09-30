import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, User, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ProductApi } from '../services';
import ProductCard from '../components/ProductCard';
import Header from '../components/Header';

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedItems, setAddedItems] = useState(new Set());
  const { addToCart, cartItems } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await ProductApi.getAll();
      setProducts(productsData);
      setFilteredProducts(productsData);
    } catch (error) {
      console.error('Error loading products:', error);
      alert('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchQuery) {
      const filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.scent.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchQuery, products]);

  const handleAddToCart = (product) => {
    if (!isAuthenticated) {
      const shouldLogin = window.confirm('Please sign in to add items to cart. Would you like to sign in now?');
      if (shouldLogin) {
        navigate('/login');
      }
      return;
    }

    addToCart(product);
    
    // Add to added items set for visual feedback
    setAddedItems(prev => new Set([...prev, product.productNumber]));
    
    // Remove from added items after 2 seconds
    setTimeout(() => {
      setAddedItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(product.productNumber);
        return newSet;
      });
    }, 2000);
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="App">
      <Header />
      
      <div className="container">
        {/* Search Bar */}
        <div className="search-container">
          <div className="search-bar">
            <Search size={20} color="#6B7280" />
            <input
              type="text"
              className="search-input"
              placeholder="Search candles or scents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button className="filter-btn">
            <Filter size={20} />
          </button>
        </div>

        {/* Welcome Banner for Authenticated Users */}
        {isAuthenticated && user && (
          <div className="welcome-banner">
            <h2 className="welcome-title">Welcome back, {user.storeName || user.username}!</h2>
            <p className="welcome-subtitle">Ready to discover our latest candle collection?</p>
          </div>
        )}

        {/* Featured Banner */}
        <div className="banner">
          <h2 className="banner-title">Featured Collection</h2>
          <p className="banner-subtitle">Discover our most popular scents</p>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p className="loading-text">Loading products...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.productNumber}
                product={product}
                onAddToCart={handleAddToCart}
                isAdded={addedItems.has(product.productNumber)}
                disabled={!isAuthenticated}
              />
            ))}
          </div>
        ) : (
          <div className="no-products">
            <p>No products found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
