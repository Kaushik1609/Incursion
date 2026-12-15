import React, { useState, useEffect } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';

export default function AdminSettingsPage() {
  const {
    restaurants,
    selectedAdminRestaurantId,
    updateRestaurant,
    resetDemoData,
  } = useFoodVerse();

  const restaurant = restaurants.find((r) => r.id === selectedAdminRestaurantId) || restaurants[0];

  const [name, setName] = useState(restaurant.name);
  const [cuisine, setCuisine] = useState(restaurant.cuisine);
  const [description, setDescription] = useState(restaurant.description);
  const [deliveryTime, setDeliveryTime] = useState(restaurant.deliveryTime);
  const [deliveryFee, setDeliveryFee] = useState(String(restaurant.deliveryFee));
  const [minOrder, setMinOrder] = useState(String(restaurant.minOrder));
  const [address, setAddress] = useState(restaurant.address);
  const [phone, setPhone] = useState(restaurant.phone);
  const [isOpen, setIsOpen] = useState(restaurant.isOpen);

  useEffect(() => {
    setName(restaurant.name);
    setCuisine(restaurant.cuisine);
    setDescription(restaurant.description);
    setDeliveryTime(restaurant.deliveryTime);
    setDeliveryFee(String(restaurant.deliveryFee));
    setMinOrder(String(restaurant.minOrder));
    setAddress(restaurant.address);
    setPhone(restaurant.phone);
    setIsOpen(restaurant.isOpen);
  }, [restaurant]);

  const handleSave = (e) => {
    e.preventDefault();
    updateRestaurant(restaurant.id, {
      name,
      cuisine,
      description,
      deliveryTime,
      deliveryFee: Number(deliveryFee),
      minOrder: Number(minOrder),
      address,
      phone,
      isOpen,
    });
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Restaurant Settings</h1>
          <p>Configure storefront profile, delivery fees, and open/closed status</p>
        </div>
        <button type="button" className="btn-admin-outline" onClick={resetDemoData}>
          <RotateCcw size={15} /> Reset Demo Data
        </button>
      </div>

      <form className="admin-card admin-settings-form" onSubmit={handleSave}>
        <div className="settings-toggle-banner">
          <div>
            <strong>Storefront Status ({isOpen ? 'Open' : 'Closed'})</strong>
            <p>Toggle off to pause incoming customer orders immediately.</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={isOpen}
              onChange={(e) => setIsOpen(e.target.checked)}
            />
            <span className="switch-slider" />
          </label>
        </div>

        <div className="form-grid-2">
          <div className="form-field">
            <label>Restaurant Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-field">
            <label>Cuisine Tagline</label>
            <input type="text" value={cuisine} onChange={(e) => setCuisine(e.target.value)} required />
          </div>
        </div>

        <div className="form-field">
          <label>Description</label>
          <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="form-grid-3">
          <div className="form-field">
            <label>Delivery Time Estimate</label>
            <input type="text" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Delivery Fee ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>Minimum Order ($)</label>
            <input
              type="number"
              step="1"
              min="0"
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-field">
            <label>Address</label>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="form-field">
            <label>Contact Phone</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>

        <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <button type="submit" className="btn-admin-primary">
            <Save size={16} /> Save Settings
          </button>
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
            Hint: Delivery = CraveCart | Management = ChefDesk
          </span>
        </div>
      </form>
    </div>
  );
}
