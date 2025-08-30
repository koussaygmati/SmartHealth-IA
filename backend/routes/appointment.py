from flask import Blueprint, request, jsonify
from app import mysql
import traceback
from app.services.email_service import send_email
from datetime import datetime, time, timedelta



appointment_bp = Blueprint('appointment', __name__)

def format_timedelta(td):
    total_seconds = int(td.total_seconds())
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    return f"{hours:02d}:{minutes:02d}"

@appointment_bp.route("/appointments/user", methods=["GET"])
def list_user_appointments():
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify({"msg": "L'ID utilisateur est requis"}), 400

    cur = mysql.connection.cursor()
    try:
        cur.execute("SELECT id FROM users WHERE id = %s", (user_id,))
        if not cur.fetchone():
            return jsonify({"msg": "Utilisateur introuvable"}), 404

        cur.execute("""
            SELECT a.id, d.nom, d.prenom, a.appointment_date, a.appointment_time, a.status
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.user_id = %s
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        """, (user_id,))
        rows = cur.fetchall()

        rdvs = []
        for row in rows:
            appointment_date = row[3]
            appointment_time = row[4]

            date_str = appointment_date.strftime("%Y-%m-%d") if hasattr(appointment_date, "strftime") else str(appointment_date)
            if hasattr(appointment_time, "total_seconds"):
                time_str = format_timedelta(appointment_time)
            elif hasattr(appointment_time, "strftime"):
                time_str = appointment_time.strftime("%H:%M")
            else:
                time_str = str(appointment_time)

            rdvs.append({
                "id": row[0],
                "doctor_nom": row[1],
                "doctor_prenom": row[2],
                "date": date_str,
                "time": time_str,
                "status": row[5]
            })

        return jsonify({"appointments": rdvs}), 200
    except Exception as e:
        traceback.print_exc()
        return jsonify({"msg": "Erreur récupération rendez-vous utilisateur", "error": str(e)}), 500
    finally:
        cur.close()

@appointment_bp.route("/appointments/confirm", methods=["POST"])
def confirm_appointment():
    data = request.get_json()
    appointment_id = data.get("appointment_id")

    if not appointment_id:
        return jsonify({"msg": "ID du rendez-vous requis"}), 400

    cur = mysql.connection.cursor(dictionary=True)
    try:
        # 🔍 Récupérer les infos du rendez-vous
        cur.execute("""
            SELECT a.id, a.appointment_date, a.appointment_time,
                   u.email AS patient_email, u.nom AS patient_nom,
                   d.nom AS doctor_nom
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.id = %s
        """, (appointment_id,))
        rdv = cur.fetchone()

        if not rdv:
            return jsonify({"msg": "Rendez-vous introuvable"}), 404

        # ✅ Mettre à jour le statut
        cur.execute("UPDATE appointments SET status = 'confirmed' WHERE id = %s", (appointment_id,))
        mysql.connection.commit()

        # ✅ Envoyer un email
        from app.services.email_service import send_email

        date_str = rdv['appointment_date'].strftime('%Y-%m-%d')
        time_str = rdv['appointment_time'].strftime('%H:%M')

        subject = "✅ Rendez-vous confirmé"
        message = f"""
Bonjour {rdv['patient_nom']},

Le Dr. {rdv['doctor_nom']} a confirmé votre rendez-vous prévu le {date_str} à {time_str}.

Merci de vous présenter à l'heure.

SmartHealth AI
"""
        send_email(rdv['patient_email'], subject, message)

        return jsonify({"msg": "Rendez-vous confirmé et email envoyé"}), 200

    except Exception as e:
        mysql.connection.rollback()
        import traceback
        traceback.print_exc()
        return jsonify({"msg": "Erreur lors de la confirmation", "error": str(e)}), 500
    finally:
        cur.close()

@appointment_bp.route("/doctor/appointments/check", methods=["POST"])
def check_slot_availability():
    data = request.get_json()
    doctor_id = data.get("doctor_id")
    appointment_date = data.get("appointment_date")
    appointment_time = data.get("appointment_time")

    if not all([doctor_id, appointment_date, appointment_time]):
        return jsonify({"available": False, "msg": "Champs manquants"}), 400

    cur = mysql.connection.cursor()
    try:
        cur.execute("""
            SELECT id FROM appointments
            WHERE doctor_id = %s AND appointment_date = %s AND appointment_time = %s
            AND status = 'confirmed'
            LIMIT 1
        """, (doctor_id, appointment_date, appointment_time))
        is_taken = cur.fetchone() is not None
        return jsonify({"available": not is_taken}), 200
    except Exception as e:
        traceback.print_exc()
        return jsonify({"available": False, "error": str(e)}), 500
    finally:
        cur.close()

def timedelta_to_time(td):
    if isinstance(td, timedelta):
        total_seconds = td.total_seconds()
        hours = int(total_seconds // 3600)
        minutes = int((total_seconds % 3600) // 60)
        seconds = int(total_seconds % 60)
        return time(hours, minutes, seconds)
    return td

@appointment_bp.route("/appointments", methods=["POST"])
def create_appointment():
    try:
        data = request.get_json()
        print("📥 Données reçues:", data)

        user_id = data.get("user_id")
        doctor_id = data.get("doctor_id")
        date = data.get("date")       # Format 'YYYY-MM-DD'
        time_str = data.get("time")   # Format 'HH:MM'

        if not all([user_id, doctor_id, date, time_str]):
            return jsonify({"msg": "Champs requis manquants"}), 400

        cur = mysql.connection.cursor()
        cur.execute("""
            SELECT start_time, end_time FROM availabilities
            WHERE doctor_id = %s AND date = %s
        """, (doctor_id, date))
        availability = cur.fetchone()

        if not availability:
            return jsonify({"msg": "Le médecin n’est pas disponible à cette date"}), 400

        # Récupérer start_time et end_time (dict keys)
        start_time_val = availability.get("start_time")
        end_time_val = availability.get("end_time")

        # Convertir timedelta en time si besoin
        start_time = timedelta_to_time(start_time_val)
        end_time = timedelta_to_time(end_time_val)

        # Convertir string reçu en time
        time_obj = datetime.strptime(time_str, "%H:%M").time()

        # Vérifier que l'heure demandée est dans la plage de dispo
        if not (start_time <= time_obj < end_time):
            return jsonify({
                "msg": f"Heure hors disponibilité ({start_time} → {end_time})"
            }), 400

        # Vérifier si le créneau est déjà pris (status 'confirmed')
        cur.execute("""
            SELECT id FROM appointments
            WHERE doctor_id = %s AND appointment_date = %s AND appointment_time = %s
            AND status = 'confirmed'
        """, (doctor_id, date, time_str))
        if cur.fetchone():
            return jsonify({"msg": "Ce créneau est déjà réservé"}), 409

        # Insérer le rendez-vous
        cur.execute("""
            INSERT INTO appointments (user_id, doctor_id, appointment_date, appointment_time, status)
            VALUES (%s, %s, %s, %s, 'pending')
        """, (user_id, doctor_id, date, time_str))

        mysql.connection.commit()
        cur.close()
        return jsonify({"msg": "Rendez-vous enregistré"}), 201

    except Exception as e:
        print("❌ Erreur lors de la création de rendez-vous :", str(e))
        traceback.print_exc()
        return jsonify({"msg": "Erreur serveur", "error": str(e)}), 500
    
@appointment_bp.route("/appointments/refuse", methods=["POST"])
def refuse_appointment():
    data = request.get_json()
    appointment_id = data.get("appointment_id")

    if not appointment_id:
        return jsonify({"msg": "ID du rendez-vous requis"}), 400

    cur = mysql.connection.cursor(dictionary=True)
    try:
        # Vérifie si le rendez-vous existe
        cur.execute("""
            SELECT a.id, a.appointment_date, a.appointment_time,
                   u.email AS patient_email, u.nom AS patient_nom,
                   d.nom AS doctor_nom
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.id = %s
        """, (appointment_id,))
        rdv = cur.fetchone()

        if not rdv:
            return jsonify({"msg": "Rendez-vous introuvable"}), 404

        # Mise à jour du statut en 'cancelled' (si tu ne veux pas modifier l'enum)
        cur.execute("UPDATE appointments SET status = 'cancelled' WHERE id = %s", (appointment_id,))
        mysql.connection.commit()

        # Envoi d'email au patient
        from app.services.email_service import send_email

        appointment_date_str = rdv['appointment_date'].strftime('%Y-%m-%d')
        appointment_time_str = rdv['appointment_time'].strftime('%H:%M')

        subject = "❌ Rendez-vous annulé"
        message = f"""
Bonjour {rdv['patient_nom']},

Le Dr. {rdv['doctor_nom']} a annulé votre rendez-vous initialement prévu le {appointment_date_str} à {appointment_time_str}.

Veuillez choisir un autre créneau depuis votre espace patient.

Merci,
SmartHealth AI
"""
        send_email(rdv['patient_email'], subject, message)

        return jsonify({"msg": "Rendez-vous annulé et email envoyé"}), 200

    except Exception as e:
        mysql.connection.rollback()
        import traceback
        traceback.print_exc()
        return jsonify({"msg": "Erreur lors de l'annulation", "error": str(e)}), 500
    finally:
        cur.close()

@appointment_bp.route('/appointments/reminders', methods=['GET']) 
def send_reminders():
    try:
        cur = mysql.connection.cursor(DictCursor)

        # ✅ Vérifie les rendez-vous dans les 2 prochaines heures
        cur.execute("""
            SELECT a.id, a.appointment_date, a.appointment_time, a.status,
                   u.email AS patient_email, u.nom AS patient_nom,
                   d.nom AS doctor_nom
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.status = 'confirmed'
        """)
        results = cur.fetchall()

        now = datetime.now()

        for rdv in results:
            appointment_date = rdv['appointment_date']
            appointment_time = rdv['appointment_time']

            # Combine date + time en datetime complet
            if isinstance(appointment_time, timedelta):
                seconds = appointment_time.total_seconds()
                appointment_time_obj = (datetime.min + appointment_time).time()
            else:
                appointment_time_obj = appointment_time

            appointment_datetime = datetime.combine(appointment_date, appointment_time_obj)

            delta = appointment_datetime - now

            # 🕑 Si c’est dans moins de 2h et plus de 1h55 (évite les doublons)
            if timedelta(minutes=0) < delta <= timedelta(hours=2):
                subject = "⏰ Rappel de votre rendez-vous"
                date_str = appointment_date.strftime('%Y-%m-%d')
                time_str = appointment_time_obj.strftime('%H:%M')
                message = f"""
Bonjour {rdv['patient_nom']},

Ceci est un rappel de votre rendez-vous avec le Dr {rdv['doctor_nom']} prévu aujourd'hui à {time_str} ({date_str}).

Merci d'être à l'heure.

SmartHealth AI
"""
                send_email(rdv['patient_email'], subject, message)
                print(f"📧 Rappel envoyé à {rdv['patient_email']} pour le RDV #{rdv['id']}")

        return jsonify({"msg": "Rappels envoyés"}), 200

    except Exception as e:
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

    finally:
        cur.close()
