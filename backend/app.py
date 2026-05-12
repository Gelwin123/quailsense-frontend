from flask import Flask, request, jsonify
import joblib
import pandas as pd
import firebase_admin
from firebase_admin import credentials, db
import datetime
import os
import os, json
from firebase_admin import credentials

# =====================================================
# CREATE FLASK APP
# =====================================================
# ================= FIREBASE INIT =================
firebase_json = os.environ.get("FIREBASE_CREDENTIALS")
cred = credentials.Certificate(json.loads(firebase_json))

firebase_admin.initialize_app(cred, {
    "databaseURL": "https://quailiotapp-default-rtdb.asia-southeast1.firebasedatabase.app"
})

app = Flask(__name__)

# =====================================================
# LOAD TRAINED MODEL
# =====================================================

MODEL_PATH = "ammonia_prediction_model.pkl"

model = joblib.load(MODEL_PATH)

print("===================================")
print("MODEL LOADED SUCCESSFULLY")
print("===================================")

# =====================================================
# HOME ROUTE
# =====================================================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Ammonia Prediction API Running"
    })

# =====================================================
# PREDICT ROUTE (REAL-TIME + DEBUG FIXED)
# =====================================================

@app.route("/predict", methods=["POST"])
def predict():

    try:
        # ================= GET JSON DATA =================
        data = request.get_json(force=True)

        # 🔥 DEBUG: SHOW RAW RECEIVED DATA
        print("\n==============================")
        print("📡 RAW DATA FROM ESP32")
        print("==============================")
        print(data)
        print("==============================\n")

        # ================= VALIDATION =================
        required_fields = [
            "temperature_c",
            "humidity_percent",
            "heat_index_c",
            "hour",
            "day",
            "month"
        ]

        for field in required_fields:
            if field not in data:
                print(f"❌ Missing field: {field}")
                print("👉 CHECK ESP32 JSON FORMAT!")
                return jsonify({
                    "success": False,
                    "error": f"Missing field: {field}"
                })

        # ================= EXTRACT VALUES =================
        temperature = float(data["temperature_c"])
        humidity = float(data["humidity_percent"])
        heat_index = float(data["heat_index_c"])
        hour = int(data["hour"])
        day = int(data["day"])
        month = int(data["month"])

        # ================= CREATE DATAFRAME =================
        input_data = pd.DataFrame([{
            "temperature_c": temperature,
            "humidity_percent": humidity,
            "heat_index_c": heat_index,
            "hour": hour,
            "day": day,
            "month": month
        }])

        # ================= MAKE PREDICTION =================
        prediction = model.predict(input_data)
        ammonia_ppm = round(float(prediction[0]), 2)

        # ================= REAL-TIME TERMINAL LOG =================
        print("\n==============================")
        print("📡 NEW ESP32 DATA RECEIVED")
        print("==============================")
        print(f"🌡 Temperature : {temperature}")
        print(f"💧 Humidity    : {humidity}")
        print(f"🔥 Heat Index  : {heat_index}")
        print(f"⏰ Time        : {hour}:{day}:{month}")
        print("------------------------------")
        print(f"🤖 AMMONIA PREDICTION: {ammonia_ppm} PPM")
        print("==============================\n")

        # ================= STATUS =================
        if ammonia_ppm < 15:
            status = "SAFE"
            print("🟢 STATUS: SAFE")

        elif ammonia_ppm < 30:
            status = "WARNING"
            print("🟡 STATUS: WARNING")

        else:
            status = "DANGER"
            print("🔴 STATUS: DANGER")

        # ================= RESPONSE =================
        return jsonify({
            "success": True,
            "predicted_ammonia_ppm": ammonia_ppm,
            "status": status
        })

    except Exception as e:

        print("❌ ERROR:", str(e))

        return jsonify({
            "success": False,
            "error": str(e)
        })

# =====================================================
# RUN SERVER
# =====================================================

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 10000))
    app.run(host="0.0.0.0", port=port)