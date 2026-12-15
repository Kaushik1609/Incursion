import React from 'react';
import { TrendingUp, DollarSign, ShoppingBag, Award } from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';
import HtmlLeakCard from '../../components/admin/HtmlLeakCard';

const WEEKLY_DATA = [
  { day: 'Mon', revenue: 420 },
  { day: 'Tue', revenue: 580 },
  { day: 'Wed', revenue: 510 },
  { day: 'Thu', revenue: 690 },
  { day: 'Fri', revenue: 940 },
  { day: 'Sat', revenue: 1120 },
  { day: 'Sun', revenue: 880 },
];

export default function AdminAnalyticsPage() {
  const { restaurants, selectedAdminRestaurantId, orders } = useFoodVerse();
  const restaurant = restaurants.find((r) => r.id === selectedAdminRestaurantId) || restaurants[0];

  const restOrders = orders.filter((o) => o.restaurantId === restaurant.id);
  const validOrders = restOrders.filter((o) => o.status !== 'Rejected');
  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const avgOrderValue = validOrders.length > 0 ? totalRevenue / validOrders.length : 0;

  // Dish popularity breakdown from live orders
  const dishStats = {};
  validOrders.forEach((ord) => {
    ord.items.forEach((item) => {
      if (!dishStats[item.name]) {
        dishStats[item.name] = { name: item.name, qty: 0, revenue: 0 };
      }
      dishStats[item.name].qty += item.quantity;
      dishStats[item.name].revenue += item.price * item.quantity;
    });
  });

  const topDishes = Object.values(dishStats)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Order status breakdown
  const statusCounts = ['Pending', 'Accepted', 'Preparing', 'Out for Delivery', 'Delivered', 'Rejected'].map(
    (status) => ({
      status,
      count: restOrders.filter((o) => o.status === status).length,
    })
  );

  const maxWeekly = Math.max(...WEEKLY_DATA.map((d) => d.revenue));

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Revenue & Order Analytics</h1>
          <p>Performance metrics for <strong>{restaurant.name}</strong></p>
        </div>
      </div>

      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon is-blue"><DollarSign size={22} /></div>
          <div>
            <span>Live Order Revenue</span>
            <strong>${totalRevenue.toFixed(2)}</strong>
            <small>From {validOrders.length} active/completed orders</small>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon is-indigo"><ShoppingBag size={22} /></div>
          <div>
            <span>Avg. Order Value</span>
            <strong>${avgOrderValue.toFixed(2)}</strong>
            <small>Per customer checkout</small>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon is-teal"><TrendingUp size={22} /></div>
          <div>
            <span>7-Day Projected</span>
            <strong>${WEEKLY_DATA.reduce((s, d) => s + d.revenue, 0).toLocaleString()}</strong>
            <small>+14.2% vs last week</small>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-icon is-amber"><Award size={22} /></div>
          <div>
            <span>Customer Rating</span>
            <strong>{restaurant.rating} / 5.0</strong>
            <small>{restaurant.reviewCount} verified reviews</small>
          </div>
        </div>
      </div>

      <div className="admin-dash-grid">
        {/* Weekly Revenue Bar Chart */}
        <div className="admin-card">
          <div className="admin-card__header">
            <h3>Weekly Revenue Trend ($)</h3>
          </div>
          <div className="analytics-bar-chart">
            {WEEKLY_DATA.map((d) => {
              const heightPct = Math.round((d.revenue / maxWeekly) * 100);
              return (
                <div key={d.day} className="bar-col">
                  <span className="bar-value">${d.revenue}</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ height: `${heightPct}%` }} />
                  </div>
                  <span className="bar-label">{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Breakdown (20-30% HTML leak on click) */}
        <HtmlLeakCard
          className="admin-card"
          htmlSnippet={`<section class="status-breakdown-list">\n  <h3>Orders by Status</h3>\n  <!-- ${restOrders.length} records serialized -->\n</section>`}
        >
          <div className="admin-card__header">
            <h3>Orders by Status</h3>
          </div>
          <div className="status-breakdown-list">
            {statusCounts.map((s) => {
              const pct = restOrders.length > 0 ? Math.round((s.count / restOrders.length) * 100) : 0;
              return (
                <div key={s.status} className="status-breakdown-row">
                  <div className="status-breakdown-row__top">
                    <span>{s.status}</span>
                    <strong>{s.count} ({pct}%)</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </HtmlLeakCard>
      </div>

      {/* Top Selling Dishes */}
      <div className="admin-card" style={{ marginTop: 20 }}>
        <div className="admin-card__header">
          <h3>Top Selling Dishes (Live Orders)</h3>
        </div>
        {topDishes.length === 0 ? (
          <p className="admin-empty-text">No order items recorded yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Dish Name</th>
                  <th>Units Sold</th>
                  <th>Revenue Generated</th>
                </tr>
              </thead>
              <tbody>
                {topDishes.map((d) => (
                  <tr key={d.name}>
                    <td><strong>{d.name}</strong></td>
                    <td>{d.qty}</td>
                    <td><strong>${d.revenue.toFixed(2)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
