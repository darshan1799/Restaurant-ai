import React, { useState, useEffect } from 'react';
import './MenuDisplay.css';

function MenuDisplay() {
  const [menu, setMenu] = useState([]);
  const [filteredMenu, setFilteredMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchMenu();
  }, []);

  useEffect(() => {
    filterMenu();
  }, [menu, selectedCategory, searchTerm]);

  const fetchMenu = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/menu');
      const data = await response.json();
      setMenu(data);
      setFilteredMenu(data);
    } catch (error) {
      console.error('Error fetching menu:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterMenu = () => {
    let filtered = menu;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredMenu(filtered);
  };

  const categories = ['All', ...new Set(menu.map(item => item.category))];

  if (loading) {
    return <div className="loading">Loading menu...</div>;
  }

  return (
    <div className="menu-display-container">
      <h2>Restaurant Menu</h2>
      
      <div className="menu-controls">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="category-filter">
          {categories.map(cat => (
            <button
              key={cat}
              className={selectedCategory === cat ? 'active' : ''}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="menu-grid">
        {filteredMenu.map((item, index) => (
          <div key={index} className="menu-item">
            <div className="menu-item-header">
              <h3>{item.name}</h3>
              <span className="category-badge">{item.category}</span>
            </div>
            
            <div className="nutrition-grid">
              <div className="nutrition-stat">
                <span className="stat-label">Calories</span>
                <span className="stat-value">{item.calories}</span>
              </div>
              <div className="nutrition-stat">
                <span className="stat-label">Protein</span>
                <span className="stat-value">{item.protein}g</span>
              </div>
              <div className="nutrition-stat">
                <span className="stat-label">Carbs</span>
                <span className="stat-value">{item.carbs}g</span>
              </div>
              <div className="nutrition-stat">
                <span className="stat-label">Fat</span>
                <span className="stat-value">{item.fat}g</span>
              </div>
              <div className="nutrition-stat">
                <span className="stat-label">Salt</span>
                <span className="stat-value">{item.salt}mg</span>
              </div>
              <div className="nutrition-stat">
                <span className="stat-label">Sugar</span>
                <span className="stat-value">{item.sugar}g</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MenuDisplay;