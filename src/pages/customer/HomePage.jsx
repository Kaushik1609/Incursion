import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Star,
  Clock,
  Flame,
  Sparkles,
  ArrowRight,
  Plus,
  Truck,
  Tag,
} from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';
import { useRealityGlitch } from '../../context/RealityGlitchContext';
import { CATEGORIES } from '../../data/mockData';

export default function HomePage() {
  const { restaurants, menuItems, addToCart } = useFoodVerse();
  const { recordInteraction, triggerGlitch, getGlitchClass } = useRealityGlitch();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [heroSearch, setHeroSearch] = useState('');
  const navigate = useNavigate();

  const filteredRestaurants = restaurants.filter((r) =>
    selectedCategory === 'All' ? true : r.category === selectedCategory
  );

  const popularDishes = menuItems
    .filter((item) => item.popular && item.available)
    .slice(0, 6);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    navigate(`/restaurants?q=${encodeURIComponent(heroSearch.trim())}`);
  };

  return (
    <div className="home-page jumbled-home">
      {/* SHUFFLED #1: Popular Dishes Quick Add at the very top */}
      <section className="container section-block jumbled-section-1">
        <div className="section-header">
          <div>
            <h2>Trending Dishes Right Now</h2>
            <p>Customer favorites you can add to your cart in one click</p>
          </div>
        </div>

        <div className="dishes-grid">
          {popularDishes.map((item) => {
            const restaurant = restaurants.find((r) => r.id === item.restaurantId);
            return (
              <div key={item.id} className={`dish-card ${getGlitchClass(`dish-${item.id}`)}`}>
                <Link
                  to={`/restaurant/${item.restaurantId}`}
                  className="dish-card__img-wrap"
                  onClick={() =>
                    recordInteraction({
                      key: `dish-${item.id}`,
                      relatedKeys: [`dish-${item.id}`, `rest-${item.restaurantId}`],
                    })
                  }
                >
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <div className="no-photo-placeholder">NO PHOTO</div>
                  )}
                  <span className={`veg-dot ${item.isVeg ? 'is-veg' : 'is-nonveg'}`} title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'} />
                </Link>
                <div className="dish-card__body">
                  <span className="dish-card__rest">{restaurant?.name}</span>
                  <h4>{item.name}</h4>
                  <p>{item.description}</p>
                  <div className="dish-card__footer">
                    <strong className="dish-price">${item.price.toFixed(2)}</strong>
                    <button
                      className={`btn btn-primary btn-sm ${getGlitchClass(`btn-dish-${item.id}`)}`}
                      disabled={!restaurant?.isOpen}
                      onClick={() => {
                        addToCart(item, restaurant);
                        recordInteraction({
                          key: `dish-${item.id}`,
                          relatedKeys: [`dish-${item.id}`, `rest-${item.restaurantId}`],
                        });
                        triggerGlitch(`btn-dish-${item.id}`);
                      }}
                    >
                      <Plus size={15} /> {restaurant?.isOpen ? 'Add' : 'Closed'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SHUFFLED #2: Promotional Banners in the middle */}
      <section className="container promo-section jumbled-section-2">
        <div className="promo-grid">
          <div className="promo-card promo-card--cream">
            <div className="promo-card__badge">
              <Truck size={14} /> ZERO FEE
            </div>
            <h3>Free Express Delivery</h3>
            <p>Enjoy $0 delivery fee on any order over $30 or use code <code>FREESHIP</code>.</p>
            <Link to="/restaurants" className="promo-card__link">
              Explore Menu <ArrowRight size={15} />
            </Link>
          </div>

          <div className="promo-card promo-card--orange">
            <div className="promo-card__badge">
              <Tag size={14} /> PROMO: WELCOME30
            </div>
            <h3>30% Off Your First Feast</h3>
            <p>Apply code <code>WELCOME30</code> at checkout for instant savings.</p>
            <Link to="/restaurants" className="promo-card__link">
              Order Now <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* SHUFFLED #3: Categories & Featured Restaurants */}
      <section className="container section-block jumbled-section-3">
        <div className="section-header">
          <div>
            <h2>Top Restaurants Near You</h2>
            <p>Handpicked local favorites ready to cook for you</p>
          </div>
          <Link to="/restaurants" className="btn btn-outline btn-sm">
            View All <ArrowRight size={15} />
          </Link>
        </div>

        <div className={`category-pills ${getGlitchClass('home-categories')}`}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`category-pill ${selectedCategory === cat ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedCategory(cat);
                recordInteraction({ key: 'home-categories' });
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="restaurant-grid">
          {filteredRestaurants.map((rest) => (
            <Link
              to={`/restaurant/${rest.id}`}
              key={rest.id}
              className={`rest-card ${getGlitchClass(`rest-${rest.id}`)}`}
              onClick={() =>
                recordInteraction({
                  key: `rest-${rest.id}`,
                  relatedKeys: [`rest-${rest.id}`, 'home-categories'],
                })
              }
            >
              <div className="rest-card__media">
                <img src={rest.image} alt={rest.name} />
                <span className={`status-pill ${rest.isOpen ? 'is-open' : 'is-closed'}`}>
                  {rest.isOpen ? 'Open Now' : 'Closed'}
                </span>
                <span className="rest-card__time">
                  <Clock size={13} /> {rest.deliveryTime}
                </span>
              </div>
              <div className="rest-card__body">
                <div className="rest-card__top">
                  <h3>{rest.name}</h3>
                  <span className="rating-badge">
                    <Star size={13} fill="currentColor" /> {rest.rating}
                  </span>
                </div>
                <p className="rest-card__cuisine">{rest.cuisine}</p>
                <div className="rest-card__meta">
                  <span>Delivery: ${rest.deliveryFee.toFixed(2)}</span>
                  <span>Min: ${rest.minOrder}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SHUFFLED #4: Hero Banner pushed to the bottom */}
      <section className="hero-section jumbled-section-4">
        <div className="container hero-grid">
          <div className="hero-visual">
            <div className="hero-visual__card hero-visual__main">
              <img
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80"
                alt="Delicious gourmet meal spread"
              />
              <div className="hero-floating-badge">
                <Flame size={18} />
                <div>
                  <strong>Free Delivery</strong>
                  <span>On orders $30+</span>
                </div>
              </div>
            </div>
          </div>

          <div className="hero-content">
            <span className="hero-pill">
              <Sparkles size={14} /> Fresh & Hot in 25 mins
            </span>
            <h1>
              Craving Something <span className="text-accent">Extraordinary?</span>
            </h1>
            <p>
              Discover top-rated local kitchens, artisan wood-fired pizzas, smash burgers, and
              fresh sushi delivered straight to your door.
            </p>

            <form className="hero-search-form" onSubmit={handleHeroSearch}>
              <Search size={19} />
              <input
                type="text"
                placeholder="Search for dishes, cuisines, or restaurants..."
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Find Food
              </button>
            </form>

            <div className="hero-stats">
              <div>
                <strong>{restaurants.length}+</strong>
                <span>Partner Kitchens</span>
              </div>
              <div>
                <strong>25 min</strong>
                <span>Avg. Delivery</span>
              </div>
              <div>
                <strong>4.8★</strong>
                <span>Customer Rating</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
