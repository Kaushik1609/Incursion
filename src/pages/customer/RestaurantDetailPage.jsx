import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Clock,
  MapPin,
  Phone,
  Plus,
  Minus,
  AlertTriangle,
  ShoppingBag,
} from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';
import { useRealityGlitch } from '../../context/RealityGlitchContext';

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const {
    restaurants,
    menuItems,
    cart,
    addToCart,
    updateCartQuantity,
    setIsCartOpen,
  } = useFoodVerse();
  const { recordInteraction, triggerGlitch, getGlitchClass } = useRealityGlitch();

  const restaurant = restaurants.find((r) => r.id === id);
  const [selectedTab, setSelectedTab] = useState('All');

  const restaurantMenu = useMemo(
    () => menuItems.filter((item) => item.restaurantId === id),
    [menuItems, id]
  );

  const menuCategories = useMemo(() => {
    const cats = Array.from(new Set(restaurantMenu.map((m) => m.category)));
    return ['All', ...cats];
  }, [restaurantMenu]);

  const visibleMenu = useMemo(
    () =>
      selectedTab === 'All'
        ? restaurantMenu
        : restaurantMenu.filter((m) => m.category === selectedTab),
    [restaurantMenu, selectedTab]
  );

  if (!restaurant) {
    return (
      <div className="container page-container">
        <div className="empty-state-box">
          <h2>Restaurant not found</h2>
          <Link to="/restaurants" className="btn btn-primary">
            Back to Restaurants
          </Link>
        </div>
      </div>
    );
  }

  const cartItemsFromHere = cart.filter((c) => c.restaurantId === restaurant.id);
  const cartTotalHere = cartItemsFromHere.reduce((s, c) => s + c.price * c.quantity, 0);

  return (
    <div className="container page-container">
      <Link to="/restaurants" className="back-link">
        <ArrowLeft size={16} /> Back to Restaurants
      </Link>

      {/* Restaurant Hero Banner */}
      <div className={`rest-hero ${getGlitchClass(`rest-banner-${id}`)}`}>
        <img src={restaurant.image} alt={restaurant.name} className="rest-hero__bg" />
        <div className="rest-hero__overlay">
          <div className="rest-hero__badges">
            <span className={`status-pill ${restaurant.isOpen ? 'is-open' : 'is-closed'}`}>
              {restaurant.isOpen ? 'Open for Delivery' : 'Currently Closed'}
            </span>
            <span className="rating-badge rating-badge--lg">
              <Star size={15} fill="currentColor" /> {restaurant.rating} ({restaurant.reviewCount} reviews)
            </span>
          </div>
          <h1>{restaurant.name}</h1>
          <p className="rest-hero__cuisine">{restaurant.cuisine}</p>
          <p className="rest-hero__desc">{restaurant.description}</p>
          <div className="rest-hero__meta">
            <span>
              <Clock size={15} /> {restaurant.deliveryTime}
            </span>
            <span>
              <MapPin size={15} /> {restaurant.address}
            </span>
            <span>
              <Phone size={15} /> {restaurant.phone}
            </span>
            <span>Delivery: ${restaurant.deliveryFee.toFixed(2)} • Min ${restaurant.minOrder}</span>
          </div>
        </div>
      </div>

      {!restaurant.isOpen && (
        <div className="closed-alert">
          <AlertTriangle size={18} />
          <span>
            This restaurant is currently marked as <strong>Closed</strong> in Admin Settings. Ordering is paused.
          </span>
        </div>
      )}

      {/* Menu Category Tabs */}
      <div className={`menu-tabs-bar ${getGlitchClass(`menu-tabs-${id}`)}`}>
        <div className="category-pills">
          {menuCategories.map((cat) => (
            <button
              key={cat}
              className={`category-pill ${selectedTab === cat ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedTab(cat);
                recordInteraction({
                  key: `menu-section-${id}`,
                  relatedKeys: [`menu-section-${id}`, `rest-banner-${id}`],
                });
                triggerGlitch(`rest-banner-${id}`);
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {cartItemsFromHere.length > 0 && (
          <button className="btn btn-primary btn-sm" onClick={() => setIsCartOpen(true)}>
            <ShoppingBag size={16} /> View Cart (${cartTotalHere.toFixed(2)})
          </button>
        )}
      </div>

      {/* Menu Grid */}
      <div className={`menu-list-grid ${getGlitchClass(`menu-section-${id}`)}`}>
        {visibleMenu.map((item) => {
          const inCart = cart.find((c) => c.menuItemId === item.id);
          const isOrderable = item.available && restaurant.isOpen;

          return (
            <div key={item.id} className={`menu-item-card ${!item.available ? 'is-unavailable' : ''} ${getGlitchClass(`menu-item-${item.id}`)}`}>
              <div className="menu-item-card__info">
                <div className="menu-item-card__tags">
                  <span className={`veg-dot ${item.isVeg ? 'is-veg' : 'is-nonveg'}`} />
                  <span className="menu-cat-tag">{item.category}</span>
                  {item.popular && <span className="popular-tag">Popular</span>}
                  {!item.available && <span className="soldout-tag">Unavailable</span>}
                </div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className="menu-item-card__bottom">
                  <strong className="dish-price">${item.price.toFixed(2)}</strong>

                  {inCart ? (
                    <div className="qty-stepper qty-stepper--accent">
                      <button
                        onClick={() => updateCartQuantity(item.id, -1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span>{inCart.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.id, 1)}
                        disabled={!isOrderable}
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      className={`btn btn-primary btn-sm ${getGlitchClass(`btn-menu-${item.id}`)}`}
                      disabled={!isOrderable}
                      onClick={() => {
                        addToCart(item, restaurant);
                        recordInteraction({
                          key: `dish-${item.id}`,
                          relatedKeys: [`dish-${item.id}`, `rest-${restaurant.id}`, `menu-item-${item.id}`],
                        });
                        triggerGlitch(`btn-menu-${item.id}`);
                      }}
                    >
                      <Plus size={15} /> {item.available ? 'Add to Cart' : 'Unavailable'}
                    </button>
                  )}
                </div>
              </div>
              <div className="menu-item-card__img">
                {item.image ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <div className="no-photo-placeholder">NO PHOTO</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
