import React, { useState, useEffect } from 'react'; 
import { useNavigate } from 'react-router-dom';
import api from '../api';  // axios configuré avec baseURL http://localhost:5000
import './Appointments.css';

function Appointments() {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [errorDoctors, setErrorDoctors] = useState(null);
  const [errorBooking, setErrorBooking] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setLoadingDoctors(true);
    api.get('/api/doctor/list')
      .then(res => {
        const filteredDoctors = res.data.filter(doc => doc.id != null);
        setDoctors(filteredDoctors);
      })
      .catch(() => setErrorDoctors("Erreur lors du chargement des médecins."))
      .finally(() => setLoadingDoctors(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorBooking(null);

    const userStr = localStorage.getItem('user');
    const user_id = userStr ? JSON.parse(userStr).id : null;

    if (!doctorId || !date || !time || !user_id) {
      setErrorBooking("Veuillez remplir tous les champs.");
      return;
    }

    try {
      // Vérifier la disponibilité
      const checkRes = await api.post('/api/appointment/doctor/appointments/check', {
        doctor_id: doctorId,
        appointment_date: date,
        appointment_time: time
      });

      if (!checkRes.data.available) {
        setErrorBooking("Ce créneau est déjà pris.");
        return;
      }

      // Créer le rendez-vous (changer keys ici)
      await api.post('/api/appointment/appointments', {
        user_id,
        doctor_id: doctorId,
        date,
        time
      });

      alert("Rendez-vous réservé !");
      setDate('');
      setTime('');
      setDoctorId('');
    } catch (err) {
      console.error(err);
      setErrorBooking(err.response?.data?.msg || "Erreur lors de la réservation.");
    }
  };

  return (
    <div className="appointments-container">
      <h2>Prendre un rendez-vous</h2>

      {loadingDoctors && <p>Chargement des médecins...</p>}
      {errorDoctors && <p className="error">{errorDoctors}</p>}

      <form onSubmit={handleSubmit} className="appointment-form">
        <label>Médecin :</label>
        <select value={doctorId} onChange={e => setDoctorId(e.target.value)} required>
          <option value="">-- Choisir un médecin --</option>
          {doctors.map(doc => (
            <option key={doc.id} value={doc.id}>
              {doc.nom} {doc.prenom} ({doc.specialite} - {doc.ville})
            </option>
          ))}
        </select>

        <label>Date :</label>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} required />

        <label>Heure :</label>
        <input type="time" value={time} onChange={e => setTime(e.target.value)} required />

        {errorBooking && <p className="error">{errorBooking}</p>}

        <button type="submit" className="btn-reserver">Réserver</button>
      </form>

      <button className="btn-menu" onClick={() => navigate('/dashboard')}>Retour au menu</button>
    </div>
  );
}

export default Appointments;
