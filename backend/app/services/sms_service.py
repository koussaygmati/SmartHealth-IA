from flask import Flask, request, jsonify
import random
from twilio.rest import Client
import os

app = Flask(__name__)

# Stockage OTP simple en mémoire
otp_store = {}

def send_sms(to_number, message):
    try:
        client = Client(os.getenv("TWILIO_SID"), os.getenv("TWILIO_TOKEN"))
        message = client.messages.create(
            to=to_number,
            from_=os.getenv("TWILIO_NUMBER"),
            body=message
        )
        print(f"SMS envoyé à {to_number}, SID: {message.sid}")
        return message.sid
    except Exception as e:
        print(f"Erreur en envoyant SMS à {to_number}: {str(e)}")
        return None

@app.route('/api/generate_otp', methods=['POST'])
def generate_otp():
    data = request.json
    cin = data.get('cin')
    phone = data.get('phone')

    if not cin or not phone:
        return jsonify({"msg": "cin et phone requis"}), 400

    code = str(random.randint(1000, 9999))
    otp_store[cin] = code

    message_body = f"Votre code OTP est : {code}"

    sid = send_sms(phone, message_body)
    if sid:
        return jsonify({"msg": "Code OTP généré et envoyé par SMS"})
    else:
        return jsonify({"msg": "Erreur lors de l'envoi du SMS"}), 500

@app.route('/api/confirm_otp', methods=['POST'])
def confirm_otp():
    data = request.json
    cin = data.get('cin')
    code = data.get('code')

    if not cin or not code:
        return jsonify({"msg": "cin et code requis"}), 400

    if otp_store.get(cin) == code:
        otp_store.pop(cin)
        return jsonify({"msg": "Vérification réussie"})
    else:
        return jsonify({"msg": "Vérification incorrecte"}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
