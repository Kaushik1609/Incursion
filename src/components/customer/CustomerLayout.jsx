import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  ShoppingBag,
  Search,
  User,
  ClipboardList,
  Store,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';
import CartDrawer from './CartDrawer';

export default function CustomerLayout() {
  const { cart, setIsCartOpen, orders } = useFoodVerse();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = orders.filter(
    (o) => !['Delivered', 'Rejected'].includes(o.status)
  ).length;

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/restaurants?q=${encodeURIComponent(searchTerm.trim())}`);
      setMobileMenuOpen(false);
    } else {
      navigate('/restaurants');
    }
  };

  return (
    <div className="customer-theme">
      <header className="cust-header">
        <div className="container cust-header__inner">
          <Link to="/" className="cust-logo">
            <span className="cust-logo__icon">
              <UtensilsCrossed size={20} />
            </span>
            <span className="cust-logo__text">
              Food<strong>Verse</strong>
            </span>
          </Link>

          <form className="cust-search-bar" onSubmit={handleQuickSearch}>
            <Search size={17} className="cust-search-bar__icon" />
            <input
              type="text"
              placeholder="Search restaurants, pizza, sushi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </form>

          <nav className={`cust-nav ${mobileMenuOpen ? 'is-open' : ''}`}>
            <NavLink to="/" end onClick={() => setMobileMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/restaurants" onClick={() => setMobileMenuOpen(false)}>
              <Store size={16} />
              <span>Restaurants</span>
            </NavLink>
            <NavLink to="/orders" onClick={() => setMobileMenuOpen(false)}>
              <ClipboardList size={16} />
              <span>Orders</span>
              {activeOrdersCount > 0 && (
                <span className="nav-badge">{activeOrdersCount}</span>
              )}
            </NavLink>
            <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)}>
              <User size={16} />
              <span>Profile</span>
            </NavLink>
            <Link
              to="/admin"
              className="switch-portal-btn"
              onClick={() => setMobileMenuOpen(false)}
            >
              <LayoutDashboard size={15} />
              <span>Admin Portal</span>
            </Link>
          </nav>

          <div className="cust-header__actions">
            <button
              className="cart-trigger-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open Cart"
            >
              <ShoppingBag size={19} />
              <span className="cart-trigger-btn__label">Cart</span>
              {totalCartItems > 0 && (
                <span className="cart-trigger-btn__badge">{totalCartItems}</span>
              )}
            </button>

            <button
              className="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <main className="cust-main">
        <Outlet />
      </main>

      <footer className="cust-footer">
        <div className="container cust-footer__inner">
          <div>
            <div className="cust-logo">
              <span className="cust-logo__icon">
                <UtensilsCrossed size={18} />
              </span>
              <span className="cust-logo__text">
                Food<strong>Verse</strong>
              </span>
            </div>
            <p className="cust-footer__tagline">
              Connecting hungry foodies with local kitchens in real time.
            </p>
          </div>
          <div className="cust-footer__links">
            <Link to="/restaurants">Browse Restaurants</Link>
            <Link to="/orders">Track Orders</Link>
            <Link to="/profile">My Profile</Link>
            <Link to="/admin">Restaurant Admin Portal</Link>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
