import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import './DoctorAppointments.css'; // même style pour garder l'harmonie

function DoctorAvailability() {
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const userStr = localStorage.getItem('user');
  const doctorId = userStr ? JSON.parse(userStr).id : null;

  const navigate = useNavigate();

  const handleAddAvailability = async (e) => {
    e.preventDefault();

    if (!date || !startTime || !endTime) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    if (startTime >= endTime) {
      alert("L'heure de début doit être avant l'heure de fin");
      return;
    }

    try {
      await api.post('/api/doctor/availabilities', {
        doctor_id: doctorId,
        date,
        start_time: startTime,
        end_time: endTime,
      });
      setSuccess("Disponibilité ajoutée !");
      setError(null);
      setDate('');
      setStartTime('');
      setEndTime('');
    } catch (err) {
      setSuccess(null);
      setError(err.response?.data?.msg || "Erreur lors de l'ajout de disponibilité");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="appointments-container">
      <header className="header-buttons">
        <button onClick={() => navigate('/prediction')} className="btn nav-btn">Voir Prédictions</button>
        <button onClick={() => navigate('/doctorAppointments')} className="btn nav-btn">Mes Rendez-vous</button>
        <button onClick={handleLogout} className="btn nav-btn logout-btn">Déconnexion</button>
      </header>

      <h2>Ajouter une Disponibilité</h2>

      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}

      <form className="availability-form" onSubmit={handleAddAvailability}>
        <label>
          Date:
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            required
          />
        </label>
        <label>
          Heure début:
          <input
            type="time"
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
            required
          />
        </label>
        <label>
          Heure fin:
          <input
            type="time"
            value={endTime}
            onChange={e => setEndTime(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="btn confirm">Ajouter</button>
      </form>
    </div>
  );
}

export default DoctorAvailability;
