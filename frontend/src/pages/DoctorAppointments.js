import React, { useEffect, useState, useCallback } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';  // pour navigation
import './DoctorAppointments.css';

function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const userStr = localStorage.getItem('user');
  const doctorId = userStr ? JSON.parse(userStr).id : null;

  const navigate = useNavigate();

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/doctor/appointments', {
        params: { doctor_id: doctorId }
      });
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError("Erreur lors du chargement des rendez-vous");
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    if (!doctorId) {
      setError("Non connecté. Veuillez vous connecter.");
      setAppointments([]);
      setLoading(false);
      return;
    }
    fetchAppointments();
  }, [doctorId, fetchAppointments]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/api/doctor/appointments/${id}/status`, { status, doctor_id: doctorId });
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.msg || "Erreur lors de la mise à jour");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login'); // ou autre page de login
  };

  if (loading) return <p className="loading">Chargement des rendez-vous...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="appointments-container">
      <header className="header-buttons">
        <button onClick={() => navigate('/prediction')} className="btn nav-btn">Voir Prédictions</button>
        <button onClick={() => navigate('/availability')} className="btn nav-btn">Mes Disponibilités</button>
        <button onClick={handleLogout} className="btn nav-btn logout-btn">Déconnexion</button>
      </header>

      <h2>Demandes de Rendez-vous</h2>

      {!doctorId ? (
        <p>Vous n’êtes pas connecté en tant que docteur.</p>
      ) : appointments.length === 0 ? (
        <p>Aucune demande en attente.</p>
      ) : (
        <table className="appointments-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Date</th>
              <th>Heure</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map(app => (
              <tr key={app.id}>
                <td>{app.patient_nom} {app.patient_prenom}</td>
                <td>{app.appointment_date}</td>
                <td>{app.appointment_time}</td>
                <td className={`status ${app.status}`}>{app.status}</td>
                <td>
                  {app.status === 'pending' ? (
                    <>
                      <button className="btn confirm" onClick={() => updateStatus(app.id, 'confirmed')}>
                        Confirmer
                      </button>
                      <button className="btn refuse" onClick={() => updateStatus(app.id, 'cancelled')}>
                        Refuser
                      </button>
                    </>
                  ) : (
                    <em>Aucune action</em>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default DoctorAppointments;
