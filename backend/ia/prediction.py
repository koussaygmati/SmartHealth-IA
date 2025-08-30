from flask import Blueprint, jsonify
import MySQLdb
import pandas as pd
from prophet import Prophet

prediction_bp = Blueprint('prediction_bp', __name__)

def fetch_appointments():
    db = MySQLdb.connect(host="localhost", user="root", passwd="", db="smarthealth_db")
    query = """
    SELECT appointment_date, COUNT(*) as count
    FROM appointments
    WHERE status='confirmed'
    GROUP BY appointment_date
    ORDER BY appointment_date
    """
    df = pd.read_sql(query, db)
    db.close()
    return df

def prepare_data(df):
    df.rename(columns={"appointment_date": "ds", "count": "y"}, inplace=True)
    df['ds'] = pd.to_datetime(df['ds'])
    return df

def train_model(df):
    model = Prophet()
    model.fit(df)
    return model

def predict_demand(model, periods=30):
    future = model.make_future_dataframe(periods=periods)
    forecast = model.predict(future)
    return forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']]

@prediction_bp.route('/api/prediction', methods=['GET'])
def prediction():
    try:
        print(">>> Fetching appointments...")
        df = fetch_appointments()
        print(">>> Appointments fetched:\n", df)

        if df.empty:
            return jsonify({"msg": "Aucune donnée trouvée pour la prédiction"}), 400

        df = prepare_data(df)
        print(">>> Data prepared:", df.head())

        if len(df) < 2:
            return jsonify({"msg": "Pas assez de données pour faire une prédiction"}), 400

        model = train_model(df)
        forecast = predict_demand(model)

        result = [
            {
                "ds": row['ds'].strftime("%Y-%m-%d"),
                "yhat": float(row['yhat']),
                "yhat_lower": float(row['yhat_lower']),
                "yhat_upper": float(row['yhat_upper'])
            }
            for _, row in forecast.iterrows()
        ]

        return jsonify(result), 200

    except Exception as e:
        import traceback
        print("❌ ERROR in prediction route:", e)
        traceback.print_exc()
        return jsonify({"msg": f"Erreur serveur lors de la prédiction: {str(e)}"}), 500
