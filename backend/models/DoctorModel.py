from app import mysql

class DoctorModel:
    @staticmethod
    def set_availability(doctor_id, start_time, end_time):
        cur = mysql.connection.cursor()
        try:
            cur.execute("""
                INSERT INTO doctor_availability (doctor_id, start_time, end_time)
                VALUES (%s, %s, %s)
            """, (doctor_id, start_time, end_time))
            mysql.connection.commit()
            return True
        except Exception as e:
            mysql.connection.rollback()
            print(f"Erreur en insérant disponibilité : {e}")
            return False
        finally:
            cur.close()

    @staticmethod
    def get_availability(doctor_id):
        cur = mysql.connection.cursor()
        try:
            cur.execute("SELECT id, start_time, end_time FROM doctor_availability WHERE doctor_id = %s ORDER BY start_time", (doctor_id,))
            slots = cur.fetchall()
            return slots
        except Exception as e:
            print(f"Erreur lors de la récupération des disponibilités : {e}")
            return []
        finally:
            cur.close()
