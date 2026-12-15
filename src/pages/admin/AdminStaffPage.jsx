import React, { useState } from 'react';
import { UserPlus, Trash2, Star, Phone } from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';

export default function AdminStaffPage() {
  const {
    restaurants,
    selectedAdminRestaurantId,
    staff,
    addStaffMember,
    updateStaffMember,
    deleteStaffMember,
  } = useFoodVerse();

  const restaurant = restaurants.find((r) => r.id === selectedAdminRestaurantId) || restaurants[0];
  const restStaff = staff.filter((s) => s.restaurantId === restaurant.id);

  const [name, setName] = useState('');
  const [role, setRole] = useState('Chef');
  const [shift, setShift] = useState('Morning (8AM - 4PM)');
  const [phone, setPhone] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addStaffMember({
      restaurantId: restaurant.id,
      name: name.trim(),
      role,
      shift,
      phone: phone.trim() || '555-0199',
      status: 'On Duty',
      rating: 4.8,
    });
    setName('');
    setPhone('');
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Staff Management</h1>
          <p>Manage chefs, riders, and shift schedules for <strong>{restaurant.name}</strong></p>
        </div>
      </div>

      <form className="admin-card admin-inline-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Staff full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="Head Chef">Head Chef</option>
          <option value="Chef">Chef</option>
          <option value="Delivery Rider">Delivery Rider</option>
          <option value="Shift Manager">Shift Manager</option>
          <option value="Cashier">Cashier</option>
        </select>
        <select value={shift} onChange={(e) => setShift(e.target.value)}>
          <option value="Morning (8AM - 4PM)">Morning (8AM - 4PM)</option>
          <option value="Evening (2PM - 10PM)">Evening (2PM - 10PM)</option>
          <option value="Full Day (10AM - 7PM)">Full Day (10AM - 7PM)</option>
        </select>
        <input
          type="tel"
          placeholder="Phone (555-0123)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <button type="submit" className="btn-admin-primary">
          <UserPlus size={16} /> Add Staff
        </button>
      </form>

      <div className="admin-staff-grid">
        {restStaff.map((member) => (
          <div key={member.id} className="admin-staff-card">
            <div className="admin-staff-card__top">
              <div className="staff-avatar">{member.name.charAt(0)}</div>
              <div>
                <h4>{member.name}</h4>
                <span className="staff-role">{member.role}</span>
              </div>
              <button
                className="icon-btn-admin is-danger"
                onClick={() => deleteStaffMember(member.id)}
                title="Remove staff"
              >
                <Trash2 size={15} />
              </button>
            </div>

            <div className="admin-staff-card__meta">
              <span>Shift: {member.shift}</span>
              <span><Phone size={13} /> {member.phone}</span>
              <span><Star size={13} fill="currentColor" /> {member.rating}</span>
            </div>

            <div className="admin-staff-card__footer">
              <label>Status:</label>
              <select
                value={member.status}
                onChange={(e) => updateStaffMember(member.id, { status: e.target.value })}
                className={`staff-status-select status-${member.status.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <option value="On Duty">On Duty</option>
                <option value="On Break">On Break</option>
                <option value="Off Duty">Off Duty</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
