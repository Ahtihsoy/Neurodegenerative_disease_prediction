from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score
import numpy as np

app = Flask(__name__)  # Fixed issue here
CORS(app)

# Load the dataset
data = pd.read_csv("neurodegenerative_dataset.csv")

# Preprocessing
X = data.drop(columns=["Disease"])
y = data["Disease"]

# Encode categorical variables
X = pd.get_dummies(X, drop_first=True)

# Scale numerical features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Split data into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, random_state=42)

# Train the Random Forest Classifier with optimized parameters
model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
model.fit(X_train, y_train)

# Evaluate the model
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"Model Accuracy: {accuracy * 100:.2f}%")

@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        # Extract user input from the request
        user_data = request.json

        # Create a DataFrame for the input
        input_data = pd.DataFrame([user_data])

        # Convert categorical data to match the model's encoding
        input_data = pd.get_dummies(input_data, drop_first=True)
        input_data = input_data.reindex(columns=X.columns, fill_value=0)

        # Scale numerical input
        input_scaled = scaler.transform(input_data)

        # Make predictions
        prediction_proba = model.predict_proba(input_scaled)[0]
        disease_classes = model.classes_
        result = dict(zip(disease_classes, np.round(prediction_proba * 100, 2)))

        return jsonify(result)
    except Exception as e:
        return jsonify({"error": "An error occurred while analyzing the data.", "details": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)
