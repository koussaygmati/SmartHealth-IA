from app import mysql
from MySQLdb.cursors import DictCursor

class UserModel:
    @staticmethod
    def get_by_cin(cin):
        cur = mysql.connection.cursor(DictCursor)
        try:
            cur.execute("SELECT * FROM users WHERE cin = %s", (cin,))
            user = cur.fetchone()
            return user
        except Exception as e:
            print(f"Erreur get_by_cin: {e}")
            return None
        finally:
            cur.close()

    @staticmethod
    def insert_user(nom, prenom, telephone, ville, age, cin, genre, hashed_pwd):
        cur = mysql.connection.cursor()
        try:
            cur.execute("""
                INSERT INTO users (nom, prenom, telephone, ville, age, cin, genre, motdepasse)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, (nom, prenom, telephone, ville, age, cin, genre, hashed_pwd))
            mysql.connection.commit()
            return True
        except Exception as e:
            mysql.connection.rollback()
            print(f"Erreur insert_user: {e}")
            return False
        finally:
            cur.close()

    @staticmethod
    def check_existing(cin, telephone):
        cur = mysql.connection.cursor(DictCursor)
        try:
            cur.execute("SELECT * FROM users WHERE cin = %s OR telephone = %s", (cin, telephone))
            user = cur.fetchone()
            return user
        except Exception as e:
            print(f"Erreur check_existing: {e}")
            return None
        finally:
            cur.close()
