import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  Wallet,
  Banknote,
  Tag,
  ShieldCheck,
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  Clock,
} from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';

export default function CheckoutPage() {
  const {
    cart,
    restaurants,
    orders,
    customerProfile,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    showToast,
  } = useFoodVerse();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(customerProfile.name);
  const [customerPhone, setCustomerPhone] = useState(customerProfile.phone);
  const [deliveryAddress, setDeliveryAddress] = useState(customerProfile.address);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);

  const activeOrders = orders.filter((o) => !['Delivered', 'Rejected'].includes(o.status));

  if (cart.length === 0) {
    return (
      <div className="container page-container">
        <div className="empty-state-box">
          <h2>Your cart is empty</h2>
          <p>Add some delicious food before heading to checkout.</p>
          <Link to="/restaurants" className="btn btn-primary">
            Explore Restaurants
          </Link>
        </div>

        {/* Interchanged: Active Orders section inside Delivery/Checkout page */}
        {activeOrders.length > 0 && (
          <section className="orders-section" style={{ marginTop: 32 }}>
            <h2 className="orders-section__title">Active Orders (Moved to Delivery!)</h2>
            <div className="orders-list">
              {activeOrders.map((ord) => (
                <div key={ord.id} className="order-track-card">
                  <div className="order-track-card__top">
                    <div>
                      <span className="order-id-tag">{ord.id}</span>
                      <h3>{ord.restaurantName}</h3>
                      <p className="order-time"><Clock size={13} /> {ord.deliveryAddress}</p>
                    </div>
                    <div className="order-track-card__right">
                      <span className={`order-status-pill status-${ord.status.toLowerCase().replace(/\s+/g, '-')}`}>
                        {ord.status}
                      </span>
                      <strong>${ord.total.toFixed(2)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  const restaurant = restaurants.find((r) => r.id === cart[0].restaurantId);
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const baseDeliveryFee = subtotal >= 30 ? 0 : (restaurant?.deliveryFee ?? 2.99);
  const deliveryFee = appliedPromo === 'FREESHIP' ? 0 : baseDeliveryFee;
  const discount = appliedPromo === 'WELCOME30' ? subtotal * 0.3 : 0;
  const taxable = Math.max(0, subtotal - discount);
  const tax = taxable * 0.08;
  const total = taxable + deliveryFee + tax;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code === 'WELCOME30' || code === 'FREESHIP') {
      setAppliedPromo(code);
      showToast(`Promo code ${code} applied!`);
    } else {
      showToast('Invalid promo code. Try WELCOME30 or FREESHIP.', 'error');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !deliveryAddress.trim() || !customerPhone.trim()) {
      showToast('Please fill in all required delivery fields.', 'error');
      return;
    }

    const newOrder = placeOrder({
      restaurantId: cart[0].restaurantId,
      restaurantName: restaurant?.name || cart[0].restaurantName,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      notes: notes.trim(),
      paymentMethod,
      items: cart.map((c) => ({
        menuItemId: c.menuItemId,
        name: c.name,
        price: c.price,
        quantity: c.quantity,
      })),
      subtotal: Number(subtotal.toFixed(2)),
      deliveryFee: Number(deliveryFee.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      total: Number(total.toFixed(2)),
    });

    navigate(`/orders?highlight=${newOrder.id}`);
  };

  return (
    <div className="container page-container">
      <Link to={`/restaurant/${cart[0].restaurantId}`} className="back-link">
        <ArrowLeft size={16} /> Back to {restaurant?.name || 'Menu'}
      </Link>

      <h1 className="page-title-lg">Checkout</h1>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit}>
          {/* Delivery Info */}
          <div className="checkout-card">
            <div className="checkout-card__header">
              <MapPin size={20} />
              <h3>Delivery Details</h3>
            </div>

            {customerProfile.savedAddresses?.length > 0 && (
              <div className="saved-addr-chips">
                <span>Saved:</span>
                {customerProfile.savedAddresses.map((addr) => (
                  <button
                    type="button"
                    key={addr.id}
                    className={`addr-chip ${deliveryAddress === addr.address ? 'is-active' : ''}`}
                    onClick={() => setDeliveryAddress(addr.address)}
                  >
                    {addr.label}
                  </button>
                ))}
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label>Delivery Address *</label>
              <input
                type="text"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Street, Apt / Suite, Landmark"
                required
              />
            </div>

            <div className="form-field">
              <label>Delivery Instructions (Optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gate code, ring doorbell, leave at door..."
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="checkout-card">
            <div className="checkout-card__header">
              <CreditCard size={20} />
              <h3>Payment Method</h3>
            </div>

            <div className="payment-options">
              {[
                { label: 'Credit Card', icon: CreditCard, desc: 'Visa, Mastercard, Amex' },
                { label: 'Digital Wallet', icon: Wallet, desc: 'Apple Pay / Google Pay' },
                { label: 'Cash on Delivery', icon: Banknote, desc: 'Pay when rider arrives' },
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <label
                    key={opt.label}
                    className={`payment-option ${paymentMethod === opt.label ? 'is-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.label}
                      checked={paymentMethod === opt.label}
                      onChange={() => setPaymentMethod(opt.label)}
                    />
                    <Icon size={20} />
                    <div>
                      <strong>{opt.label}</strong>
                      <small>{opt.desc}</small>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            <ShieldCheck size={20} /> Place Order • ${total.toFixed(2)}
          </button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="checkout-summary">
          <div className="checkout-card">
            <h3>Order Summary</h3>
            <p className="summary-rest-name">{restaurant?.name}</p>

            <div className="summary-items">
              {cart.map((item) => (
                <div key={item.menuItemId} className="summary-item-row">
                  <div className="summary-item-row__left">
                    <strong>{item.name}</strong>
                    <div className="qty-stepper qty-stepper--sm">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.menuItemId, -1)}
                      >
                        <Minus size={12} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.menuItemId, 1)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="summary-item-row__right">
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                    <button
                      type="button"
                      className="icon-btn-xs"
                      onClick={() => removeFromCart(item.menuItemId)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form className="promo-input-row" onSubmit={handleApplyPromo}>
              <Tag size={16} />
              <input
                type="text"
                placeholder="Promo code (WELCOME30)"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <button type="submit" className="btn btn-outline btn-sm">
                Apply
              </button>
            </form>

            <div className="cart-summary-rows">
              <div>
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="text-success">
                  <span>Promo ({appliedPromo})</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div>
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}</span>
              </div>
              <div>
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="cart-summary-total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* INTERCHANGED: Active Orders right on the Delivery / Checkout page */}
      {activeOrders.length > 0 && (
        <section className="orders-section" style={{ marginTop: 36 }}>
          <h2 className="orders-section__title">Active Orders (In Delivery Page)</h2>
          <div className="orders-list">
            {activeOrders.map((ord) => (
              <div key={ord.id} className="order-track-card">
                <div className="order-track-card__top">
                  <div>
                    <span className="order-id-tag">{ord.id}</span>
                    <h3>{ord.restaurantName}</h3>
                    <p className="order-time"><Clock size={13} /> {ord.deliveryAddress}</p>
                  </div>
                  <div className="order-track-card__right">
                    <span className={`order-status-pill status-${ord.status.toLowerCase().replace(/\s+/g, '-')}`}>
                      {ord.status}
                    </span>
                    <strong>${ord.total.toFixed(2)}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
