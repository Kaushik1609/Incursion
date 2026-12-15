import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_RESTAURANTS,
  INITIAL_MENU_ITEMS,
  INITIAL_INVENTORY,
  INITIAL_STAFF,
  INITIAL_ORDERS,
  INITIAL_CUSTOMER_PROFILE,
} from '../data/mockData';

const STORAGE_KEY = 'foodverse_ecosystem_v5';

const FoodVerseContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        restaurants: parsed.restaurants || INITIAL_RESTAURANTS,
        menuItems: parsed.menuItems || INITIAL_MENU_ITEMS,
        inventory: parsed.inventory || INITIAL_INVENTORY,
        staff: parsed.staff || INITIAL_STAFF,
        orders: parsed.orders || INITIAL_ORDERS,
        cart: parsed.cart || [],
        customerProfile: parsed.customerProfile || INITIAL_CUSTOMER_PROFILE,
        selectedAdminRestaurantId: parsed.selectedAdminRestaurantId || INITIAL_RESTAURANTS[0].id,
      };
    }
  } catch (err) {
    console.warn('Failed to parse FoodVerse state from localStorage:', err);
  }
  return {
    restaurants: INITIAL_RESTAURANTS,
    menuItems: INITIAL_MENU_ITEMS,
    inventory: INITIAL_INVENTORY,
    staff: INITIAL_STAFF,
    orders: INITIAL_ORDERS,
    cart: [],
    customerProfile: INITIAL_CUSTOMER_PROFILE,
    selectedAdminRestaurantId: INITIAL_RESTAURANTS[0].id,
  };
}

export function FoodVerseProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [videoPopupOpen, setVideoPopupOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Failed to save FoodVerse state to localStorage:', err);
    }
  }, [state]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // --- Cart Operations ---
  const addToCart = useCallback((menuItem, restaurant) => {
    if (!menuItem.available) {
      showToast('This item is currently unavailable.', 'error');
      return;
    }
    if (restaurant && !restaurant.isOpen) {
      showToast(`${restaurant.name} is currently closed.`, 'error');
      return;
    }

    setState((prev) => {
      const hasDifferentRestaurant =
        prev.cart.length > 0 && prev.cart[0].restaurantId !== menuItem.restaurantId;

      const baseCart = hasDifferentRestaurant ? [] : prev.cart;
      const existing = baseCart.find((c) => c.menuItemId === menuItem.id);

      let nextCart;
      if (existing) {
        nextCart = baseCart.map((c) =>
          c.menuItemId === menuItem.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      } else {
        nextCart = [
          ...baseCart,
          {
            menuItemId: menuItem.id,
            restaurantId: menuItem.restaurantId,
            restaurantName: restaurant?.name || 'Restaurant',
            name: menuItem.name,
            price: menuItem.price,
            image: menuItem.image,
            quantity: 1,
          },
        ];
      }

      return { ...prev, cart: nextCart };
    });

    showToast(`Added ${menuItem.name} to cart`);
  }, [showToast]);

  const updateCartQuantity = useCallback((menuItemId, delta) => {
    setState((prev) => {
      const nextCart = prev.cart
        .map((item) =>
          item.menuItemId === menuItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0);
      return { ...prev, cart: nextCart };
    });
  }, []);

  const removeFromCart = useCallback((menuItemId) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.menuItemId !== menuItemId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  // --- Order Operations ---
  const placeOrder = useCallback((orderDetails) => {
    const orderId = `ORD-${Math.floor(1050 + Math.random() * 8900)}`;
    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: 'Pending',
      ...orderDetails,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      cart: [],
    }));
    showToast(`Order ${orderId} placed successfully!`);
    setVideoPopupOpen(true);
    return newOrder;
  }, [showToast]);

  const updateOrderStatus = useCallback((orderId, newStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((ord) =>
        ord.id === orderId ? { ...ord, status: newStatus } : ord
      ),
    }));
    showToast(`Order ${orderId} marked as ${newStatus}`);
  }, [showToast]);

  const reorderItems = useCallback((order) => {
    setState((prev) => {
      const restaurant = prev.restaurants.find((r) => r.id === order.restaurantId);
      if (restaurant && !restaurant.isOpen) {
        showToast(`${restaurant.name} is currently closed.`, 'error');
        return prev;
      }

      const validItems = [];
      for (const item of order.items) {
        const liveItem = prev.menuItems.find((m) => m.id === item.menuItemId);
        if (liveItem && liveItem.available) {
          validItems.push({
            menuItemId: liveItem.id,
            restaurantId: liveItem.restaurantId,
            restaurantName: order.restaurantName,
            name: liveItem.name,
            price: liveItem.price,
            image: liveItem.image,
            quantity: item.quantity,
          });
        }
      }

      if (validItems.length === 0) {
        showToast('None of the items from this order are currently available.', 'error');
        return prev;
      }

      showToast(`Added ${validItems.length} item(s) to your cart`);
      return { ...prev, cart: validItems };
    });
    setIsCartOpen(true);
  }, [showToast]);

  // --- Admin: Menu Management ---
  const addMenuItem = useCallback((itemData) => {
    const newItem = {
      ...itemData,
      id: `menu-${Date.now()}`,
      price: Number(itemData.price),
    };
    setState((prev) => ({
      ...prev,
      menuItems: [newItem, ...prev.menuItems],
    }));
    showToast(`Added "${newItem.name}" to menu`);
  }, [showToast]);

  const updateMenuItem = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) =>
        m.id === id ? { ...m, ...updates, price: updates.price !== undefined ? Number(updates.price) : m.price } : m
      ),
    }));
    showToast('Menu item updated');
  }, [showToast]);

  const deleteMenuItem = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      menuItems: prev.menuItems.filter((m) => m.id !== id),
      cart: prev.cart.filter((c) => c.menuItemId !== id),
    }));
    showToast('Menu item deleted');
  }, [showToast]);

  const toggleMenuItemAvailability = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) =>
        m.id === id ? { ...m, available: !m.available } : m
      ),
    }));
    showToast('Item availability updated');
  }, [showToast]);

  // --- Admin: Inventory Management ---
  const addInventoryItem = useCallback((itemData) => {
    const newItem = {
      ...itemData,
      id: `inv-${Date.now()}`,
      stock: Number(itemData.stock),
      minThreshold: Number(itemData.minThreshold),
    };
    setState((prev) => ({
      ...prev,
      inventory: [newItem, ...prev.inventory],
    }));
    showToast(`Added "${newItem.name}" to inventory`);
  }, [showToast]);

  const updateInventoryStock = useCallback((id, newStock) => {
    const clamped = Math.max(0, Number(newStock));
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((inv) =>
        inv.id === id ? { ...inv, stock: clamped } : inv
      ),
    }));
  }, []);

  const updateInventoryItem = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((inv) =>
        inv.id === id ? { ...inv, ...updates } : inv
      ),
    }));
    showToast('Inventory item updated');
  }, [showToast]);

  const deleteInventoryItem = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((inv) => inv.id !== id),
    }));
    showToast('Inventory item removed');
  }, [showToast]);

  // --- Admin: Staff Management ---
  const addStaffMember = useCallback((staffData) => {
    const newStaff = {
      ...staffData,
      id: `staff-${Date.now()}`,
      rating: Number(staffData.rating || 4.8),
    };
    setState((prev) => ({
      ...prev,
      staff: [newStaff, ...prev.staff],
    }));
    showToast(`Added ${newStaff.name} to staff`);
  }, [showToast]);

  const updateStaffMember = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
    showToast('Staff record updated');
  }, [showToast]);

  const deleteStaffMember = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.filter((s) => s.id !== id),
    }));
    showToast('Staff member removed');
  }, [showToast]);

  // --- Admin: Restaurant Settings & Selection ---
  const setSelectedAdminRestaurantId = useCallback((id) => {
    setState((prev) => ({ ...prev, selectedAdminRestaurantId: id }));
  }, []);

  const updateRestaurant = useCallback((id, updates) => {
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) =>
        r.id === id
          ? {
              ...r,
              ...updates,
              deliveryFee: updates.deliveryFee !== undefined ? Number(updates.deliveryFee) : r.deliveryFee,
              minOrder: updates.minOrder !== undefined ? Number(updates.minOrder) : r.minOrder,
            }
          : r
      ),
    }));
    showToast('Restaurant settings saved');
  }, [showToast]);

  // --- Customer Profile ---
  const updateCustomerProfile = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      customerProfile: { ...prev.customerProfile, ...updates },
    }));
    showToast('Profile updated');
  }, [showToast]);

  // --- Reset Demo Data ---
  const resetDemoData = useCallback(() => {
    const fresh = {
      restaurants: INITIAL_RESTAURANTS,
      menuItems: INITIAL_MENU_ITEMS,
      inventory: INITIAL_INVENTORY,
      staff: INITIAL_STAFF,
      orders: INITIAL_ORDERS,
      cart: [],
      customerProfile: INITIAL_CUSTOMER_PROFILE,
      selectedAdminRestaurantId: INITIAL_RESTAURANTS[0].id,
    };
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    showToast('Demo data reset to defaults');
  }, [showToast]);

  const value = {
    ...state,
    isCartOpen,
    setIsCartOpen,
    videoPopupOpen,
    setVideoPopupOpen,
    toast,
    showToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    updateOrderStatus,
    reorderItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuItemAvailability,
    addInventoryItem,
    updateInventoryStock,
    updateInventoryItem,
    deleteInventoryItem,
    addStaffMember,
    updateStaffMember,
    deleteStaffMember,
    setSelectedAdminRestaurantId,
    updateRestaurant,
    updateCustomerProfile,
    resetDemoData,
  };

  return <FoodVerseContext.Provider value={value}>{children}</FoodVerseContext.Provider>;
}

export function useFoodVerse() {
  const ctx = useContext(FoodVerseContext);
  if (!ctx) throw new Error('useFoodVerse must be used inside FoodVerseProvider');
  return ctx;
}
