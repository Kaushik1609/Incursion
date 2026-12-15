import React, { useState } from 'react';
import { Plus, Minus, AlertTriangle, Trash2, PackagePlus } from 'lucide-react';
import { useFoodVerse } from '../../context/FoodVerseContext';

export default function AdminInventoryPage() {
  const {
    restaurants,
    selectedAdminRestaurantId,
    inventory,
    addInventoryItem,
    updateInventoryStock,
    deleteInventoryItem,
  } = useFoodVerse();

  const restaurant = restaurants.find((r) => r.id === selectedAdminRestaurantId) || restaurants[0];
  const restInventory = inventory.filter((i) => i.restaurantId === restaurant.id);
  const lowStockItems = restInventory.filter((i) => i.stock <= i.minThreshold);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Produce');
  const [newStock, setNewStock] = useState('20');
  const [newUnit, setNewUnit] = useState('kg');
  const [newThreshold, setNewThreshold] = useState('10');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addInventoryItem({
      restaurantId: restaurant.id,
      name: newName.trim(),
      category: newCategory,
      stock: Number(newStock),
      unit: newUnit,
      minThreshold: Number(newThreshold),
    });
    setNewName('');
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1>Inventory Management</h1>
          <p>Monitor ingredient stock levels and restock alerts for <strong>{restaurant.name}</strong></p>
        </div>
      </div>

      {lowStockItems.length > 0 && (
        <div className="admin-alert-banner">
          <AlertTriangle size={20} />
          <div>
            <strong>{lowStockItems.length} item(s) running low or out of stock:</strong>{' '}
            {lowStockItems.map((i) => `${i.name} (${i.stock} ${i.unit})`).join(', ')}
          </div>
        </div>
      )}

      {/* Quick Add Ingredient Form */}
      <form className="admin-card admin-inline-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Ingredient name (e.g. Olive Oil)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          required
        />
        <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
          <option value="Produce">Produce</option>
          <option value="Dairy">Dairy</option>
          <option value="Meat">Meat</option>
          <option value="Seafood">Seafood</option>
          <option value="Dry Goods">Dry Goods</option>
          <option value="Bakery">Bakery</option>
        </select>
        <input
          type="number"
          min="0"
          placeholder="Qty"
          value={newStock}
          onChange={(e) => setNewStock(e.target.value)}
          style={{ width: 90 }}
        />
        <input
          type="text"
          placeholder="Unit (kg/pcs)"
          value={newUnit}
          onChange={(e) => setNewUnit(e.target.value)}
          style={{ width: 100 }}
        />
        <input
          type="number"
          min="1"
          placeholder="Min Alert"
          value={newThreshold}
          onChange={(e) => setNewThreshold(e.target.value)}
          style={{ width: 100 }}
        />
        <button type="submit" className="btn-admin-primary">
          <PackagePlus size={16} /> Add Stock Item
        </button>
      </form>

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ingredient</th>
                <th>Category</th>
                <th>Current Stock</th>
                <th>Min Threshold</th>
                <th>Status</th>
                <th>Quick Adjust</th>
                <th>Remove</th>
              </tr>
            </thead>
            <tbody>
              {restInventory.map((item) => {
                const isOut = item.stock === 0;
                const isLow = item.stock > 0 && item.stock <= item.minThreshold;
                return (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong></td>
                    <td><span className="admin-cat-badge">{item.category}</span></td>
                    <td><strong>{item.stock} {item.unit}</strong></td>
                    <td>{item.minThreshold} {item.unit}</td>
                    <td>
                      <span className={`stock-badge ${isOut ? 'is-out' : isLow ? 'is-low' : 'is-ok'}`}>
                        {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-action-btns">
                        <button
                          className="icon-btn-admin"
                          onClick={() => updateInventoryStock(item.id, item.stock - 1)}
                          title="Decrease by 1"
                        >
                          <Minus size={14} />
                        </button>
                        <button
                          className="icon-btn-admin"
                          onClick={() => updateInventoryStock(item.id, item.stock + 1)}
                          title="Increase by 1"
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          className="btn-xs-advance"
                          onClick={() => updateInventoryStock(item.id, item.stock + 10)}
                        >
                          +10 Restock
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        className="icon-btn-admin is-danger"
                        onClick={() => deleteInventoryItem(item.id)}
                        title="Delete item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
