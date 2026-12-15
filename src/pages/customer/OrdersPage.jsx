import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  ChefHat,
  Bike,
  PackageCheck,
  XCircle,
  RotateCcw,
  MapPin,
} from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';
import { useRealityGlitch } from '../../context/RealityGlitchContext';

const ORDER_STEPS = [
  { key: 'Pending', label: 'Order Placed', icon: Clock },
  { key: 'Accepted', label: 'Accepted', icon: CheckCircle2 },
  { key: 'Preparing', label: 'Preparing', icon: ChefHat },
  { key: 'Out for Delivery', label: 'On the Way', icon: Bike },
  { key: 'Delivered', label: 'Delivered', icon: PackageCheck },
];

function getStepIndex(status) {
  const idx = ORDER_STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

export default function OrdersPage() {
  const { orders, reorderItems, customerProfile, setVideoPopupOpen } = useFoodVerse();
  const { triggerGlitch, getGlitchClass } = useRealityGlitch();
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight');

  const activeOrders = orders.filter((o) => !['Delivered', 'Rejected'].includes(o.status));
  const pastOrders = orders.filter((o) => ['Delivered', 'Rejected'].includes(o.status));

  return (
    <div className="container page-container jumbled-orders-page">
      <div className="page-header-row">
        <div>
          <h1>Your Orders</h1>
          <p>Track live kitchen progress & reorder your past favorites</p>
        </div>
        <Link to="/restaurants" className="btn btn-primary btn-sm">
          Order More Food
        </Link>
      </div>

      {/* INTERCHANGED: Customer Profile & Saved Delivery Addresses inside Orders page */}
      <div className="checkout-card" style={{ marginBottom: 28 }}>
        <div className="checkout-card__header">
          <MapPin size={20} />
          <h3>Delivery Profile & Saved Addresses (From Profile)</h3>
        </div>
        <p style={{ marginBottom: 10 }}>
          <strong>{customerProfile.name}</strong> • {customerProfile.phone} • {customerProfile.email}
        </p>
        <div className="order-items-chips">
          {(customerProfile.savedAddresses || []).map((addr) => (
            <span key={addr.id} className="order-item-chip">
              {addr.label}: {addr.address}
            </span>
          ))}
        </div>
      </div>

      {/* SHUFFLED: Past Orders moved to top (click anywhere on Order History to play video) */}
      <section
        className="orders-section"
        onClick={() => setVideoPopupOpen(true)}
        style={{ cursor: 'pointer' }}
      >
        <h2 className="orders-section__title">Order History ({pastOrders.length})</h2>
        {pastOrders.length === 0 ? (
          <p className="muted-text">No past orders yet.</p>
        ) : (
          <div className="orders-history-grid">
            {pastOrders.map((order) => (
              <div key={order.id} className={`order-history-card ${getGlitchClass(`order-card-${order.id}`)}`}>
                <div className="order-history-card__top">
                  <div>
                    <span className="order-id-tag">{order.id}</span>
                    <h4>{order.restaurantName}</h4>
                    <small>{new Date(order.createdAt).toLocaleDateString()}</small>
                  </div>
                  <span
                    className={`order-status-pill ${
                      order.status === 'Rejected' ? 'status-rejected' : 'status-delivered'
                    }`}
                  >
                    {order.status === 'Rejected' && <XCircle size={13} />}
                    {order.status}
                  </span>
                </div>

                <ul className="order-history-items">
                  {order.items.map((item, i) => (
                    <li key={i}>
                      <span>
                        {item.quantity}x {item.name}
                      </span>
                      <span>${(item.price * item.quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>

                <div className="order-history-card__footer">
                  <strong>Total: ${order.total.toFixed(2)}</strong>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      reorderItems(order);
                      triggerGlitch(`order-card-${order.id}`);
                    }}
                  >
                    <RotateCcw size={14} /> Reorder
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SHUFFLED: Active Orders moved below */}
      <section className="orders-section">
        <h2 className="orders-section__title">
          Active Orders ({activeOrders.length})
        </h2>

        {activeOrders.length === 0 ? (
          <div className="empty-state-box empty-state-box--sm">
            <p>No active orders right now. Hungry?</p>
            <Link to="/restaurants" className="btn btn-outline btn-sm">
              Browse Restaurants
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {activeOrders.map((order) => {
              const currentStep = getStepIndex(order.status);
              return (
                <div
                  key={order.id}
                  className={`order-track-card ${highlightId === order.id ? 'is-highlighted' : ''}`}
                >
                  <div className="order-track-card__top">
                    <div>
                      <span className="order-id-tag">{order.id}</span>
                      <h3>{order.restaurantName}</h3>
                      <p className="order-time">
                        Placed {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="order-track-card__right">
                      <span className={`order-status-pill status-${order.status.toLowerCase().replace(/\s+/g, '-')}`}>
                        {order.status}
                      </span>
                      <strong className="order-total-lg">${order.total.toFixed(2)}</strong>
                    </div>
                  </div>

                  {/* Live Progress Stepper */}
                  <div className="order-stepper">
                    {ORDER_STEPS.map((step, index) => {
                      const Icon = step.icon;
                      const isDone = index <= currentStep;
                      const isCurrent = index === currentStep;
                      return (
                        <div
                          key={step.key}
                          className={`order-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
                        >
                          <div className="order-step__icon">
                            <Icon size={16} />
                          </div>
                          <span>{step.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="order-track-card__details">
                    <div className="order-items-chips">
                      {order.items.map((item, idx) => (
                        <span key={idx} className="order-item-chip">
                          {item.quantity}x {item.name}
                        </span>
                      ))}
                    </div>
                    <div className="order-addr-line">
                      <MapPin size={14} /> {order.deliveryAddress} • {order.paymentMethod}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
