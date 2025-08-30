from flask import Flask, request, redirect
from flask_mysqldb import MySQL
from flask_cors import CORS
from config import Config
from dotenv import load_dotenv
from utils.email_utils import init_mail  # 💌 Fonction pour configurer l'envoi d'e-mails

import os

# ✅ Charger les variables d'environnement depuis le fichier .env
load_dotenv()

# ✅ Initialiser l'application Flask
app = Flask(__name__)
app.config.from_object(Config)
app.url_map.strict_slashes = False

# ✅ Initialiser la base de données MySQL
mysql = MySQL(app)

# ✅ Initialiser le système d'envoi d'e-mails
init_mail(app)  # 📧 Attention : cette fonction doit exister dans utils/email_utils.py

# ✅ Activer CORS (accès cross-origin pour le frontend)
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

# ✅ Importer les Blueprints (routes)
from routes.auth import auth_bp
from routes.doctor import doctor_bp
from routes.appointment import appointment_bp
from routes.ia import ia_bp
from routes.chatbot import chatbot_bp
from routes.recommendation import recommendation_bp
from routes.prediction import prediction_bp

# ✅ Enregistrer les Blueprints avec leurs préfixes
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(doctor_bp, url_prefix="/api/doctor")
app.register_blueprint(appointment_bp, url_prefix="/api/appointment")
app.register_blueprint(ia_bp, url_prefix="/api/ia")
app.register_blueprint(chatbot_bp, url_prefix="/api/chatbot")
app.register_blueprint(recommendation_bp, url_prefix="/api/recommendation")
app.register_blueprint(prediction_bp)

# ✅ Route de test pour voir si l'API tourne
@app.route("/")
def index():
    return "✅ API SmartHealth AI opérationnelle !"

# ✅ Supprimer les slashs à la fin des URL (optionnel mais propre)
@app.before_request
def remove_trailing_slash():
    if request.method == "OPTIONS":
        return
    if request.path != '/' and request.path.endswith('/'):
        return redirect(request.path[:-1])

# ✅ Démarrer l’application Flask
if __name__ == "__main__":
    app.run(debug=True, port=5000)
