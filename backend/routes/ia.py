from flask import Blueprint, jsonify
from ia.prediction import fetch_appointments, prepare_data, train_model, predict_demand

ia_bp = Blueprint('ia', __name__)

@ia_bp.route("/api/prediction", methods=["GET"])
def get_prediction():
    df = fetch_appointments()
    df = prepare_data(df)
    model = train_model(df)
    forecast = predict_demand(model, periods=30)
    # Simplifier la sortie JSON
    result = forecast[['ds', 'yhat']].tail(30).to_dict(orient='records')
    for r in result:
        r['ds'] = r['ds'].strftime('%Y-%m-%d')
        r['yhat'] = max(0, int(r['yhat']))  # éviter valeurs négatives
    return jsonify(result)
