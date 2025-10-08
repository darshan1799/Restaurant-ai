import React, { useState } from 'react';
import './Recommendations.css';
import FoodCharts from './FoodCharts';

function Recommendations({ data }) {
  const [showCharts, setShowCharts] = useState(false);
  const { user, bmi, bmi_type, ai_category, suggestions, avoid, suggested_categories } = data;

  const getBMIClass = (type) => {
    const classes = {
      'Underweight': 'bmi-underweight',
      'Normal': 'bmi-normal',
      'Overweight': 'bmi-overweight',
      'Obese': 'bmi-obese'
    };
    return classes[type] || '';
  };

  return (
    <div className="recommendations-container">
      <div className="user-summary">
        <h2>Personalized Recommendations for {user.name}</h2>
        <div className="health-metrics">
          <div className="metric-card">
            <span className="label">Age</span>
            <span className="value">{user.age} years</span>
          </div>
          <div className="metric-card">
            <span className="label">BMI</span>
            <span className={`value ${getBMIClass(bmi_type)}`}>
              {bmi} ({bmi_type})
            </span>
          </div>
          <div className="metric-card">
            <span className="label">Health Condition</span>
            <span className="value">{user.disease || 'None'}</span>
          </div>
          <div className="metric-card">
            <span className="label">AI Recommendation</span>
            <span className="value">{ai_category}</span>
          </div>
        </div>
      </div>

      <div className="categories-section">
        <h3>Recommended Food Categories</h3>
        <div className="category-tags">
          {suggested_categories.map((cat, index) => (
            <span key={index} className="category-tag">
              {cat}
            </span>
          ))}
        </div>
      </div>

      <div className="recommendations-section">
        <h3>Recommended Menu Items</h3>
        <div className="food-grid">
          {suggestions.slice(0, 10).map((item, index) => (
            <div key={index} className="food-card">
              <div className="food-header">
                <h4>{item.name}</h4>
                <span className="food-category">{item.category}</span>
              </div>
              <div className="nutrition-info">
                <div className="nutrition-item">
                  <span className="nutrition-label">Calories:</span>
                  <span className="nutrition-value">{item.calories}</span>
                </div>
                <div className="nutrition-item">
                  <span className="nutrition-label">Protein:</span>
                  <span className="nutrition-value">{item.protein}g</span>
                </div>
                <div className="nutrition-item">
                  <span className="nutrition-label">Carbs:</span>
                  <span className="nutrition-value">{item.carbs}g</span>
                </div>
                <div className="nutrition-item">
                  <span className="nutrition-label">Fat:</span>
                  <span className="nutrition-value">{item.fat}g</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {avoid && avoid.length > 0 && (
        <div className="avoid-section">
          <h3>Foods to Avoid</h3>
          <div className="avoid-list">
            {avoid.map((item, index) => (
              <span key={index} className="avoid-item">
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="chart-toggle">
        <button 
          className="toggle-btn"
          onClick={() => setShowCharts(!showCharts)}
        >
          {showCharts ? 'Hide Charts' : 'Show Nutritional Charts'}
        </button>
      </div>

      {showCharts && <FoodCharts recommendations={data} />}
    </div>
  );
}

export default Recommendations;