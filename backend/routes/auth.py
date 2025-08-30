from flask import Blueprint, request, jsonify
from app import mysql
from werkzeug.security import generate_password_hash, check_password_hash
from MySQLdb.cursors import DictCursor
from utils.email_utils import send_email  # Fonction d'envoi mail à créer
from app.services.email_service import send_email
from datetime import datetime
import random

auth_bp = Blueprint("auth", __name__)

def generate_otp():
    return str(random.randint(100000, 999999))

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.json
    nom = data.get("nom")
    prenom = data.get("prenom")
    email = data.get("email")
    telephone = data.get("telephone")
    ville = data.get("ville")
    age = data.get("age")
    cin = data.get("cin")
    genre = data.get("genre")
    motdepasse = data.get("motdepasse")
    motdepasse_confirm = data.get("motdepasse_confirm")

    # Vérification champs requis
    if not all([nom, prenom, email, telephone, ville, age, cin, genre, motdepasse, motdepasse_confirm]):
        return jsonify({"msg": "Tous les champs sont requis"}), 400

    # Vérification CIN
    if len(cin) != 8 or not cin.isdigit():
        return jsonify({"msg": "CIN doit être un nombre de 8 chiffres"}), 400

    # Vérification mot de passe confirmé
    if motdepasse != motdepasse_confirm:
        return jsonify({"msg": "Les mots de passe ne correspondent pas"}), 400

    hashed_pwd = generate_password_hash(motdepasse)

    cur = mysql.connection.cursor(DictCursor)
    try:
        cur.execute("""
            INSERT INTO users (nom, prenom, email, telephone, ville, age, cin, genre, motdepasse) 
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (nom, prenom, email, telephone, ville, age, cin, genre, hashed_pwd))

        otp = generate_otp()

        cur.execute("""
            INSERT INTO otp_codes (user_cin, code, valid_until)
            VALUES (%s, %s, NOW() + INTERVAL 10 MINUTE)
        """, (cin, otp))

        mysql.connection.commit()
    except Exception as e:
        mysql.connection.rollback()
        return jsonify({"msg": "Erreur : CIN, téléphone ou email déjà utilisé", "error": str(e)}), 409
    finally:
        cur.close()

    subject = "SmartHealth AI - Code de vérification"
    message = f"Bonjour {prenom},\n\nVoici votre code OTP : {otp}\nIl est valable 10 minutes.\n\nMerci."
    send_email(email, subject, message)  # Envoi OTP par email

    return jsonify({"msg": "Inscription réussie. Un code OTP a été envoyé à votre adresse e-mail."}), 201

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    identifiant = data.get("identifiant")
    motdepasse = data.get("motdepasse")

    if not identifiant or not motdepasse:
        return jsonify({"msg": "Identifiant et mot de passe requis"}), 400

    cur = mysql.connection.cursor(DictCursor)
    cur.execute("""
        SELECT id, nom, prenom, telephone, cin, motdepasse, is_confirmed, 'user' AS role
        FROM users 
        WHERE cin = %s OR telephone = %s

        UNION

        SELECT id, nom, prenom, telephone, NULL AS cin, motdepasse, TRUE AS is_confirmed, 'doctor' AS role
        FROM doctors 
        WHERE telephone = %s

        LIMIT 1
    """, (identifiant, identifiant, identifiant))

    user = cur.fetchone()
    cur.close()

    if not user:
        return jsonify({"msg": "Identifiant ou mot de passe incorrect"}), 401

    if user["role"] == "user" and not user["is_confirmed"]:
        return jsonify({"msg": "Compte non confirmé. Veuillez valider votre code OTP."}), 403

    if user["role"] == "user":
        if not check_password_hash(user["motdepasse"], motdepasse):
            return jsonify({"msg": "Identifiant ou mot de passe incorrect"}), 401
    else:
        if motdepasse != user["motdepasse"]:
            return jsonify({"msg": "Identifiant ou mot de passe incorrect"}), 401

    return jsonify({
        "user": {
            "id": user["id"],
            "nom": user["nom"],
            "prenom": user["prenom"],
            "role": user["role"]
        }
    }), 200


@auth_bp.route("/confirm_otp", methods=["POST"])
def confirm_otp():
    data = request.json
    cin = data.get("cin")
    code = data.get("code")

    if not (cin and code):
        return jsonify({"msg": "CIN et code OTP requis"}), 400

    cur = mysql.connection.cursor(DictCursor)
    cur.execute("""
        SELECT id, valid_until FROM otp_codes
        WHERE user_cin = %s AND code = %s
        ORDER BY id DESC LIMIT 1
    """, (cin, code))
    record = cur.fetchone()

    if not record:
        cur.close()
        return jsonify({"msg": "Code OTP invalide"}), 400

    otp_id = record['id']
    valid_until = record['valid_until']

    if valid_until is None:
        cur.close()
        return jsonify({"msg": "Code OTP invalide (valid_until manquant)"}), 400

    if datetime.now() > valid_until:
        cur.close()
        return jsonify({"msg": "Code OTP expiré"}), 400

    cur.execute("UPDATE users SET is_confirmed = TRUE WHERE cin = %s", (cin,))
    mysql.connection.commit()

    cur.execute("DELETE FROM otp_codes WHERE id = %s", (otp_id,))
    mysql.connection.commit()
    cur.close()

    return jsonify({"msg": "Compte confirmé avec succès"}), 200

@auth_bp.route("/resend_otp", methods=["POST"])
def resend_otp():
    data = request.json
    cin = data.get("cin")
    if not cin:
        return jsonify({"msg": "CIN requis"}), 400

    cur = mysql.connection.cursor(DictCursor)
    try:
        cur.execute("SELECT email FROM users WHERE cin = %s", (cin,))
        user = cur.fetchone()
        if not user:
            return jsonify({"msg": "Utilisateur non trouvé"}), 404

        otp = generate_otp()
        cur.execute("""
            INSERT INTO otp_codes (user_cin, code, valid_until)
            VALUES (%s, %s, NOW() + INTERVAL 10 MINUTE)
        """, (cin, otp))
        mysql.connection.commit()

        subject = "SmartHealth AI - Nouveau code OTP"
        message = f"Bonjour,\nVoici votre nouveau code OTP : {otp}\nIl est valable 10 minutes."
        send_email(user['email'], subject, message)

        return jsonify({"msg": "Nouveau code OTP envoyé"}), 200
    except Exception as e:
        mysql.connection.rollback()
        return jsonify({"msg": "Erreur serveur", "error": str(e)}), 500
    finally:
        cur.close()


@auth_bp.route("/me", methods=["GET"])
def get_current_user():
    user_id = request.args.get("user_id")
    role = request.args.get("role")

    if not user_id or not role:
        return jsonify({"msg": "user_id et role requis en paramètres"}), 400

    cur = mysql.connection.cursor(DictCursor)
    try:
        if role == "user":
            cur.execute(
                "SELECT id, nom, prenom, telephone, cin, ville, genre, age FROM users WHERE id = %s",
                (user_id,),
            )
        elif role == "doctor":
            cur.execute(
                "SELECT id, nom, prenom, telephone, ville FROM doctors WHERE id = %s",
                (user_id,),
            )
        else:
            return jsonify({"msg": "Role inconnu"}), 400

        user = cur.fetchone()
        if not user:
            return jsonify({"msg": "Utilisateur introuvable"}), 404

        user["role"] = role

        return jsonify(user), 200
    except Exception as e:
        return jsonify({"msg": "Erreur serveur", "error": str(e)}), 500
    finally:
        cur.close()
