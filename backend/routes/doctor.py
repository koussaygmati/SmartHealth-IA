from flask import Blueprint, request, jsonify
from app import mysql
from MySQLdb.cursors import DictCursor
from datetime import datetime, timedelta
from app.services.email_service import send_email
import traceback

doctor_bp = Blueprint('doctor', __name__)

# ✅ Liste des médecins
@doctor_bp.route("/list", methods=["GET"])
def get_doctors():
    cur = mysql.connection.cursor(DictCursor)
    try:
        cur.execute("SELECT id, nom, prenom, ville, specialite FROM doctors ORDER BY nom, prenom")
        doctors = cur.fetchall()
        return jsonify(doctors), 200
    except Exception as e:
        print(">>> ERREUR /api/doctor/list:", str(e))
        return jsonify({"msg": "Erreur lors de la récupération des médecins", "error": str(e)}), 500
    finally:
        cur.close()

# ✅ Ajouter disponibilité
@doctor_bp.route("/availabilities", methods=["POST"])
def add_availability():
    data = request.json
    doctor_id = data.get("doctor_id")
    date = data.get("date")
    start_time = data.get("start_time")
    end_time = data.get("end_time")

    if not all([doctor_id, date, start_time, end_time]):
        return jsonify({"msg": "Tous les champs sont requis"}), 400

    cur = mysql.connection.cursor()
    try:
        cur.execute("""
            INSERT INTO availabilities (doctor_id, date, start_time, end_time)
            VALUES (%s, %s, %s, %s)
        """, (doctor_id, date, start_time, end_time))
        mysql.connection.commit()
        return jsonify({"msg": "Disponibilité ajoutée"}), 201
    except Exception as e:
        mysql.connection.rollback()
        return jsonify({"msg": "Erreur lors de l'ajout de disponibilité", "error": str(e)}), 500
    finally:
        cur.close()

# ✅ Obtenir disponibilités
@doctor_bp.route("/availabilities", methods=["GET"])
def get_availabilities():
    doctor_id = request.args.get("doctor_id")
    if not doctor_id:
        return jsonify({"msg": "doctor_id est requis"}), 400

    cur = mysql.connection.cursor()
    try:
        cur.execute("""
            SELECT id, date, start_time, end_time 
            FROM availabilities 
            WHERE doctor_id = %s 
            ORDER BY date, start_time
        """, (doctor_id,))
        rows = cur.fetchall()
        columns = [desc[0] for desc in cur.description]
        availabilities = [dict(zip(columns, row)) for row in rows]
        return jsonify({"availabilities": availabilities}), 200
    except Exception as e:
        return jsonify({"msg": "Erreur lors de la récupération des disponibilités", "error": str(e)}), 500
    finally:
        cur.close()

@doctor_bp.route("/availabilities/slots", methods=["GET"])
def get_available_slots_for_date():
    doctor_id = request.args.get("doctor_id")
    date = request.args.get("date")  # format: 'YYYY-MM-DD'

    if not doctor_id or not date:
        return jsonify({"msg": "doctor_id et date sont requis"}), 400

    cur = mysql.connection.cursor(dictionary=True)
    try:
        # Récupère la disponibilité pour ce médecin à cette date
        cur.execute("""
            SELECT start_time, end_time FROM availabilities
            WHERE doctor_id = %s AND date = %s
        """, (doctor_id, date))
        availability = cur.fetchone()
        if not availability:
            return jsonify({"slots": []})  # Pas dispo ce jour-là

        start_time = datetime.combine(datetime.strptime(date, "%Y-%m-%d"), availability["start_time"])
        end_time = datetime.combine(datetime.strptime(date, "%Y-%m-%d"), availability["end_time"])

        # Génère des slots de 30 minutes
        slots = []
        current = start_time
        while current < end_time:
            slot_str = current.strftime("%H:%M:%S")

            # Vérifie si ce slot est déjà pris
            cur.execute("""
                SELECT id FROM appointments
                WHERE doctor_id = %s AND appointment_date = %s AND appointment_time = %s
                AND status = 'confirmed'
            """, (doctor_id, date, slot_str))
            if cur.fetchone() is None:
                slots.append(slot_str)

            current += timedelta(minutes=30)

        return jsonify({"slots": slots}), 200
    except Exception as e:
        return jsonify({"msg": "Erreur lors de la récupération des créneaux", "error": str(e)}), 500
    finally:
        cur.close()
        
# ✅ Obtenir les rendez-vous du médecin
@doctor_bp.route("/appointments", methods=["GET"])
def get_doctor_appointments():
    doctor_id = request.args.get("doctor_id")
    if not doctor_id:
        return jsonify({"msg": "doctor_id est requis"}), 400

    cur = mysql.connection.cursor(DictCursor)
    try:
        cur.execute("""
            SELECT a.id, u.nom, u.prenom, a.appointment_date, a.appointment_time, a.status
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            WHERE a.doctor_id = %s
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        """, (doctor_id,))
        results = cur.fetchall()

        rdvs = []
        for row in results:
            date_str = row['appointment_date'].strftime("%Y-%m-%d") if hasattr(row['appointment_date'], "strftime") else str(row['appointment_date'])
            if isinstance(row['appointment_time'], timedelta):
                total_seconds = int(row['appointment_time'].total_seconds())
                hours = total_seconds // 3600
                minutes = (total_seconds % 3600) // 60
                time_str = f"{hours:02d}:{minutes:02d}"
            else:
                time_str = str(row['appointment_time'])

            rdvs.append({
                "id": row['id'],
                "patient_nom": row['nom'],
                "patient_prenom": row['prenom'],
                "appointment_date": date_str,
                "appointment_time": time_str,
                "status": row['status']
            })

        return jsonify({"appointments": rdvs}), 200

    except Exception as e:
        print("❌ Erreur lors de la récupération des rendez-vous :", str(e))
        return jsonify({"msg": "Erreur SQL", "error": str(e)}), 500
    finally:
        cur.close()

# ✅ Mettre à jour le statut du rendez-vous + envoyer email
@doctor_bp.route('/appointments/<int:appointment_id>/status', methods=['PUT'])
def update_appointment_status(appointment_id):
    data = request.json
    new_status = data.get('status')

    if not new_status:
        return jsonify({"error": "Statut manquant"}), 400

    cur = mysql.connection.cursor()

    try:
        # ✅ Mise à jour du statut
        cur.execute("UPDATE appointments SET status = %s WHERE id = %s", (new_status, appointment_id))
        mysql.connection.commit()

        # ✅ Récupération des infos du rendez-vous
        cur.execute("""
            SELECT u.email, u.nom, a.appointment_date, a.appointment_time, d.nom AS doctor_nom
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.id = %s
        """, (appointment_id,))
        rdv_info = cur.fetchone()

        if not rdv_info:
            return jsonify({"error": "Rendez-vous introuvable"}), 404

        email = rdv_info['email']
        patient_nom = rdv_info['nom']
        appointment_date = rdv_info['appointment_date']
        appointment_time = rdv_info['appointment_time']
        doctor_nom = rdv_info['doctor_nom']


        # ✅ Gestion du format de date
        if isinstance(appointment_date, str):
            try:
                appointment_date = datetime.strptime(appointment_date, '%Y-%m-%d').date()
            except:
                appointment_date = datetime.strptime(appointment_date.split()[0], '%Y-%m-%d').date()

        # ✅ Gestion du format de l’heure
        if isinstance(appointment_time, timedelta):
            total_seconds = int(appointment_time.total_seconds())
            hours = total_seconds // 3600
            minutes = (total_seconds % 3600) // 60
            appointment_time_str = f"{hours:02d}:{minutes:02d}"
        elif isinstance(appointment_time, str):
            try:
                appointment_time_str = datetime.strptime(appointment_time, '%H:%M:%S').strftime('%H:%M')
            except:
                appointment_time_str = appointment_time
        else:
            appointment_time_str = str(appointment_time)

        date_str = appointment_date.strftime('%Y-%m-%d')

        # ✅ Envoi d'email selon le statut
        from app.services.email_service import send_email

        if new_status == 'confirmed':
            subject = "✅ Confirmation de votre rendez-vous"
            message = f"""
Bonjour {patient_nom},

Votre rendez-vous avec le Dr {doctor_nom} est confirmé pour le {date_str} à {appointment_time_str}.

Merci de votre confiance !

SmartHealth AI
"""
            send_email(email, subject, message)
            print(f"📨 Email de confirmation envoyé à {email}")

        elif new_status == 'cancelled':
            subject = "❌ Annulation de votre rendez-vous"
            message = f"""
Bonjour {patient_nom},

Votre rendez-vous avec le Dr {doctor_nom} prévu le {date_str} à {appointment_time_str} a été annulé.

Veuillez réserver un autre créneau si nécessaire.

SmartHealth AI
"""
            send_email(email, subject, message)
            print(f"📨 Email d'annulation envoyé à {email}")

        return jsonify({"message": "Statut mis à jour avec succès"}), 200

    except Exception as e:
        mysql.connection.rollback()
        traceback.print_exc()
        return jsonify({"error": "Erreur serveur", "details": str(e)}), 500

    finally:
        cur.close()
