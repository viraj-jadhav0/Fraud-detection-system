from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import pandas as pd

app = Flask(__name__)
CORS(app)  # ✅ Enable CORS

# Load model and columns
model = pickle.load(open("../model.pkl", "rb"))
columns = pickle.load(open("../columns.pkl", "rb"))

@app.route("/")
def home():
    return "API is running"

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        # Validate input
        if not data or "features" not in data:
            return jsonify({"error": "Missing 'features' key"}), 400

        features = data["features"]

        print("Received:", features)
        print("Length:", len(features))

        # Validate feature length
        if len(features) != len(columns):
            return jsonify({
                "error": f"Expected {len(columns)} features"
            }), 400

        # Convert to float
        features = [float(x) for x in features]

        # Convert into DataFrame with correct column names
        df_input = pd.DataFrame([features], columns=columns)

        print("Input DF:", df_input)

        # Prediction
        prediction = model.predict(df_input)

        print("Raw prediction:", prediction)

        # Safety check
        if prediction is None or len(prediction) == 0:
            return jsonify({"error": "Model returned empty prediction"}), 500

        return jsonify({
            "prediction": int(prediction[0])
        })

    except Exception as e:
        print("Error:", str(e))
        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)