import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Plus, Trash2, Save, Heart } from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';
import { CATEGORIES } from '../../data/mockData';

export default function ProfilePage() {
  const { customerProfile, updateCustomerProfile, orders, inventory, staff } = useFoodVerse();

  const [name, setName] = useState(customerProfile.name);
  const [email, setEmail] = useState(customerProfile.email);
  const [phone, setPhone] = useState(customerProfile.phone);
  const [address, setAddress] = useState(customerProfile.address);
  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrText, setNewAddrText] = useState('');

  const totalSpent = orders
    .filter((o) => o.status !== 'Rejected')
    .reduce((sum, o) => sum + o.total, 0);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateCustomerProfile({ name, email, phone, address });
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if (!newAddrLabel.trim() || !newAddrText.trim()) return;
    const updated = [
      ...(customerProfile.savedAddresses || []),
      { id: `addr-${Date.now()}`, label: newAddrLabel.trim(), address: newAddrText.trim() },
    ];
    updateCustomerProfile({ savedAddresses: updated });
    setNewAddrLabel('');
    setNewAddrText('');
  };

  const handleRemoveAddress = (id) => {
    const updated = (customerProfile.savedAddresses || []).filter((a) => a.id !== id);
    updateCustomerProfile({ savedAddresses: updated });
  };

  const toggleFavoriteCuisine = (cuisine) => {
    const current = customerProfile.favoriteCuisines || [];
    const updated = current.includes(cuisine)
      ? current.filter((c) => c !== cuisine)
      : [...current, cuisine];
    updateCustomerProfile({ favoriteCuisines: updated });
  };

  return (
    <div className="container page-container">
      <h1 className="page-title-lg">Customer Profile</h1>

      <div className="profile-grid">
        <div className="profile-sidebar">
          <div className="profile-summary-card">
            <div className="profile-avatar">
              {customerProfile.name.charAt(0).toUpperCase()}
            </div>
            <h3>{customerProfile.name}</h3>
            <p>{customerProfile.email}</p>

            <div className="profile-stats-row">
              <div>
                <strong>{orders.length}</strong>
                <span>Orders</span>
              </div>
              <div>
                <strong>${totalSpent.toFixed(0)}</strong>
                <span>Total Spent</span>
              </div>
            </div>
          </div>

          <div className="profile-card">
            <h4>
              <Heart size={16} /> Favorite Cuisines
            </h4>
            <div className="cuisine-toggle-grid">
              {CATEGORIES.filter((c) => c !== 'All').map((cat) => {
                const active = (customerProfile.favoriteCuisines || []).includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`category-pill ${active ? 'is-active' : ''}`}
                    onClick={() => toggleFavoriteCuisine(cat)}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* INTERCHANGED: Admin Low Stock & Staff On-Duty inside Customer Profile */}
          <div className="profile-card">
            <h4>Kitchen Alerts & Staff (From Admin!)</h4>
            <p style={{ fontSize: '0.85rem', marginBottom: 8 }}>
              Low Stock Items: <strong>{inventory.filter((i) => i.stock <= i.minThreshold).length}</strong>
            </p>
            <div className="order-items-chips">
              {staff.slice(0, 4).map((s) => (
                <span key={s.id} className="order-item-chip">
                  {s.name} ({s.role})
                </span>
              ))}
            </div>
            <p style={{ fontSize: '0.8rem', color: '#4b5563', marginTop: 12, fontWeight: 600 }}>
              Hint: Customer side = CraveCart | Admin side = ChefDesk
            </p>
          </div>
        </div>

        <div className="profile-main">
          <form className="profile-card" onSubmit={handleSaveProfile}>
            <h3>Personal Information</h3>
            <div className="form-grid-2">
              <div className="form-field">
                <label><User size={14} /> Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="form-field">
                <label><Mail size={14} /> Email Address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-field">
                <label><Phone size={14} /> Phone Number</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>
              <div className="form-field">
                <label><MapPin size={14} /> Default Delivery Address</label>
                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} required />
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              <Save size={16} /> Save Profile
            </button>
          </form>

          <div className="profile-card">
            <h3>Saved Addresses</h3>
            <div className="saved-addresses-list">
              {(customerProfile.savedAddresses || []).map((addr) => (
                <div key={addr.id} className="saved-address-item">
                  <div>
                    <strong>{addr.label}</strong>
                    <p>{addr.address}</p>
                  </div>
                  <button
                    type="button"
                    className="icon-btn-xs"
                    onClick={() => handleRemoveAddress(addr.id)}
                    aria-label="Delete address"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <form className="add-address-form" onSubmit={handleAddAddress}>
              <input
                type="text"
                placeholder="Label (e.g. Gym)"
                value={newAddrLabel}
                onChange={(e) => setNewAddrLabel(e.target.value)}
              />
              <input
                type="text"
                placeholder="Full street address..."
                value={newAddrText}
                onChange={(e) => setNewAddrText(e.target.value)}
              />
              <button type="submit" className="btn btn-outline btn-sm">
                <Plus size={15} /> Add
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
