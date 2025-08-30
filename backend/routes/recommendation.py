from flask import Blueprint, request, jsonify
from app import mysql
from MySQLdb.cursors import DictCursor

recommendation_bp = Blueprint('recommendation', __name__)

@recommendation_bp.route('/', methods=['POST'])
def recommend_doctors():
    data = request.json
    age = data.get('age')
    ville = data.get('ville')
    specialite = data.get('specialite')

    if age is None or ville is None:
        return jsonify({"msg": "L'âge et la ville sont requis"}), 400

    try:
        age = int(age)
    except ValueError:
        return jsonify({"msg": "L'âge doit être un nombre entier"}), 400

    cur = mysql.connection.cursor(DictCursor)

    # Construction dynamique de la requête avec ville et spécialité
    query = "SELECT id, nom, prenom, ville, specialite FROM doctors WHERE ville = %s"
    params = [ville]

    if specialite:
        query += " AND specialite LIKE %s"
        params.append(f"%{specialite}%")

    cur.execute(query, tuple(params))
    doctors = cur.fetchall()
    cur.close()

    # Exemple de scoring basé sur l'âge cible (optionnel)
    def age_score(doc):
        target_age = 40
        return abs(age - target_age)

    sorted_doctors = sorted(doctors, key=age_score)

    results = []
    for doc in sorted_doctors:
        results.append({
            'id': doc['id'],
            'nom': doc['nom'],
            'prenom': doc['prenom'],
            'ville': doc['ville'],
            'specialite': doc['specialite'],
        })

    return jsonify({'recommendations': results}), 200
