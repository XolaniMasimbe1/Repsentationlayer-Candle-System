import React, { useState, useEffect } from 'react';
import { Search, Filter } from 'lucide-react';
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
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedItems, setAddedItems] = useState(new Set());
  const [sortOption, setSortOption] = useState(''); // Sorting state

  const { addToCart } = useCart();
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

      // Assume "recent" products are those added last in the array
      const recent = productsData.slice(-5).reverse(); 
      setRecentProducts(recent);

      setFilteredProducts(productsData);
    } catch (error) {
      console.error('Error loading products:', error);
      alert('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  // Filter products based on search and sorting
  useEffect(() => {
    let filtered = products.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.scent.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Apply sorting if selected
    if (sortOption) {
      filtered = sortProducts(filtered, sortOption);
    }

    setFilteredProducts(filtered);
  }, [searchQuery, products, sortOption]);

  const sortProducts = (items, option) => {
    const sorted = [...items];
    switch(option) {
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'scent':
        return sorted.sort((a, b) => a.scent.localeCompare(b.scent));
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name)); // Alphabetical
      default:
        return sorted;
    }
  };

  const handleAddToCart = (product) => {
    if (!isAuthenticated) {
      const shouldLogin = window.confirm('Please sign in to add items to cart. Would you like to sign in now?');
      if (shouldLogin) navigate('/login');
      return;
    }

    addToCart(product);
    setAddedItems(prev => new Set([...prev, product.productNumber]));
    setTimeout(() => {
      setAddedItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(product.productNumber);
        return newSet;
      });
    }, 2000);
  };

  const handleSortChange = (e) => {
    setSortOption(e.target.value);
  };

  return (
    <div className="App">
      <Header />

      <div className="container">
        {/* Search and Sort */}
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

          {/* Sort Dropdown */}
          <select className="sort-dropdown" value={sortOption} onChange={handleSortChange}>
            <option value="">Sort by</option>
            <option value="name">Alphabetical (A → Z)</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="scent">Scent</option>
          </select>
        </div>

        {/* Welcome Banner */}
        {isAuthenticated && user && (
          <div className="welcome-banner">
            <h2 className="welcome-title">Welcome back, {user.storeName || user.username}!</h2>
            <p className="welcome-subtitle">Ready to discover our latest candle collection?</p>
          </div>
        )}

       {/* Recommended Products */}
{recentProducts.length > 0 && (
  <div className="recommended-section">
    <h2 className="section-title">Recommended for You</h2>
    <div className="recommended-scroll horizontal-scroll">
      {recentProducts.map(product => (
        <div key={product.productNumber} className="product-card-wrapper">
          <ProductCard
            product={product}
            onAddToCart={handleAddToCart}
            isAdded={addedItems.has(product.productNumber)}
            disabled={!isAuthenticated}
          />
          <span className="new-badge">New!</span>
        </div>
      ))}
            </div>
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

