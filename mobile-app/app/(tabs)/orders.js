/**
 * Orders Screen Component for Candle System
 * 
 * This component displays order history, order details, and order status tracking
 * with pull-to-refresh functionality and detailed order information.
 * 
 * References:
 * - React Native Order Management: https://reactnative.dev/docs/scrollview
 * - Pull to Refresh: https://reactnative.dev/docs/refreshcontrol
 * - Order Status Tracking: https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * - Order Details Display: https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * 
 * YouTube Tutorials Referenced:
 * - "Order Management in React Native" by Programming with Mosh
 * - "E-commerce Order Tracking" by The Net Ninja
 * - "Pull to Refresh in React Native" by Codevolution
 * - "Order Status UI Design" by Academind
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
  SafeAreaView,
  StatusBar,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Package, Truck, CreditCard, FileText, Clock, CheckCircle, XCircle, AlertCircle, MapPin, Eye } from 'lucide-react-native';
import { useCart } from '@/context/CartContext';
import { OrderApi } from '../../../services';
import { useTheme } from '@/context/ThemeContext';

export default function OrdersScreen() {
  const { theme, colors } = useTheme();
  const { 
    orders, 
    loading, 
    loadOrders, 
    store,
    setStoreInfo,
    getOrderStatusColor,
    getOrderStatusText,
    user,
    updateOrderStatus
  } = useCart();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (store?.storeId) {
      loadOrders();
    }
  }, [store]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadOrders();
    } catch (error) {
      console.error('Error refreshing orders:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const isCancellable = (status) => {
    const s = (status || '').toLowerCase();
    return s === 'pending' || s === 'processing' || s === 'confirmed';
  };

  const handleCancelOrder = (orderNumber, currentStatus) => {
    if (!isCancellable(currentStatus)) {
      Alert.alert('Cannot cancel', 'This order can no longer be cancelled.');
      return;
    }

    Alert.alert(
      'Cancel order',
      `Are you sure you want to cancel order #${orderNumber}?`,
      [
        { text: 'No' },
        { 
          text: 'Yes, cancel', 
          style: 'destructive',
          onPress: async () => {
            try {
              await updateOrderStatus(orderNumber, 'CANCELLED');
              await loadOrders();
              Alert.alert('Order cancelled', `Order #${orderNumber} has been cancelled.`);
            } catch (e) {
              Alert.alert('Error', e?.message || 'Failed to cancel order');
            }
          }
        }
      ]
    );
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return <Clock size={20} color="#F59E0B" />;
      case 'processing':
        return <Package size={20} color="#3B82F6" />;
      case 'shipped':
        return <Truck size={20} color="#8B5CF6" />;
      case 'delivered':
        return <CheckCircle size={20} color="#10B981" />;
      case 'cancelled':
        return <Package size={20} color="#EF4444" />;
      default:
        return <Package size={20} color="#6B7280" />;
    }
  };

  const renderOrderCard = (order) => {
    // Ensure we have order items - if not, try to get them from the order
    let orderItems = order.orderItems || [];
    if (orderItems.length === 0 && order.orderItems) {
      orderItems = order.orderItems;
    }
    
    return (
      <TouchableOpacity
        key={order.orderNumber}
        style={[styles.orderCard, { backgroundColor: colors.card }]}
        onPress={() => setSelectedOrder(selectedOrder === order.orderNumber ? null : order.orderNumber)}
      >
        <View style={styles.orderHeader}>
          <View style={styles.orderInfo}>
            <Text style={[styles.orderNumber, { color: colors.text }]}>Order #{order.orderNumber}</Text>
            <Text style={[styles.orderDate, { color: colors.mutedText }]}>
              {new Date(order.orderDate || Date.now()).toLocaleDateString()}
            </Text>
          </View>
          <View style={[styles.statusContainer, { backgroundColor: theme === 'dark' ? '#1f2937' : '#F3F4F6' }]}>
            {getStatusIcon(order.orderStatus)}
            <Text style={[
              styles.statusText, 
              { color: getOrderStatusColor(order.orderStatus) }
            ]}>
              {getOrderStatusText(order.orderStatus)}
            </Text>
          </View>
        </View>

        <View style={styles.orderSummary}>
          <Text style={styles.totalAmount}>
            R{order.invoice?.totalAmount?.toFixed(2) || '0.00'}
          </Text>
        <Text style={[styles.itemCount, { color: colors.mutedText }]}>
          {orderItems.length} product{orderItems.length !== 1 ? 's' : ''} in this order
        </Text>
        </View>

      {selectedOrder === order.orderNumber && (
        <View style={styles.orderDetails}>
          <View style={styles.detailsDivider} />
          
          {/* Order Summary */}
          <View style={styles.orderSummarySection}>
            <Text style={[styles.orderSummaryTitle, { color: colors.text }]}>Order Summary</Text>
            <Text style={[styles.orderSummaryText, { color: colors.mutedText }]}>
              This order contains {orderItems.length} product{orderItems.length !== 1 ? 's' : ''}:
            </Text>
          </View>
          
          {/* Order Items */}
          <Text style={[styles.detailsTitle, { color: colors.text }]}>
            Products in this Order ({orderItems.length})
          </Text>
          {orderItems.length > 0 ? (
            orderItems.map((item, index) => (
                <View key={index} style={styles.orderItem}>
                  <View style={styles.itemNumber}>
                    <Text style={styles.itemNumberText}>{index + 1}</Text>
                  </View>
                  
                  {/* Product Image */}
                  {item.product?.imageData && (
                    <Image 
                      source={{ uri: `data:image/jpeg;base64,${item.product.imageData}` }}
                      style={styles.productImage}
                      resizeMode="cover"
                    />
                  )}
                  
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemName, { color: colors.text }]}>
                      {item.product?.name || 'Product'}
                    </Text>
                    <Text style={[styles.itemVariant, { color: colors.mutedText }]}>
                      {item.product?.scent} • {item.product?.color} • {item.product?.size}
                    </Text>
                  </View>
                  <View style={styles.itemPricing}>
                    <Text style={[styles.itemQuantityPrice, { color: colors.mutedText }]}>
                      {item.quantity}x R{item.unitPrice || item.product?.price || '0.00'}
                    </Text>
                    <Text style={[styles.itemTotal, { color: colors.text }]}>
                      R{((item.quantity || 1) * (item.unitPrice || item.product?.price || 0)).toFixed(2)}
                    </Text>
                  </View>
                </View>
            ))
          ) : (
            <Text style={[styles.noItemsText, { color: colors.mutedText }]}>No products found in this order</Text>
          )}

          {/* Order Details */}
          <View style={styles.orderInfoSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Information</Text>
            
            {/* Delivery Info */}
            {order.delivery && (
              <View style={styles.infoRow}>
                <MapPin size={16} color="#6B7280" />
                <Text style={[styles.infoLabel, { color: colors.mutedText }]}>Delivery Status:</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{order.delivery.status}</Text>
              </View>
            )}

            {/* Payment Info */}
            {order.payment && (
              <View style={styles.paymentSection}>
                <View style={styles.infoRow}>
                  <CreditCard size={16} color="#6B7280" />
                  <Text style={[styles.infoLabel, { color: colors.mutedText }]}>Payment:</Text>
                  <Text style={[styles.infoValue, { color: colors.text }]}>
                    R{order.payment.totalAmount?.toFixed(2)} - {order.payment.paymentMethod?.type || 'N/A'}
                  </Text>
                </View>
                
                {/* Card Details for Credit Card Payments */}
                {order.payment.paymentMethod?.type === 'CREDIT_CARD' && order.payment.cardNumber && (
                  <View style={styles.cardDetailsContainer}>
                    <Text style={[styles.cardDetailsTitle, { color: colors.text }]}>Card Details</Text>
                    
                    <View style={styles.cardDetailRow}>
                      <Text style={[styles.cardDetailLabel, { color: colors.mutedText }]}>Card Number:</Text>
                      <Text style={[styles.cardDetailValue, { color: colors.text }]}>
                        **** **** **** {order.payment.cardNumber?.slice(-4) || '****'}
                      </Text>
                    </View>
                    
                    <View style={styles.cardDetailRow}>
                      <Text style={[styles.cardDetailLabel, { color: colors.mutedText }]}>Cardholder Name:</Text>
                      <Text style={[styles.cardDetailValue, { color: colors.text }]}>
                        {order.payment.nameOnCard || 'N/A'}
                      </Text>
                    </View>
                    
                    <View style={styles.cardDetailRow}>
                      <Text style={[styles.cardDetailLabel, { color: colors.mutedText }]}>Expiry Date:</Text>
                      <Text style={[styles.cardDetailValue, { color: colors.text }]}>
                        {order.payment.expiryDate || 'N/A'}
                      </Text>
                    </View>
                    
                    <View style={styles.cardDetailRow}>
                      <Text style={[styles.cardDetailLabel, { color: colors.mutedText }]}>Bank:</Text>
                      <Text style={[styles.cardDetailValue, { color: colors.text }]}>
                        {order.payment.bank || 'N/A'}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            )}

            {/* Invoice Info */}
            {order.invoice && (
              <View style={styles.infoRow}>
                <FileText size={16} color="#6B7280" />
                <Text style={styles.infoLabel}>Invoice:</Text>
                <Text style={styles.infoValue}>{order.invoice.invoiceNumber}</Text>
              </View>
            )}
          </View>



          
          <View style={styles.actionButtons}>
           {/*  <TouchableOpacity style={styles.actionButton}>
              <Eye size={16} color="#6B7280" />
              <Text style={styles.actionButtonText}>View Details</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <MapPin size={16} color="#6B7280" />
              <Text style={styles.actionButtonText}>Track Order</Text>
            </TouchableOpacity>*/}

            {isCancellable(order.orderStatus) && (
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => handleCancelOrder(order.orderNumber, order.orderStatus)}
              >
                <XCircle size={16} color="#EF4444" />
                <Text style={[styles.actionButtonText, { color: '#EF4444' }]}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </TouchableOpacity>
    );
  };

  if (!store) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
        <View style={styles.noStoreContainer}>
          <Package size={64} color={colors.mutedText} />
          <Text style={[styles.noStoreTitle, { color: colors.text }]}>Store Information Required</Text>
          <Text style={[styles.noStoreSubtitle, { color: colors.mutedText }] }>
            Please complete your store registration to view orders
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      
     
      
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Ezelina Candle Orders</Text>
        <Text style={[styles.subtitle, { color: colors.mutedText }]}>Track your premium candle orders</Text>
        
      </View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.ordersContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#F59E0B" />
              <Text style={[styles.loadingText, { color: colors.mutedText }]}>Loading orders...</Text>
            </View>
          ) : orders.length > 0 ? (
            orders.map(renderOrderCard)
          ) : (
            <View style={styles.noOrdersContainer}>
              <Package size={64} color={colors.mutedText} />
              <Text style={[styles.noOrdersTitle, { color: colors.text }]}>No orders yet</Text>
              <Text style={[styles.noOrdersSubtitle, { color: colors.mutedText }] }>
                Start shopping for premium Ezelina candles to see your orders here
              </Text>
            </View>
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
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  ordersContainer: {
    padding: 20,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 2,
  },
  orderDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  orderSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  itemCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  orderDetails: {
    marginTop: 16,
  },
  detailsDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginBottom: 16,
  },
  detailsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  productImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  itemVariant: {
    fontSize: 12,
    color: '#6B7280',
  },
  itemPricing: {
    alignItems: 'flex-end',
  },
  itemQuantityPrice: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  orderInfoSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    minWidth: 80,
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
    flex: 1,
  },
  paymentSection: {
    marginBottom: 8,
  },
  cardDetailsContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  cardDetailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  cardDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
    paddingVertical: 2,
  },
  cardDetailLabel: {
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
  },
  cardDetailValue: {
    fontSize: 13,
    color: '#1F2937',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },

  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    gap: 6,
  },
  actionButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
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
  noOrdersContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noOrdersTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  noOrdersSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  noStoreContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  noStoreTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  noStoreSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  noItemsText: {
    fontSize: 14,
    color: '#6B7280',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 16,
  },
  itemNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemNumberText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  orderSummarySection: {
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  orderSummaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  orderSummaryText: {
    fontSize: 14,
    color: '#6B7280',
  },

});