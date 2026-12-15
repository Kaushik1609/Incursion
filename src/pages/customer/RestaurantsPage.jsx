import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Star, Clock, SlidersHorizontal, MapPin } from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';
import { useRealityGlitch } from '../../context/RealityGlitchContext';
import { CATEGORIES } from '../../data/mockData';

export default function RestaurantsPage() {
  const { restaurants, menuItems } = useFoodVerse();
  const { recordInteraction, triggerGlitch, getGlitchClass } = useRealityGlitch();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('All');
  const [minRating, setMinRating] = useState(0);
  const [openOnly, setOpenOnly] = useState(false);
  const [sortBy, setSortBy] = useState('popular');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return restaurants
      .filter((r) => {
        if (category !== 'All' && r.category !== category) return false;
        if (r.rating < minRating) return false;
        if (openOnly && !r.isOpen) return false;
        if (!q) return true;

        const matchesRest =
          r.name.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q);
        const matchesMenu = menuItems.some(
          (m) => m.restaurantId === r.id && m.name.toLowerCase().includes(q)
        );
        return matchesRest || matchesMenu;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'fee') return a.deliveryFee - b.deliveryFee;
        return b.reviewCount - a.reviewCount;
      });
  }, [restaurants, menuItems, query, category, minRating, openOnly, sortBy]);

  const handleQueryChange = (val) => {
    setQuery(val);
    if (val) {
      setSearchParams({ q: val });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="container page-container jumbled-restaurants-page">
      {/* SHUFFLED: Category Pills at very top */}
      <div className={`category-pills ${getGlitchClass('rest-categories')}`}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`category-pill ${category === cat ? 'is-active' : ''}`}
            onClick={() => {
              setCategory(cat);
              recordInteraction({ key: 'rest-categories' });
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="empty-state-box">
          <h3>No restaurants match your filters</h3>
          <p>Try clearing your search or choosing another category.</p>
          <button
            className="btn btn-primary"
            onClick={() => {
              handleQueryChange('');
              setCategory('All');
              setMinRating(0);
              setOpenOnly(false);
              triggerGlitch(['rest-categories', 'rest-filter-toolbar']);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="restaurant-grid jumbled-rest-grid">
          {filtered.map((rest) => (
            <Link
              to={`/restaurant/${rest.id}`}
              key={rest.id}
              className={`rest-card ${getGlitchClass(`rest-${rest.id}`)}`}
              onClick={() =>
                recordInteraction({
                  key: `rest-${rest.id}`,
                  relatedKeys: [`rest-${rest.id}`, 'rest-categories'],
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
                <p className="rest-card__address">
                  <MapPin size={13} /> {rest.address}
                </p>
                <div className="rest-card__meta">
                  <span>Delivery: ${rest.deliveryFee.toFixed(2)}</span>
                  <span>Min Order: ${rest.minOrder}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* SHUFFLED: Header & Filter Toolbar moved below the cards */}
      <div className="page-header-row" style={{ marginTop: 36 }}>
        <div>
          <h1>All Restaurants</h1>
          <p>Browse {restaurants.length} curated kitchens & filter by your cravings</p>
        </div>
      </div>

      <div className={`filter-toolbar ${getGlitchClass('rest-filter-toolbar')}`}>
        <div className="filter-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by restaurant, cuisine, or dish..."
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
          />
        </div>

        <div className="filter-controls">
          <div className="filter-select-group">
            <SlidersHorizontal size={15} />
            <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
              <option value={0}>Any Rating</option>
              <option value={4.5}>4.5+ Stars</option>
              <option value={4.7}>4.7+ Stars</option>
              <option value={4.8}>4.8+ Stars</option>
            </select>
          </div>

          <select
            className="filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="fee">Lowest Delivery Fee</option>
          </select>

          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={openOnly}
              onChange={(e) => setOpenOnly(e.target.checked)}
            />
            <span>Open Now</span>
          </label>
        </div>
      </div>
    </div>
  );
}
