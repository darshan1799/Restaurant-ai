# Restaurant Health Assistant

A full-stack application that connects an AI model with a React frontend to provide personalized meal recommendations based on user health profiles.

## Project Structure

```
├── app.py                 # Flask API backend
├── resturant_ai.py       # Original AI model
├── menu.csv              # Restaurant menu data
├── requirements.txt      # Python dependencies
└── frontend/             # React application
    ├── src/
    │   ├── App.js
    │   ├── components/
    │   │   ├── UserForm.js
    │   │   ├── Recommendations.js
    │   │   └── MenuDisplay.js
    └── package.json
```

## Setup Instructions

### Backend Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Run the Flask API:
```bash
python app.py
```

The API will start on http://localhost:5000

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install Node dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will start on http://localhost:3000

## API Endpoints

- `GET /api/health` - Health check endpoint
- `GET /api/menu` - Get all menu items
- `POST /api/detect-disease` - Detect disease from text message
- `POST /api/recommendations` - Get personalized meal recommendations

## Features

- Health profile input form
- BMI calculation
- Disease detection from natural language
- AI-powered food category prediction using KNN
- Personalized meal recommendations
- Foods to avoid based on health conditions
- Full menu display with search and filtering
- Responsive design

## How It Works

1. User enters their health profile (name, age, weight, height)
2. Optionally describes health conditions in natural language
3. Backend calculates BMI and detects health conditions
4. KNN model predicts suitable food categories
5. System filters menu based on health requirements
6. Frontend displays personalized recommendations