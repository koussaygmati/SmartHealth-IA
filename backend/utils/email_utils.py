from flask_mail import Mail, Message
from flask import current_app
import os

mail = None

def init_mail(app):
    global mail
    app.config.update(
        MAIL_SERVER='smtp.gmail.com',
        MAIL_PORT=587,
        MAIL_USE_TLS=True,
        MAIL_USERNAME=os.getenv('GMAIL_USER'),
        MAIL_PASSWORD=os.getenv('GMAIL_PASS'),
        MAIL_DEFAULT_SENDER=os.getenv('GMAIL_USER')
    )
    mail = Mail(app)

def send_email(to_email, subject, body):
    if mail is None:
        raise Exception("Mail n'est pas initialisé, appelle init_mail(app) d'abord")

    msg = Message(subject=subject, recipients=[to_email], body=body)
    mail.send(msg)
