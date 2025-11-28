import React, { useState } from 'react';
import './App.css';
import UserForm from './components/UserForm';
import Recommendations from './components/Recommendations';
import MenuDisplay from './components/MenuDisplay';

function App() {
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('form');

  const handleSubmit = async (userData) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/recommendations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      
      const data = await response.json();
      setRecommendations(data);
      setActiveTab('recommendations');
    } catch (error) {
      console.error('Error getting recommendations:', error);
      alert('Error connecting to the server. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Restaurant Health Assistant</h1>
        <p>Get personalized meal recommendations based on your health profile</p>
      </header>
      
      <div className="tab-navigation">
        <button 
          className={activeTab === 'form' ? 'active' : ''} 
          onClick={() => setActiveTab('form')}
        >
          Health Profile
        </button>
        <button 
          className={activeTab === 'menu' ? 'active' : ''} 
          onClick={() => setActiveTab('menu')}
        >
          Full Menu
        </button>
        {recommendations && (
          <button 
            className={activeTab === 'recommendations' ? 'active' : ''} 
            onClick={() => setActiveTab('recommendations')}
          >
            Your Recommendations
          </button>
        )}
      </div>

      <div className="content">
        {loading && <div className="loading">Analyzing your health profile...</div>}
        
        {activeTab === 'form' && (
          <UserForm onSubmit={handleSubmit} loading={loading} />
        )}
        
        {activeTab === 'menu' && (
          <MenuDisplay />
        )}
        
        {activeTab === 'recommendations' && recommendations && (
          <Recommendations data={recommendations} />
        )}
      </div>
    </div>
  );
}

export default App;