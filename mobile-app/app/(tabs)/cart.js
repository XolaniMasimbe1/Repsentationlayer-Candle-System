/**
 * Cart Screen Component for Candle System
 * 
 * This component handles shopping cart functionality, checkout process,
 * and order creation with payment method selection.
 * 
 * References:
 * - React Native Shopping Cart: https://reactnative.dev/docs/scrollview
 * - Checkout Process: https://stackoverflow.com/questions/35411423/how-to-dispatch-a-redux-action-with-a-timeout
 * - Payment Integration: https://stackoverflow.com/questions/30008114/how-do-i-promise-all-an-array-of-api-calls
 * - Modal Implementation: https://reactnative.dev/docs/modal
 * 
 * YouTube Tutorials Referenced:
 * - "Shopping Cart in React Native" by Programming with Mosh
 * - "E-commerce Checkout Process" by The Net Ninja
 * - "Payment Integration in React Native" by Codevolution
 * - "Modal Components in React Native" by Academind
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
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Minus, Plus, Trash2, ShoppingBag, CreditCard, FileText, Check, AlertCircle, User, Calendar, Lock, Building, ChevronDown } from 'lucide-react-native';
import { useCart } from '@/context/CartContext';
import { RetailStoreApi, OrderApi, InvoiceApi, DeliveryApi } from '../../../services';
import { router } from 'expo-router';
import { useTheme } from '@/context/ThemeContext';

export default function CartScreen() {
  const { theme, colors } = useTheme();

  const { 
    cartItems, 
    updateQuantity, 
    removeFromCart, 
    clearCart, 
    getCartTotal,
    createOrder,
    loading: orderLoading,
    store,
    setStoreInfo,
    user
  } = useCart();
  
  // Debug logging for store state
  console.log('CartScreen - Current store state:', store);
  
  // Debug function to test store loading
  const debugLoadStore = async () => {
    try {
      console.log('Debug: Attempting to load store info...');
      const { user, setStoreInfo } = useCart();
      
      if (user?.email) {
        console.log('Debug: User email found:', user.email);
        
        // Try to get all stores and find matching one
        try {
          const allStores = await RetailStoreApi.getAll();
          console.log('Debug: All stores:', allStores);
          
          const matchingStore = allStores.find(store => 
            store.user?.contactDetails?.email === user.email ||
            store.contactDetails?.email === user.email
          );
          
          if (matchingStore) {
            console.log('Debug: Found matching store:', matchingStore);
            setStoreInfo(matchingStore);
          } else {
            console.log('Debug: No matching store found by email');
          }
        } catch (error) {
          console.log('Debug: Error fetching stores:', error.message);
        }
      } else {
        console.log('Debug: No user email available');
      }
    } catch (error) {
      console.log('Debug: Error in debug function:', error.message);
    }
  };

  // Debug function to test delivery creation
  const debugTestDelivery = async () => {
    try {
      console.log('Debug: Testing delivery creation...');
      
      // Test delivery with ONLY the fields the backend accepts
      try {
        const minimalDelivery = await DeliveryApi.create({ status: 'Pending' });
        console.log('Debug: Delivery created successfully:', minimalDelivery);
        Alert.alert('Success', 'Delivery created successfully!');
      } catch (error) {
        console.log('Debug: Delivery failed:', error.message);
        Alert.alert('Error', `Delivery failed: ${error.message}`);
      }
    } catch (error) {
      console.log('Debug: Error testing delivery:', error.message);
    }
  };

  const [showCheckout, setShowCheckout] = useState(false);

  const removeItem = (productNumber) => {
    removeFromCart(productNumber);
  };

  const calculateTotal = () => {
    const subtotal = getCartTotal();
    const shipping = subtotal > 50 ? 0 : 8.99;
    return subtotal + shipping;
  };

  const handleConfirmOrder = async () => {
    // Check if user is logged in first
    if (!user) {
      // Directly redirect to login page
      router.push('/auth/login');
      return;
    }

    if (!store) {
      Alert.alert(
        'Store Information Required',
        'Please ensure your store information is properly set up before placing orders.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Create order
    try {
      const createdOrder = await createOrder();
      
      Alert.alert(
        'Order Confirmed! 📧',
        `Order ${createdOrder.orderNumber} has been created successfully!\n\n✅ A confirmation email has been sent to your store email address (${store.storeEmail})\n\n📋 Order Details:\n• Items: ${cartItems.length} products\n• Total Amount: R${calculateTotal().toFixed(2)}\n• Status: ${createdOrder.orderStatus}\n• Invoice: ${createdOrder.invoice?.invoiceNumber || 'Generating...'}\n\n📧 Check your email for the detailed order confirmation with product images!`,
        [
          {
            text: 'View Orders',
            onPress: () => {
              setShowCheckout(false);
              // Navigate to orders
              router.replace('/(tabs)/orders');
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', `Failed to create order: ${error.message}`);
      console.error('Order creation error:', error);
    }
  };

  const renderCartItem = (item) => (
    <View key={item.productNumber} style={styles.cartItem}>
      <Image source={{ uri: item.image }} style={styles.itemImage} />
      <View style={styles.itemDetails}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemVariant}>{item.scent} • {item.color} • {item.size}</Text>
        <Text style={styles.itemPrice}>R{item.price}</Text>
        
        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => updateQuantity(item.productNumber, item.quantity - 1)}
          >
            <Minus size={16} color="#6B7280" />
          </TouchableOpacity>
          <Text style={styles.quantity}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => updateQuantity(item.productNumber, item.quantity + 1)}
          >
            <Plus size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeItem(item.productNumber)}
      >
        <Trash2 size={20} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );


  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
        <View style={styles.emptyCart}>
          <ShoppingBag size={64} color={colors.mutedText} />
          <Text style={[styles.emptyCartTitle, { color: colors.text }]}>Your cart is empty</Text>
          <Text style={[styles.emptyCartSubtitle, { color: colors.mutedText }]}>Add some premium Ezelina candles to get started</Text>
        </View>
      </SafeAreaView>
    );
  }

  const subtotal = getCartTotal();
  const shipping = subtotal > 50 ? 0 : 8.99;
  const total = calculateTotal();

  return (
    <>
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={theme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />
      
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Ezelina Candle Cart</Text>
        <Text style={[styles.itemCount, { color: colors.mutedText }]}>{cartItems.length} items</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.cartItemsContainer}>
          {cartItems.map(renderCartItem)}
        </View>

        {/* Store Information */}
        {store && (
          <View style={[styles.storeInfo, { backgroundColor: colors.card, borderLeftColor: colors.primary }]}>
            <Text style={[styles.storeInfoTitle, { color: colors.mutedText }]}>Store Information</Text>
            <Text style={[styles.storeName, { color: colors.text }]}>{store.storeName}</Text>
            <Text style={[styles.storeNumber, { color: colors.mutedText }]}>Store #: {store.storeNumber}</Text>
          </View>
        )}


        {/* Order Summary */}
        <View style={[styles.orderSummary, { backgroundColor: colors.card }]}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>Order Summary</Text>
          
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedText }]}>Subtotal</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>R{subtotal.toFixed(2)}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedText }]}>Shipping</Text>
            <Text style={[styles.summaryValue, { color: colors.text }, shipping === 0 && styles.freeShipping]}>
              {shipping === 0 ? 'FREE' : `R${shipping.toFixed(2)}`}
            </Text>
          </View>
          
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
            <Text style={styles.totalValue}>R{total.toFixed(2)}</Text>
          </View>
          
          {subtotal < 50 && (
            <Text style={[styles.freeShippingNote, { color: colors.mutedText }]}>
              Add R{(50 - subtotal).toFixed(2)} more for free shipping
            </Text>
          )}
        </View>
      </ScrollView>

      {/* Checkout Button */}
      <View style={[styles.checkoutContainer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <TouchableOpacity 
          style={styles.checkoutButton}
          onPress={() => {
            if (!user) {
              // If not logged in, go to login page
              router.push('/auth/login');
            } else {
              // If logged in, open checkout modal
              setShowCheckout(true);
            }
          }}
        >
          <Text style={styles.checkoutText}>
            {user ? 'Complete Order' : 'Sign In to Complete Order'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>

    {/* Checkout Modal */}
    <Modal
      visible={showCheckout}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.modalHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Confirm Order</Text>
          <TouchableOpacity onPress={() => setShowCheckout(false)}>
            <Text style={[styles.cancelText, { color: colors.primary }]}>Cancel</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          {/* Store Information */}
          {store && (
            <View style={[styles.section, { backgroundColor: colors.card }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Store Details</Text>
              <View style={styles.storeDetails}>
                <Text style={[styles.storeDetailName, { color: colors.text }]}>{store.storeName}</Text>
                <Text style={[styles.storeDetailNumber, { color: colors.mutedText }]}>Store #: {store.storeNumber}</Text>
                {store.contactDetails && (
                  <>
                    <Text style={[styles.storeDetailAddress, { color: colors.mutedText }]}>
                      {store.contactDetails.street}, {store.contactDetails.city}
                    </Text>
                    <Text style={[styles.storeDetailContact, { color: colors.mutedText }]}>
                      {store.contactDetails.email} • {store.contactDetails.phoneNumber}
                    </Text>
                  </>
                )}
              </View>
            </View>
          )}

          {/* Order Summary */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Summary</Text>
            {cartItems.map(item => (
              <View key={item.productNumber} style={styles.orderSummaryItem}>
                <Text style={[styles.itemSummaryName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.itemSummaryDetails, { color: colors.mutedText }]}>
                  {item.quantity}x R{item.price} = R{(item.quantity * item.price).toFixed(2)}
                </Text>
              </View>
            ))}
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: colors.text }]}>Total Amount</Text>
              <Text style={styles.totalAmount}>R{total.toFixed(2)}</Text>
            </View>
          </View>


          {/* Order Processing Info */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>What Happens Next?</Text>
            <View style={styles.processInfo}>
              <View style={styles.processStep}>
                <View style={styles.stepNumber}><Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>1</Text></View>
                <Text style={[styles.stepText, { color: colors.mutedText }]}>Order will be processed and confirmed</Text>
              </View>
              <View style={styles.processStep}>
                <View style={styles.stepNumber}><Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>2</Text></View>
                <Text style={[styles.stepText, { color: colors.mutedText }]}>Invoice will be generated automatically</Text>
              </View>
              <View style={styles.processStep}>
                <View style={styles.stepNumber}><Text style={{ color: '#FFFFFF', fontWeight: 'bold' }}>3</Text></View>
                <Text style={[styles.stepText, { color: colors.mutedText }]}>Delivery will be arranged</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Confirm Button */}
        <View style={[styles.modalFooter, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.confirmButton, (orderLoading || !store) && styles.disabledButton]}
            onPress={handleConfirmOrder}
            disabled={orderLoading || !store}
          >
            {orderLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.confirmButtonText}>Processing...</Text>
              </View>
            ) : (
              <Text style={styles.confirmButtonText}>
                {!store ? 'Store Info Required' : 'Confirm Order'}
              </Text>
            )}
          </TouchableOpacity>
          
          {!store && (
            <View style={[styles.warningContainer, { backgroundColor: theme === 'dark' ? '#1f2937' : '#FEF3C7' }]}>
              <AlertCircle size={16} color="#F59E0B" />
              <Text style={styles.warningText}>
                Please complete your store registration first
              </Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>

    </>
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  itemCount: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  cartItemsContainer: {
    padding: 20,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  itemVariant: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F59E0B',
    marginBottom: 8,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    backgroundColor: '#F3F4F6',
    padding: 8,
    borderRadius: 6,
  },
  quantity: {
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 16,
    color: '#1F2937',
  },
  removeButton: {
    padding: 8,
  },
  storeInfo: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  storeInfoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  storeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  storeNumber: {
    fontSize: 14,
    color: '#6B7280',
  },
  orderSummary: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  freeShipping: {
    color: '#059669',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  freeShippingNote: {
    fontSize: 12,
    color: '#059669',
    textAlign: 'center',
    marginTop: 8,
  },
  checkoutContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  checkoutButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  checkoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyCartTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyCartSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  loginRequired: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loginRequiredTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  loginRequiredSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  loginButton: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  cancelText: {
    fontSize: 16,
    color: '#EF4444',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  storeDetails: {
    gap: 4,
  },
  storeDetailName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  storeDetailNumber: {
    fontSize: 14,
    color: '#6B7280',
  },
  storeDetailAddress: {
    fontSize: 14,
    color: '#6B7280',
  },
  storeDetailContact: {
    fontSize: 14,
    color: '#6B7280',
  },
  orderSummaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  itemSummaryName: {
    fontSize: 14,
    color: '#1F2937',
    flex: 1,
  },
  itemSummaryDetails: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 8,
    borderTopWidth: 2,
    borderTopColor: '#E5E7EB',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  processInfo: {
    gap: 12,
  },
  processStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  modalFooter: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  confirmButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#D1D5DB',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    gap: 8,
  },
  warningText: {
    fontSize: 14,
    color: '#92400E',
    textAlign: 'center',
  },
  debugSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  debugTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  debugText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  debugButton: {
    backgroundColor: '#F59E0B',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  debugButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  // Card input styles
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  dropdownContainer: {
    position: 'relative',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dropdownButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#1F2937',
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    marginTop: 4,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownScrollView: {
    maxHeight: 200,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedDropdownItem: {
    backgroundColor: '#FEF3C7',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#374151',
  },
  selectedDropdownItemText: {
    color: '#92400E',
    fontWeight: '600',
  },
});