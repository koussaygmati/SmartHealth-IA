import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os

def send_email(to_email, subject, body):
    sender_email = os.getenv("EMAIL_ADDRESS")  # ou "MAIL_USERNAME" si tu modifies
    sender_password = os.getenv("EMAIL_PASSWORD")  # ou "MAIL_PASSWORD"

    if not sender_email or not sender_password:
        print("❌ Email ou mot de passe non trouvé dans .env")
        return False

    msg = MIMEMultipart()
    msg['From'] = sender_email
    msg['To'] = to_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))

    try:
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(sender_email, sender_password)
        server.send_message(msg)
        server.quit()
        print(f"📨 Email envoyé à {to_email}")
        return True
    except Exception as e:
        print(f"❌ Erreur en envoyant email: {e}")
        return False
