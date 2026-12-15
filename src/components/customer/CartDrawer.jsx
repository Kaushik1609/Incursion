import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';

export default function CartDrawer() {
  const {
    cart,
    restaurants,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useFoodVerse();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const activeRestaurant = cart.length > 0
    ? restaurants.find((r) => r.id === cart[0].restaurantId)
    : null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = cart.length === 0 ? 0 : subtotal >= 30 ? 0 : (activeRestaurant?.deliveryFee ?? 2.99);
  const tax = subtotal * 0.08;
  const total = subtotal + deliveryFee + tax;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="cart-overlay" onClick={() => setIsCartOpen(false)}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()} aria-label="Shopping Cart">
        <div className="cart-drawer__header">
          <div className="cart-drawer__title">
            <ShoppingBag size={20} />
            <h3>Your Cart</h3>
            <span className="cart-count-pill">
              {cart.reduce((sum, i) => sum + i.quantity, 0)}
            </span>
          </div>
          <button className="icon-btn" onClick={() => setIsCartOpen(false)} aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty__icon">
              <ShoppingBag size={40} />
            </div>
            <h4>Your cart is empty</h4>
            <p>Explore restaurants and add delicious dishes to get started.</p>
            <button
              className="btn btn-primary"
              onClick={() => {
                setIsCartOpen(false);
                navigate('/restaurants');
              }}
            >
              Browse Restaurants
            </button>
          </div>
        ) : (
          <>
            <div className="cart-restaurant-banner">
              <span>Ordering from</span>
              <strong>{activeRestaurant?.name || cart[0].restaurantName}</strong>
              {subtotal < 30 && (
                <small>Add ${(30 - subtotal).toFixed(2)} more for free delivery</small>
              )}
            </div>

            <div className="cart-items-list">
              {cart.map((item) => (
                <div key={item.menuItemId} className="cart-item">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="cart-item__img" />
                  ) : (
                    <div className="no-photo-placeholder cart-item__img">NO IMG</div>
                  )}
                  <div className="cart-item__info">
                    <h4>{item.name}</h4>
                    <span className="cart-item__price">${(item.price * item.quantity).toFixed(2)}</span>
                    <div className="cart-item__controls">
                      <div className="qty-stepper">
                        <button
                          onClick={() => updateCartQuantity(item.menuItemId, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => updateCartQuantity(item.menuItemId, 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        className="cart-item__remove"
                        onClick={() => removeFromCart(item.menuItemId)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-drawer__footer">
              <div className="cart-summary-rows">
                <div>
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div>
                  <span>Delivery Fee</span>
                  <span>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
                </div>
                <div>
                  <span>Estimated Tax (8%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="cart-summary-total">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="cart-drawer__actions">
                <button className="btn btn-ghost btn-sm" onClick={clearCart}>
                  Clear Cart
                </button>
                <button className="btn btn-primary btn-block" onClick={handleCheckout}>
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
