from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd
import numpy as np
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score


app = Flask(__name__)
CORS(app)

class RestaurantHealthAPI:
    def __init__(self):
        self.menu = self.load_menu()
        self.knn, self.disease_encoder, self.cat_encoder = self.train_knn()
    
    def load_menu(self):
        return pd.read_csv("menu.csv")

    def train_knn(self):
        train = pd.read_csv("training_data.csv")

        diseases = ['None', 'Diabetes', 'Hypertension', 'Heart Disease', 'Obesity']
        disease_encoder = LabelEncoder()
        disease_encoder.fit(diseases)

        categories = self.menu['category'].unique()
        cat_encoder = LabelEncoder()
        cat_encoder.fit(categories)

        def encode_disease(x):
            if pd.isna(x) or str(x).strip() == '':
                x = 'None'
            return disease_encoder.transform([str(x).strip()])[0]

        train['disease_num'] = train['disease'].apply(encode_disease)

        X = train[['age', 'bmi', 'disease_num']].values.astype(float)
        y = cat_encoder.transform(train['category'])

    # 🔥 Train-Test Split (80% train, 20% test)
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        knn = KNeighborsClassifier(n_neighbors=3)
        knn.fit(X_train, y_train)

    # 🔥 Accuracy Calculation
        predictions = knn.predict(X_test)
        accuracy = accuracy_score(y_test, predictions)
        print("KNN Model Accuracy:", accuracy)

    # Save accuracy in the object
        self.accuracy = accuracy
        return knn, disease_encoder, cat_encoder

    
    def auto_learn(self, age, bmi, disease, predicted_category):
        df = pd.read_csv("training_data.csv")
    
        # Check if already exists
        exists = df[
            (df['age'] == age) &
            (df['bmi'] == bmi) &
            (df['disease'] == disease) &
            (df['category'] == predicted_category)
        ]
    
        if exists.empty:
            # Add new row
            df.loc[len(df)] = {
                "age": age,
                "bmi": bmi,
                "disease": disease,
                "category": predicted_category
            }
            df.to_csv("training_data.csv", index=False)
    
            # Retrain KNN
            self.knn, self.disease_encoder, self.cat_encoder = self.train_knn()
    
            return True  # means auto-learning happened
    
        return False  # no learning needed 
        
    def detect_disease(self, message):
        msg = message.lower()
        mapping = {
            "diabetes": "Diabetes", "sugar": "Diabetes",
            "bp": "Hypertension", "blood pressure": "Hypertension", "hypertension": "Hypertension",
            "heart": "Heart Disease", "cardiac": "Heart Disease",
            "obesity": "Obesity", "fat": "Obesity", "overweight": "Obesity"
        }
        for key, value in mapping.items():
            if key in msg:
                return value
        return "None"

    def calc_bmi(self, weight, height):
        height_m = height / 100
        return round(weight / (height_m ** 2), 2)

    def bmi_type(self, bmi):
        if bmi < 18.5:
            return "Underweight"
        elif bmi < 25:
            return "Normal"
        elif bmi < 30:
            return "Overweight"
        else:
            return "Obese"

    def filter_menu(self, disease, bmi_type):
        avoid = []
        suggest = []
        if disease == "Diabetes":
            avoid = self.menu[self.menu["sugar"] > 20]["name"].tolist()
            suggest = ['Salad', 'Soup', 'Main Course','Snacks','Drinks']
        elif disease == "Hypertension":
            avoid = self.menu[self.menu["salt"] > 800]["name"].tolist()
            suggest = ['Salad', 'Soup', 'Starter','Snacks','Drinks']
        elif disease == "Heart Disease":
            avoid = self.menu[self.menu["fat"] > 25]["name"].tolist()
            suggest = ['Salad', 'Soup', 'Starter','Snacks','Drinks']
        elif disease == "Obesity" or bmi_type == "Obese":
            avoid = self.menu[self.menu["calories"] > 400]["name"].tolist()
            suggest = ['Salad', 'Soup', 'Starter','Snacks','Drinks']
        else:
            suggest = ['Starter', 'Main Course', 'Salad', 'Soup', 'Dessert','Snacks','Drinks']
        return avoid, suggest

    def predict_category(self, age, bmi, disease):
        disease_num = self.disease_encoder.transform([disease])[0]
        user_info = np.array([[age, bmi, disease_num]])
        pred_num = self.knn.predict(user_info)[0]
        return self.cat_encoder.inverse_transform([pred_num])[0]

    def get_recommendations(self, user_data):
        bmi = self.calc_bmi(user_data["weight"], user_data["height"])
        bmi_kind = self.bmi_type(bmi)
        disease = user_data.get("disease", "None")
        
        avoid, suggest = self.filter_menu(disease, bmi_kind)
        ai_cat = self.predict_category(user_data["age"], bmi, disease)

        # AUTO LEARNING STEP
        self.auto_learn(
            age=user_data["age"],
            bmi=bmi,
            disease=disease,
            predicted_category=ai_cat
        )

        if ai_cat not in suggest:
            suggest.append(ai_cat)
        
        best_menu = self.menu[
            (self.menu["category"].isin(suggest)) & 
            (~self.menu["name"].isin(avoid))
        ]
        
        return {
            "user": user_data,
            "bmi": bmi,
            "bmi_type": bmi_kind,
            "ai_category": ai_cat,
            "suggestions": best_menu.to_dict(orient='records'),
            "avoid": avoid,
            "suggested_categories": suggest
        }

health_api = RestaurantHealthAPI()

@app.route('/api/menu', methods=['GET'])
def get_menu():
    menu_data = health_api.menu.to_dict(orient='records')
    return jsonify(menu_data)

@app.route('/api/detect-disease', methods=['POST'])
def detect_disease():
    data = request.json
    message = data.get('message', '')
    disease = health_api.detect_disease(message)
    return jsonify({
        'disease': disease,
        'message': f"Detected health condition: {disease}" if disease != "None" else "No specific health condition detected"
    })

@app.route('/api/recommendations', methods=['POST'])
def get_recommendations():
    user_data = request.json
    
    if 'healthMessage' in user_data:
        user_data['disease'] = health_api.detect_disease(user_data['healthMessage'])
    
    recommendations = health_api.get_recommendations(user_data)
    return jsonify(recommendations)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "message": "Restaurant Health API is running"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)