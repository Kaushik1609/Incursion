import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Utensils,
  Boxes,
  Users,
  BarChart3,
  Settings,
  Store,
  AlertTriangle,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';

export default function AdminLayout() {
  const {
    restaurants,
    selectedAdminRestaurantId,
    setSelectedAdminRestaurantId,
    orders,
    inventory,
  } = useFoodVerse();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const selectedRestaurant =
    restaurants.find((r) => r.id === selectedAdminRestaurantId) || restaurants[0];

  const pendingOrdersCount = orders.filter(
    (o) => o.restaurantId === selectedRestaurant.id && o.status === 'Pending'
  ).length;

  const lowStockCount = inventory.filter(
    (inv) => inv.restaurantId === selectedRestaurant.id && inv.stock <= inv.minThreshold
  ).length;

  return (
    <div className="admin-theme">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="admin-sidebar__brand">
          <div className="admin-brand-logo">
            <Store size={20} />
          </div>
          <div>
            <strong>FoodVerse</strong>
            <span>Restaurant Admin</span>
          </div>
          <button
            className="admin-sidebar__close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav">
          <NavLink to="/admin" end onClick={() => setSidebarOpen(false)}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/admin/orders" onClick={() => setSidebarOpen(false)}>
            <ClipboardList size={18} />
            <span>Orders</span>
            {pendingOrdersCount > 0 && (
              <span className="admin-nav-badge">{pendingOrdersCount}</span>
            )}
          </NavLink>
          <NavLink to="/admin/menu" onClick={() => setSidebarOpen(false)}>
            <Utensils size={18} />
            <span>Menu Management</span>
          </NavLink>
          <NavLink to="/admin/inventory" onClick={() => setSidebarOpen(false)}>
            <Boxes size={18} />
            <span>Inventory</span>
            {lowStockCount > 0 && (
              <span className="admin-nav-badge is-warn">{lowStockCount}</span>
            )}
          </NavLink>
          <NavLink to="/admin/staff" onClick={() => setSidebarOpen(false)}>
            <Users size={18} />
            <span>Staff Management</span>
          </NavLink>
          <NavLink to="/admin/analytics" onClick={() => setSidebarOpen(false)}>
            <BarChart3 size={18} />
            <span>Analytics</span>
          </NavLink>
          <NavLink to="/admin/settings" onClick={() => setSidebarOpen(false)}>
            <Settings size={18} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="admin-sidebar__footer">
          <Link to="/" className="admin-switch-customer">
            <ExternalLink size={16} />
            <span>Customer Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-content-wrap">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              className="admin-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>
            <div className="admin-rest-switcher">
              <label htmlFor="rest-select">Managing:</label>
              <select
                id="rest-select"
                value={selectedRestaurant.id}
                onChange={(e) => setSelectedAdminRestaurantId(e.target.value)}
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <span className={`admin-open-pill ${selectedRestaurant.isOpen ? 'is-open' : 'is-closed'}`}>
              {selectedRestaurant.isOpen ? 'Kitchen Open' : 'Kitchen Closed'}
            </span>
          </div>

          <div className="admin-topbar__right">
            {lowStockCount > 0 && (
              <Link to="/admin/inventory" className="admin-alert-chip">
                <AlertTriangle size={15} />
                <span>{lowStockCount} Low Stock</span>
              </Link>
            )}
            <Link to={`/restaurant/${selectedRestaurant.id}`} className="btn-admin-outline">
              View Live Menu <ExternalLink size={14} />
            </Link>
          </div>
        </header>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
