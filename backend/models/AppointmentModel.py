from app import mysql
from MySQLdb.cursors import DictCursor

class AppointmentModel:
    @staticmethod
    def book_appointment(user_id, doctor_id, appointment_date, appointment_time):
        cur = mysql.connection.cursor()
        try:
            cur.execute("""
                INSERT INTO appointments (user_id, doctor_id, appointment_date, appointment_time)
                VALUES (%s, %s, %s, %s)
            """, (user_id, doctor_id, appointment_date, appointment_time))
            mysql.connection.commit()
            return True
        except Exception as e:
            mysql.connection.rollback()
            print(f"Erreur book_appointment: {e}")
            return False
        finally:
            cur.close()

    @staticmethod
    def get_appointments_for_doctor(doctor_id):
        cur = mysql.connection.cursor(DictCursor)
        try:
            cur.execute("""
                SELECT a.id, u.nom AS patient_nom, u.prenom AS patient_prenom,
                       a.appointment_date, a.appointment_time, a.status
                FROM appointments a
                JOIN users u ON a.user_id = u.id
                WHERE a.doctor_id = %s
                ORDER BY a.appointment_date DESC, a.appointment_time DESC
            """, (doctor_id,))
            appointments = cur.fetchall()
            return appointments
        except Exception as e:
            print(f"Erreur get_appointments_for_doctor: {e}")
            return []
        finally:
            cur.close()

    @staticmethod
    def is_slot_taken(doctor_id, appointment_date, appointment_time):
        cur = mysql.connection.cursor()
        try:
            cur.execute("""
                SELECT 1 FROM appointments
                WHERE doctor_id = %s AND appointment_date = %s AND appointment_time = %s
                LIMIT 1
            """, (doctor_id, appointment_date, appointment_time))
            result = cur.fetchone()
            return result is not None
        except Exception as e:
            print(f"Erreur is_slot_taken: {e}")
            return False
        finally:
            cur.close()
