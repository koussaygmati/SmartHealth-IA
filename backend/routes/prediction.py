from flask import Blueprint, jsonify
from ia.prediction import fetch_appointments, prepare_data, train_model, predict_demand

prediction_bp = Blueprint('prediction', __name__)

@prediction_bp.route('/api/prediction', methods=['GET'])
def get_prediction():
    try:
        print(">>> Fetching appointments...")
        df = fetch_appointments()
        print(">>> Appointments fetched:\n", df.head())

        df = prepare_data(df)
        print(">>> Data prepared")

        model = train_model(df)
        print(">>> Model trained")

        forecast = predict_demand(model)
        print(">>> Prediction done")

        prediction_list = forecast.tail(30).to_dict(orient='records')
        return jsonify(prediction_list), 200

    except Exception as e:
        print(">>> ERROR in prediction route:", e)
        return jsonify({'error': str(e)}), 500
