from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_mysqldb import MySQL
from dotenv import load_dotenv
import os

mysql = MySQL()
jwt = JWTManager()

def create_app():
    load_dotenv()
    app = Flask(__name__)
    CORS(app)

    # Config DB
    app.config['MYSQL_HOST'] = os.getenv("DB_HOST")
    app.config['MYSQL_USER'] = os.getenv("DB_USER")
    app.config['MYSQL_PASSWORD'] = os.getenv("DB_PASSWORD")
    app.config['MYSQL_DB'] = os.getenv("DB_NAME")

    # Config JWT
    app.config['JWT_SECRET_KEY'] = os.getenv("SECRET_KEY")

    mysql.init_app(app)
    jwt.init_app(app)

    # Importer routes avec import absolu
    from backend.app.routes.auth import auth_bp
    app.register_blueprint(auth_bp)

    return app
