import pandas as pd
import numpy as np
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import LabelEncoder
import matplotlib.pyplot as plt

# ---- Simple Restaurant Health System With Chatbot ----

class SimpleRestaurantHealth:

    def __init__(self):
        self.menu = self.load_menu()
        self.knn, self.disease_encoder, self.cat_encoder = self.train_knn()
    
    def load_menu(self):
        # Basic menu data as DataFrame
        return pd.read_csv("menu.csv")

    def train_knn(self):
        train = [
            [25, 22.0, 0, 'Main Course'],
            [35, 28.0, 1, 'Salad'],
            [45, 30.0, 2, 'Soup'],
            [55, 26.0, 3, 'Starter'],
            [30, 24.0, 0, 'Main Course'],
            [40, 32.0, 4, 'Salad'],
            [28, 21.0, 0, 'Dessert'],
            [50, 27.0, 2, 'Soup'],
            [33, 25.5, 1, 'Salad'],
            [42, 29.0, 3, 'Starter'],
        ]
        diseases = ['None', 'Diabetes', 'Hypertension', 'Heart Disease', 'Obesity']
        disease_encoder = LabelEncoder()
        disease_encoder.fit(diseases)

        categories = self.menu['category'].unique()
        cat_encoder = LabelEncoder()
        cat_encoder.fit(categories)

        X = np.array([row[:3] for row in train], dtype=float)
        y = cat_encoder.transform([row[3] for row in train])
        knn = KNeighborsClassifier(n_neighbors=3)
        knn.fit(X, y)
        return knn, disease_encoder, cat_encoder

    def chatbot_get_disease(self):
        print("Chatbot: Please tell your health problem (e.g. diabetes, bp, heart, obesity, etc.): ")
        msg = input("You: ").lower()
        mapping = {
            "diabetes": "Diabetes", "sugar": "Diabetes",
            "bp": "Hypertension", "blood pressure": "Hypertension", "hypertension": "Hypertension",
            "heart": "Heart Disease", "cardiac": "Heart Disease",
            "obesity": "Obesity", "fat": "Obesity", "overweight": "Obesity"
        }
        for key, value in mapping.items():
            if key in msg:
                print(f"Chatbot: Okay, I see you have {value}.")
                return value
        print("Chatbot: No matching disease found, assuming no special problem.")
        return "None"

    def get_user_info(self):
        print("Please enter your details below.")
        name = input("Name: ")
        age = int(input("Age: "))
        weight = float(input("Weight (kg): "))
        height = float(input("Height (cm): "))
        disease = self.chatbot_get_disease()
        return {"name": name, "age": age, "weight": weight, "height": height, "disease": disease}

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
            suggest = ['Salad', 'Soup', 'Main Course']
        elif disease == "Hypertension":
            avoid = self.menu[self.menu["salt"] > 800]["name"].tolist()
            suggest = ['Salad', 'Soup', 'Starter']
        elif disease == "Heart Disease":
            avoid = self.menu[self.menu["fat"] > 25]["name"].tolist()
            suggest = ['Salad', 'Soup', 'Starter']
        elif disease == "Obesity" or bmi_type == "Obese":
            avoid = self.menu[self.menu["calories"] > 400]["name"].tolist()
            suggest = ['Salad', 'Soup', 'Starter']
        else:
            suggest = ['Starter', 'Main Course', 'Salad', 'Soup', 'Dessert']
        return avoid, suggest

    def predict_category(self, age, bmi, disease):
    # Normalize disease name
      disease = disease.strip().title()
      if disease not in self.disease_encoder.classes_:
                 print(f"Warning: Unknown disease '{disease}', defaulting to 'None'")
                 disease = "None"

      disease_num = self.disease_encoder.transform([disease])[0]
      user_info = np.array([[age, bmi, disease_num]])
      pred_num = self.knn.predict(user_info)[0]
      return self.cat_encoder.inverse_transform([pred_num])[0]

        

    def recommend(self, user):
        bmi = self.calc_bmi(user["weight"], user["height"])
        bmi_kind = self.bmi_type(bmi)
        avoid, suggest = self.filter_menu(user["disease"], bmi_kind)
        ai_cat = self.predict_category(user["age"], bmi, user["disease"])
        if ai_cat not in suggest:
            suggest.append(ai_cat)
        best_menu = self.menu[(self.menu["category"].isin(suggest)) & (~self.menu["name"].isin(avoid))]
        return {
            "user": user,
            "bmi": bmi,
            "bmi_type": bmi_kind,
            "ai_category": ai_cat,
            "suggestions": best_menu,
            "avoid": avoid
        }

    def show_results(self, recs):
        user = recs["user"]
        print("\nPersonalized results for", user["name"])
        print(f"Age: {user['age']} | BMI: {recs['bmi']} ({recs['bmi_type']}) | Disease: {user['disease']} | AI Guess Food Type: {recs['ai_category']}")
        print("\nRecommended Foods:")
        print(recs["suggestions"][["name","category","calories"]].head(10))
        if recs["avoid"]:
            print("\nItems to Avoid:")
            print(self.menu[self.menu["name"].isin(recs["avoid"])] [["name","category","calories"]].head(5))

    def show_charts(self, recs):
        df = recs["suggestions"].head(8)
        if not df.empty:
            plt.figure(figsize=(10,5))
            plt.bar(df["name"], df["calories"])
            plt.title("Calories in Top Food Recommendations")
            plt.xticks(rotation=45)
            plt.tight_layout()
            plt.show()

# --- Main Program ---
if __name__ == "__main__":
    app = SimpleRestaurantHealth()
    user = app.get_user_info()
    results = app.recommend(user)
    app.show_results(results)
    app.show_charts(results)
    print("\nThank you for using the Restaurant Health Assistant!")
