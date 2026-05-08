from flask import Flask, request, jsonify
import joblib
import firebase_admin
from firebase_admin import credentials, db
import datetime
import pandas as pd

app = Flask(__name__)

# =========================
# LOAD MODEL
# =========================
model = joblib.load("ammonia_model.pkl")

print("✅ MODEL LOADED")

# SHOW TRAINED FEATURE NAMES
try:
    print("📌 MODEL FEATURES:", model.feature_names_in_)
except:
    print("⚠️ Model has no feature_names_in_")

# =========================
# FIREBASE INIT
# =========================
cred = credentials.Certificate("serviceAccountKey.json")

if not firebase_admin._apps:
    firebase_admin.initialize_app(cred, {
        "databaseURL": "https://quailiotapp-default-rtdb.asia-southeast1.firebasedatabase.app/"
    })

print("✅ FIREBASE CONNECTED")

# =========================
# HOME TEST
# =========================
@app.route("/")
def home():
    return "🚀 QuailSense ML Server Running"

# =========================
# PREDICT ROUTE
# =========================
@app.route("/predict", methods=["POST"])
def predict():

    try:

        # RECEIVE JSON
        data = request.get_json()

        print("\n📡 RECEIVED:", data)

        # =========================
        # GET SENSOR VALUES
        # =========================
        temperature = float(data["temperature"])
        humidity = float(data["humidity"])
        heat_index = float(data["heat_index"])

        # =========================
        # CREATE DATAFRAME
        # IMPORTANT:
        # COLUMN NAMES MUST MATCH
        # TRAINING DATASET
        # =========================
        features = pd.DataFrame([{
            "Temp": temperature,
            "Humidity": humidity,
            "Heat": heat_index
        }])

        print("📊 FEATURES:")
        print(features)

        # =========================
        # PREDICT AMMONIA
        # =========================
        prediction = model.predict(features)

        ml_ammonia = float(prediction[0])

        print("🤖 PREDICTED AMMONIA:", ml_ammonia)

        # =========================
        # SAVE TO FIREBASE
        # =========================
        sensor_data = {
            "temperature": temperature,
            "humidity": humidity,
            "heat_index": heat_index,
            "ml_ammonia": ml_ammonia,
            "timestamp": datetime.datetime.now().isoformat()
        }

        db.reference("/sensors").set(sensor_data)

        print("🔥 DATA SAVED TO FIREBASE")

        # =========================
        # RETURN RESPONSE
        # =========================
        return jsonify({
            "status": "success",
            "temperature": temperature,
            "humidity": humidity,
            "heat_index": heat_index,
            "predicted_ammonia": ml_ammonia
        })

    except Exception as e:

        print("❌ ERROR:", str(e))

        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

# =========================
# RUN SERVER
# =========================
if __name__ == "__main__":

    print("\n🚀 QUAILSENSE ML SERVER STARTED")
    print("⏳ WAITING FOR ESP32 OR POSTMAN...\n")

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )