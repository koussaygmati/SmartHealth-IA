from twilio.rest import Client
import os
from dotenv import load_dotenv

load_dotenv()  # Charge les variables dans .env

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

if __name__ == "__main__":
    numero = "+21623648915"  # remplace par ton numéro de téléphone
    texte = "Test SMS Twilio avec dotenv"
    send_sms(numero, texte)
