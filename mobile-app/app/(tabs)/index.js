/**
 * Home Screen Component for Candle System
 * 
 * This component displays the product catalog with search functionality,
 * product cards, and shopping cart integration.
 * 
 * References:
 * - React Native Product Display: https://reactnative.dev/docs/scrollview
 * - Search Functionality: https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * - Product Cards UI: https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * - Image Loading: https://reactnative.dev/docs/image
 * 
 * YouTube Tutorials Referenced:
 * - "React Native Product Catalog" by Programming with Mosh
 * - "E-commerce App in React Native" by The Net Ninja
 * - "Product Cards UI Design" by Codevolution
 * - "Search Functionality in React Native" by Academind
 * 
 * Stack Overflow References:
 * - https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * - https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * - https://stackoverflow.com/questions/43051291/attach-authorization-header-for-all-axios-requests
 * 
 * Baeldung References:
 * - https://www.baeldung.com/spring-boot-json
 * - https://www.baeldung.com/rest-api-error-handling-best-practices
 */
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Search, Filter, Star, User, ShoppingCart } from 'lucide-react-native';
import { useCart } from '@/context/CartContext';
import { ProductApi } from '../../../services';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';

export default function HomeScreen() {
  const { theme, colors } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedItems, setAddedItems] = useState(new Set());
  const { addToCart, user, cartItems } = useCart();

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
      Alert.alert('Error', 'Failed to load products');
      console.error('Error loading products:', error);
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
    addToCart(product);
    
    // Add to added items set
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
    router.push('/auth/login');
  };

  const handleCart = () => {
    if (!user) {
      Alert.alert(
        'Login Required',
        'Please sign in to view your cart and complete your order.',
        [
          { text: 'Continue Shopping', style: 'cancel' },
          { text: 'Sign In', onPress: handleLogin }
        ]
      );
    } else {
      router.push('/(tabs)/cart');
    }
  };

  const renderProductCard = (product) => (
    <View key={product.productNumber} style={[styles.productCard, { backgroundColor: colors.card }]}>
      <Image 
        source={{ uri: product.image }} 
        style={styles.productImage} 
      />
      <View style={styles.productInfo}>
        <Text style={[styles.productName, { color: colors.text }]}>{product.name}</Text>
        <Text style={[styles.productDetails, { color: colors.mutedText }]}>{product.scent} • {product.color} • {product.size}</Text>
        <Text style={[styles.manufacturerText, { color: colors.mutedText }]}>By {product.manufacturerName}</Text>
        <View style={styles.ratingContainer}>
          <Star size={14} color="#F59E0B" fill="#F59E0B" />
          <Text style={[styles.rating, { color: colors.text }]}>4.5</Text>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.price}>R{product.price}</Text>
          <Text style={[styles.stock, { color: colors.mutedText }]}>{product.stockQuantity} in stock</Text>
        </View>
        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={() => handleAddToCart(product)}
        >
          <Text style={styles.addToCartText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <View style={styles.headerTop}>
          <View style={styles.headerContent}>
            <Image 
              source={require('../../assets/images/icon.jpeg')} 
              style={styles.logo}
            />
            <View style={styles.headerText}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>Ezelina Candle</Text>
              <Text style={[styles.headerSubtitle, { color: colors.mutedText }]}>Illuminating Moments, Crafting Memories</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            {!user && (
              <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                <User size={20} color="#F59E0B" />
                <Text style={styles.loginButtonText}>Sign In</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
        {user && (
          <View style={styles.welcomeContainer}>
            <Text style={[styles.welcomeText, { color: colors.text }]}>Welcome back, {user.storeName || user.username}!</Text>
          </View>
        )}
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: theme === 'dark' ? '#0f172a' : '#F9FAFB' }]}>
          <Search size={20} color="#6B7280" />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search candles or scents..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={colors.mutedText}
          />
        </View>
        <TouchableOpacity style={[styles.filterButton, { backgroundColor: theme === 'dark' ? '#1f2937' : '#FEF3C7' }]}>
          <Filter size={20} color="#F59E0B" />
        </TouchableOpacity>
      </View>

      {/* Featured Banner */}
      <View style={[styles.banner, { backgroundColor: theme === 'dark' ? '#111827' : '#FEF3C7' }]}>
        <Text style={[styles.bannerTitle, { color: colors.text }]}>Featured Collection</Text>
        <Text style={[styles.bannerSubtitle, { color: colors.mutedText }]}>Discover our most popular scents</Text>
      </View>

      {/* Product Grid */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.productGrid}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#F59E0B" />
              <Text style={[styles.loadingText, { color: colors.mutedText }]}>Loading products...</Text>
            </View>
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map(renderProductCard)
          ) : (
            <Text style={[styles.noProductsText, { color: colors.mutedText }]}>No products found</Text>
          )}
        </View>
        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 12,
    borderRadius: 8,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  loginButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F59E0B',
  },
  welcomeContainer: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  welcomeText: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#1F2937',
  },
  filterButton: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 12,
  },
  banner: {
    backgroundColor: '#FEF3C7',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#92400E',
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: '#A16207',
  },
  scrollView: {
    flex: 1,
  },
  productGrid: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  productImage: {
    width: '100%',
    height: 160,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  productDetails: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  manufacturerText: {
    fontSize: 11,
    color: '#9CA3AF',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rating: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 4,
    fontWeight: '600',
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  stock: {
    fontSize: 11,
    color: '#059669',
    marginBottom: 8,
  },
  addToCartButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addToCartText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  bottomPadding: {
    height: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  noProductsText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#6B7280',
    paddingVertical: 40,
  },
});