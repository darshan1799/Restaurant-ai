import React, { useState } from 'react';
import './UserForm.css';

function UserForm({ onSubmit, loading }) {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    weight: '',
    height: '',
    healthMessage: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const userData = {
      ...formData,
      age: parseInt(formData.age),
      weight: parseFloat(formData.weight),
      height: parseFloat(formData.height)
    };
    
    onSubmit(userData);
  };

  return (
    <div className="user-form-container">
      <h2>Enter Your Health Profile</h2>
      <form onSubmit={handleSubmit} className="user-form">
        <div className="form-group">
          <label htmlFor="name">Name:</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Enter your name"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="age">Age:</label>
            <input
              type="number"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
              required
              min="1"
              max="120"
              placeholder="Years"
            />
          </div>

          <div className="form-group">
            <label htmlFor="weight">Weight (kg):</label>
            <input
              type="number"
              id="weight"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              required
              step="0.1"
              min="1"
              placeholder="Kilograms"
            />
          </div>

          <div className="form-group">
            <label htmlFor="height">Height (cm):</label>
            <input
              type="number"
              id="height"
              name="height"
              value={formData.height}
              onChange={handleChange}
              required
              step="0.1"
              min="1"
              placeholder="Centimeters"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="healthMessage">
            Health Conditions (optional):
          </label>
          <textarea
            id="healthMessage"
            name="healthMessage"
            value={formData.healthMessage}
            onChange={handleChange}
            placeholder="Tell us about any health conditions you have (e.g., diabetes, high blood pressure, heart problems, obesity)"
            rows="3"
          />
          <small className="help-text">
            Examples: "I have diabetes", "I struggle with high blood pressure", "I have heart problems"
          </small>
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Analyzing...' : 'Get Recommendations'}
        </button>
      </form>
    </div>
  );
}

export default UserForm;