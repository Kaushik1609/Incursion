import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';

const DEFAULT_FOOD_IMG = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

export default function AdminMenuPage() {
  const {
    restaurants,
    selectedAdminRestaurantId,
    menuItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuItemAvailability,
  } = useFoodVerse();

  const restaurant = restaurants.find((r) => r.id === selectedAdminRestaurantId) || restaurants[0];
  const restMenu = menuItems.filter((m) => m.restaurantId === restaurant.id);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    category: 'Mains',
    price: '',
    description: '',
    image: DEFAULT_FOOD_IMG,
    isVeg: true,
    available: true,
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      name: '',
      category: 'Mains',
      price: '',
      description: '',
      image: DEFAULT_FOOD_IMG,
      isVeg: true,
      available: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      description: item.description,
      image: item.image,
      isVeg: item.isVeg,
      available: item.available,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) return;

    if (editingId) {
      updateMenuItem(editingId, { ...form, price: Number(form.price) });
    } else {
      addMenuItem({
        ...form,
        restaurantId: restaurant.id,
        price: Number(form.price),
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Menu Management</h1>
          <p>Add, edit, or toggle availability for <strong>{restaurant.name}</strong> (updates customer storefront instantly)</p>
        </div>
        <button className="btn-admin-primary" onClick={openAddModal}>
          <Plus size={16} /> Add Menu Item
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Dish</th>
                <th>Category</th>
                <th>Type</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {restMenu.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="admin-dish-cell">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <div className="no-photo-placeholder admin-no-photo">N/A</div>
                      )}
                      <div>
                        <strong>{item.name}</strong>
                        <small>{item.description.slice(0, 55)}...</small>
                      </div>
                    </div>
                  </td>
                  <td><span className="admin-cat-badge">{item.category}</span></td>
                  <td>{item.isVeg ? 'Veg' : 'Non-Veg'}</td>
                  <td><strong>${item.price.toFixed(2)}</strong></td>
                  <td>
                    <label className="switch">
                      <input
                        type="checkbox"
                        checked={item.available}
                        onChange={() => toggleMenuItemAvailability(item.id)}
                      />
                      <span className="switch-slider" />
                    </label>
                    <span className={`avail-label ${item.available ? 'is-on' : 'is-off'}`}>
                      {item.available ? 'Available' : 'Sold Out'}
                    </span>
                  </td>
                  <td>
                    <div className="admin-action-btns">
                      <button
                        className="icon-btn-admin"
                        onClick={() => openEditModal(item)}
                        title="Edit item"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="icon-btn-admin is-danger"
                        onClick={() => deleteMenuItem(item.id)}
                        title="Delete item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="admin-modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h3>{editingId ? 'Edit Menu Item' : 'Add New Menu Item'}</h3>
              <button className="icon-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="admin-modal__form">
              <div className="form-field">
                <label>Dish Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-field">
                  <label>Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="Starters">Starters</option>
                    <option value="Mains">Mains</option>
                    <option value="Sides">Sides</option>
                    <option value="Drinks">Drinks</option>
                    <option value="Desserts">Desserts</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.5"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label>Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label>Image URL</label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
              </div>

              <div className="admin-modal__checks">
                <label>
                  <input
                    type="checkbox"
                    checked={form.isVeg}
                    onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
                  />
                  Vegetarian
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) => setForm({ ...form, available: e.target.checked })}
                  />
                  Available on Storefront
                </label>
              </div>

              <div className="admin-modal__actions">
                <button type="button" className="btn-admin-outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-admin-primary">
                  {editingId ? 'Save Changes' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
