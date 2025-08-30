# 🏥 SmartHealth IA

**SmartHealth IA** est une application web innovante qui facilite la gestion des rendez-vous médicaux et améliore l’expérience patient-docteur.  
Elle combine **intelligence artificielle**, **recommandations médicales**, **chatbot** et **analyse prédictive** pour offrir une solution moderne aux cliniques, cabinets privés et médecins indépendants.

---

## 🚀 Fonctionnalités principales

### 👩‍⚕️ Côté patient :
- 📌 **Inscription sécurisée** avec code **OTP envoyé par email**  
- 📍 Recommandation automatique du **bon médecin** selon la **ville** et la **spécialité**  
- 💬 **Chatbot médical intelligent** pour analyser les symptômes et orienter le patient  
- 📅 Prise de rendez-vous en ligne avec disponibilité des médecins  
- 📧 Notification par email lorsque le rendez-vous est confirmé ou refusé  

### 👨‍⚕️ Côté médecin :
- 🗓️ Déclaration de ses **disponibilités** pour les rendez-vous  
- ✅ **Validation / refus** des demandes de rendez-vous patients (email automatique envoyé)  
- 📊 Tableau de bord avec suivi des rendez-vous confirmés  
- 🔮 **Prédictions IA des rendez-vous futurs** (30 jours à l’avance) pour mieux organiser son agenda  

---

## ⚙️ Comment ça marche ?
1. 🔹 Le **docteur** définit ses dates de disponibilité.  
2. 🔹 Le **patient** crée un compte → reçoit un **code OTP par email** pour vérifier son identité.  
3. 🔹 L’application recommande les médecins disponibles dans sa **ville** selon la spécialité choisie.  
4. 🔹 Le patient peut :  
   - discuter avec le **chatbot médical** pour décrire ses symptômes,  
   - choisir un **médecin recommandé**,  
   - réserver un **rendez-vous en ligne**.  
5. 🔹 Le médecin reçoit la demande → il peut **confirmer ou refuser**.  
   - Dans les deux cas, le patient reçoit un **email automatique**.  
6. 🔹 Le médecin accède à un **dashboard** avec statistiques et **prédictions IA** sur les 30 prochains jours.  

---

## 🏗️ Stack Technique
- **Frontend** : React.js + CSS simple (UI intuitive)  
- **Backend** : Flask (Python)  
- **Base de données** : MySQL (XAMPP)  
- **IA & NLP** :  
  - **Chatbot médical** entraîné sur un fichier texte (formation médicale)  
  - **Recommandation de médecins** (ville + spécialité)  
  - **Prédiction des rendez-vous** avec Prophet (séries temporelles)  
- **Emailing & Sécurité** :  
  - Envoi d’OTP par email pour vérification  
  - Envoi automatique de mails lors de confirmation/refus des rendez-vous  
