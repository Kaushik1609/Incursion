import React, { useState } from 'react';
import { Check, X, Search, MapPin, Phone } from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';

const STATUS_TABS = ['All', 'Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered', 'Rejected'];

export default function AdminOrdersPage() {
  const { restaurants, selectedAdminRestaurantId, orders, updateOrderStatus } = useFoodVerse();
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const restaurant = restaurants.find((r) => r.id === selectedAdminRestaurantId) || restaurants[0];

  const filteredOrders = orders.filter((ord) => {
    if (ord.restaurantId !== restaurant.id) return false;
    if (statusFilter !== 'All' && ord.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        ord.id.toLowerCase().includes(q) ||
        ord.customerName.toLowerCase().includes(q) ||
        ord.deliveryAddress.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Order Management</h1>
          <p>Accept incoming orders and update live delivery statuses for <strong>{restaurant.name}</strong></p>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="admin-tabs">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              className={`admin-tab ${statusFilter === tab ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="admin-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search order ID or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="admin-card">
          <p className="admin-empty-text">No orders match the selected filter.</p>
        </div>
      ) : (
        <div className="admin-orders-grid">
          {filteredOrders.map((ord) => (
            <div key={ord.id} className="admin-order-card">
              <div className="admin-order-card__top">
                <div>
                  <span className="order-id-tag">{ord.id}</span>
                  <h4>{ord.customerName}</h4>
                  <small>{new Date(ord.createdAt).toLocaleString()}</small>
                </div>
                <span className={`order-status-pill status-${ord.status.toLowerCase().replace(/\s+/g, '-')}`}>
                  {ord.status}
                </span>
              </div>

              <div className="admin-order-card__meta">
                <span><MapPin size={14} /> {ord.deliveryAddress}</span>
                <span><Phone size={14} /> {ord.customerPhone} • {ord.paymentMethod}</span>
              </div>

              <ul className="admin-order-items">
                {ord.items.map((item, idx) => (
                  <li key={idx}>
                    <span>{item.quantity}x {item.name}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <div className="admin-order-card__footer">
                <strong>Total: ${ord.total.toFixed(2)}</strong>

                <div className="admin-action-btns">
                  {ord.status === 'Pending' && (
                    <>
                      <button
                        className="btn-xs-accept"
                        onClick={() => updateOrderStatus(ord.id, 'Accepted')}
                      >
                        <Check size={14} /> Accept
                      </button>
                      <button
                        className="btn-xs-reject"
                        onClick={() => updateOrderStatus(ord.id, 'Rejected')}
                      >
                        <X size={14} /> Reject
                      </button>
                    </>
                  )}
                  {ord.status === 'Accepted' && (
                    <button
                      className="btn-xs-advance"
                      onClick={() => updateOrderStatus(ord.id, 'Preparing')}
                    >
                      Move to Preparing
                    </button>
                  )}
                  {ord.status === 'Preparing' && (
                    <button
                      className="btn-xs-advance"
                      onClick={() => updateOrderStatus(ord.id, 'Out for Delivery')}
                    >
                      Out for Delivery
                    </button>
                  )}
                  {ord.status === 'Out for Delivery' && (
                    <button
                      className="btn-xs-accept"
                      onClick={() => updateOrderStatus(ord.id, 'Delivered')}
                    >
                      Mark Delivered
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
