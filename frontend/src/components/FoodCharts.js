import React from 'react';
import {
  BarChart, Bar, PieChart, Pie, RadarChart, Radar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import './FoodCharts.css';

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#fecdd3', '#a8e6cf', '#ffd3b6', '#ffaaa5', '#ff8b94'];

function FoodCharts({ recommendations }) {
  const { suggestions, suggested_categories } = recommendations;
  
  // Prepare data for calories comparison chart
  const caloriesData = suggestions.slice(0, 8).map(item => ({
    name: item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name,
    calories: item.calories,
    category: item.category
  }));

  // Prepare data for nutrition breakdown (average per category)
  const categoryNutrition = {};
  suggestions.forEach(item => {
    if (!categoryNutrition[item.category]) {
      categoryNutrition[item.category] = {
        category: item.category,
        count: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        totalCalories: 0
      };
    }
    const cat = categoryNutrition[item.category];
    cat.count++;
    cat.totalProtein += item.protein;
    cat.totalCarbs += item.carbs;
    cat.totalFat += item.fat;
    cat.totalCalories += item.calories;
  });

  const nutritionByCategory = Object.values(categoryNutrition).map(cat => ({
    category: cat.category,
    protein: Math.round(cat.totalProtein / cat.count),
    carbs: Math.round(cat.totalCarbs / cat.count),
    fat: Math.round(cat.totalFat / cat.count),
    calories: Math.round(cat.totalCalories / cat.count)
  }));

  // Prepare data for food distribution pie chart
  const categoryCount = {};
  suggestions.forEach(item => {
    categoryCount[item.category] = (categoryCount[item.category] || 0) + 1;
  });
  
  const pieData = Object.entries(categoryCount).map(([category, count]) => ({
    name: category,
    value: count,
    percentage: Math.round((count / suggestions.length) * 100)
  }));

  // Prepare radar chart data for top 5 items nutritional comparison
  const radarData = suggestions.slice(0, 5).map(item => ({
    name: item.name.length > 12 ? item.name.substring(0, 12) + '...' : item.name,
    protein: item.protein,
    carbs: item.carbs,
    fat: item.fat,
    calories: item.calories / 10, // Scale down calories for better visualization
    sugar: item.sugar,
    salt: item.salt / 20 // Scale down salt for better visualization
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="label">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="food-charts-container">
      <h3>Nutritional Analysis</h3>
      
      <div className="charts-grid">
        <div className="chart-wrapper">
          <h4>Calories Comparison</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={caloriesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="calories" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-wrapper">
          <h4>Category Distribution</h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name} (${percentage}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-wrapper full-width">
          <h4>Average Nutrition by Category</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={nutritionByCategory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="protein" fill="#667eea" />
              <Bar dataKey="carbs" fill="#764ba2" />
              <Bar dataKey="fat" fill="#f093fb" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* <div className="chart-wrapper full-width">
          <h4>Top 5 Items - Nutritional Profile</h4>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="name" />
              <PolarRadiusAxis />
              {Object.keys(radarData[0])
                .filter(key => key !== 'name')
                .map((key, index) => (
                  <Radar
                    key={key}
                    name={key.charAt(0).toUpperCase() + key.slice(1)}
                    dataKey={key}
                    stroke={COLORS[index % COLORS.length]}
                    fill={COLORS[index % COLORS.length]}
                    fillOpacity={0.3}
                  />
                ))}
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div> */}
      </div>

      {/* <div className="nutrition-insights">
        <h4>Nutritional Insights</h4>
        <div className="insights-grid">
          <div className="insight-card">
            <span className="insight-label">Avg Calories</span>
            <span className="insight-value">
              {Math.round(suggestions.reduce((sum, item) => sum + item.calories, 0) / suggestions.length)}
            </span>
          </div>
          <div className="insight-card">
            <span className="insight-label">Avg Protein</span>
            <span className="insight-value">
              {Math.round(suggestions.reduce((sum, item) => sum + item.protein, 0) / suggestions.length)}g
            </span>
          </div>
          <div className="insight-card">
            <span className="insight-label">Low Cal Options</span>
            <span className="insight-value">
              {suggestions.filter(item => item.calories < 300).length}
            </span>
          </div>
          <div className="insight-card">
            <span className="insight-label">High Protein</span>
            <span className="insight-value">
              {suggestions.filter(item => item.protein > 20).length}
            </span>
          </div>
        </div>
      </div> */}
    </div>
  );
}

export default FoodCharts;