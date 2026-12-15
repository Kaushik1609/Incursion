import React from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Clock,
  AlertTriangle,
  Check,
  X,
  ArrowRight,
  Users,
} from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';
import { useRealityGlitch } from '../../context/RealityGlitchContext';
import HtmlLeakCard from '../../components/admin/HtmlLeakCard';

export default function AdminDashboardPage() {
  const {
    restaurants,
    selectedAdminRestaurantId,
    orders,
    inventory,
    staff,
    menuItems,
    updateOrderStatus,
  } = useFoodVerse();
  const { recordInteraction, triggerGlitch, getGlitchClass } = useRealityGlitch();

  const restaurant = restaurants.find((r) => r.id === selectedAdminRestaurantId) || restaurants[0];
  const restOrders = orders.filter((o) => o.restaurantId === restaurant.id);
  const restInventory = inventory.filter((i) => i.restaurantId === restaurant.id);
  const restStaff = staff.filter((s) => s.restaurantId === restaurant.id);
  const restMenu = menuItems.filter((m) => m.restaurantId === restaurant.id);

  const validOrders = restOrders.filter((o) => o.status !== 'Rejected');
  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const activeOrders = restOrders.filter((o) => !['Delivered', 'Rejected'].includes(o.status));
  const lowStockItems = restInventory.filter((i) => i.stock <= i.minThreshold);
  const onDutyStaff = restStaff.filter((s) => s.status === 'On Duty').length;

  return (
    <div className="admin-page jumbled-admin">
      {/* SHUFFLED #1: Low Stock & Recent Orders first */}
      <div className="admin-dash-grid">
        {/* Low Stock Alerts Panel swapped to left (with click-to-leak HTML) */}
        <HtmlLeakCard
          className={`admin-card ${getGlitchClass('admin-low-stock')}`}
          htmlSnippet={`<div class="admin-card">\n  <h3>Low Stock Alerts</h3>\n  <div class="low-stock-list">\n    <!-- ${lowStockItems.length} item(s) below threshold -->\n  </div>\n</div>`}
        >
          <div className="admin-card__header">
            <h3>Low Stock Alerts</h3>
            <Link
              to="/admin/inventory"
              className="admin-link"
              onClick={() => recordInteraction({ key: 'admin-low-stock', relatedKeys: ['admin-low-stock', 'admin-kpi-stock'] })}
            >
              Restock
            </Link>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="admin-ok-box">
              <Clock size={18} />
              <span>All inventory items are well stocked!</span>
            </div>
          ) : (
            <div className="low-stock-list">
              {lowStockItems.map((item) => (
                <div key={item.id} className="low-stock-row">
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.category} • Min: {item.minThreshold} {item.unit}</small>
                  </div>
                  <span className={`stock-badge ${item.stock === 0 ? 'is-out' : 'is-low'}`}>
                    {item.stock} {item.unit}
                  </span>
                </div>
              ))}
            </div>
          )}
        </HtmlLeakCard>

        {/* Recent Orders Panel */}
        <div className={`admin-card ${getGlitchClass('admin-recent-orders')}`}>
          <div className="admin-card__header">
            <h3>Recent Orders</h3>
            <Link
              to="/admin/orders"
              className="admin-link"
              onClick={() => recordInteraction({ key: 'admin-recent-orders', relatedKeys: ['admin-recent-orders', 'admin-kpi-active', 'admin-kpi-revenue'] })}
            >
              View All
            </Link>
          </div>

          {restOrders.length === 0 ? (
            <p className="admin-empty-text">No orders for this restaurant yet.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Quick Action</th>
                  </tr>
                </thead>
                <tbody>
                  {restOrders.slice(0, 6).map((ord) => (
                    <tr key={ord.id}>
                      <td><strong>{ord.id}</strong></td>
                      <td>{ord.customerName}</td>
                      <td>{ord.items.reduce((s, i) => s + i.quantity, 0)} items</td>
                      <td><strong>${ord.total.toFixed(2)}</strong></td>
                      <td>
                        <span className={`order-status-pill status-${ord.status.toLowerCase().replace(/\s+/g, '-')}`}>
                          {ord.status}
                        </span>
                      </td>
                      <td>
                        {ord.status === 'Pending' ? (
                          <div className="admin-action-btns">
                            <button
                              className="btn-xs-accept"
                              onClick={() => {
                                updateOrderStatus(ord.id, 'Accepted');
                                triggerGlitch(['admin-kpi-active', 'admin-kpi-revenue']);
                              }}
                              title="Accept Order"
                            >
                              <Check size={14} /> Accept
                            </button>
                            <button
                              className="btn-xs-reject"
                              onClick={() => {
                                updateOrderStatus(ord.id, 'Rejected');
                                triggerGlitch('admin-recent-orders');
                              }}
                              title="Reject Order"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : ord.status === 'Accepted' ? (
                          <button
                            className="btn-xs-advance"
                            onClick={() => updateOrderStatus(ord.id, 'Preparing')}
                          >
                            Start Preparing
                          </button>
                        ) : ord.status === 'Preparing' ? (
                          <button
                            className="btn-xs-advance"
                            onClick={() => updateOrderStatus(ord.id, 'Out for Delivery')}
                          >
                            Dispatch
                          </button>
                        ) : ord.status === 'Out for Delivery' ? (
                          <button
                            className="btn-xs-accept"
                            onClick={() => updateOrderStatus(ord.id, 'Delivered')}
                          >
                            Mark Delivered
                          </button>
                        ) : (
                          <span className="admin-muted">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* SHUFFLED #2: Page Header in the middle */}
      <div className="admin-page-header" style={{ marginTop: 24 }}>
        <div>
          <h1>Dashboard Overview</h1>
          <p>Real-time operations for <strong>{restaurant.name}</strong></p>
        </div>
        <Link to="/admin/orders" className="btn-admin-primary">
          Manage All Orders <ArrowRight size={15} />
        </Link>
      </div>

      {/* SHUFFLED #3: KPI Cards at the bottom */}
      <div className="admin-kpi-grid">
        <HtmlLeakCard
          className={`admin-kpi-card ${getGlitchClass('admin-kpi-staff')}`}
          htmlSnippet={`<div class="admin-kpi-card">\n  <span>Staff On Duty</span>\n  <strong>${onDutyStaff} / ${restStaff.length}</strong>\n</div>`}
        >
          <div className="admin-kpi-icon is-teal">
            <Users size={22} />
          </div>
          <div>
            <span>Staff On Duty</span>
            <strong>{onDutyStaff} / {restStaff.length}</strong>
            <small>{restMenu.filter((m) => m.available).length} active menu dishes</small>
          </div>
        </HtmlLeakCard>

        <div className={`admin-kpi-card ${getGlitchClass('admin-kpi-stock')}`}>
          <div className="admin-kpi-icon is-amber">
            <AlertTriangle size={22} />
          </div>
          <div>
            <span>Low Stock Alerts</span>
            <strong>{lowStockItems.length}</strong>
            <small>{restInventory.length} total tracked items</small>
          </div>
        </div>

        <div className={`admin-kpi-card ${getGlitchClass('admin-kpi-active')}`}>
          <div className="admin-kpi-icon is-indigo">
            <ShoppingBag size={22} />
          </div>
          <div>
            <span>Active Orders</span>
            <strong>{activeOrders.length}</strong>
            <small>{restOrders.filter((o) => o.status === 'Pending').length} awaiting approval</small>
          </div>
        </div>

        <div className={`admin-kpi-card ${getGlitchClass('admin-kpi-revenue')}`}>
          <div className="admin-kpi-icon is-blue">
            <DollarSign size={22} />
          </div>
          <div>
            <span>Total Revenue</span>
            <strong>${totalRevenue.toFixed(2)}</strong>
            <small>{validOrders.length} completed/active orders</small>
          </div>
        </div>
      </div>
    </div>
  );
}
