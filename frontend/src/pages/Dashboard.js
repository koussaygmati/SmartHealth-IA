import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import './Dashboard.css';

function Dashboard() {
  const [user, setUser] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecom, setLoadingRecom] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;

    if (!parsedUser) {
      navigate('/login');
      return;
    }

    api.get(`/api/auth/me?user_id=${parsedUser.id}&role=${parsedUser.role}`)
      .then(res => {
        if (res.data.role !== 'user') {
          navigate('/doctorappointments');
        } else {
          setUser(res.data);
          fetchRecommendations(res.data);
        }
      })
      .catch(err => {
        console.error(err);
        setError("Session expirée. Veuillez vous reconnecter.");
        navigate('/login');
      });
  }, [navigate]);

  const fetchRecommendations = (userData) => {
    setLoadingRecom(true);
    api.post('/api/recommendation', {
      age: userData.age,
      ville: userData.ville,
      speciality: ""
    })
      .then(res => {
        setRecommendations(res.data.recommendations || []);
      })
      .catch(() => {
        setError("Erreur lors du chargement des recommandations.");
      })
      .finally(() => {
        setLoadingRecom(false);
      });
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (error) return <div className="error-message">{error}</div>;
  if (!user) return <div className="loading-message">Chargement...</div>;

  return (
    <div className="dashboard-compact-background">
      <div className="dashboard-card">
        <h2>👋 Bienvenue, {user.nom} {user.prenom}</h2>
        <div className="dashboard-grid">
          <div className="user-box">
            <h3>👤 Vos Informations</h3>
            <p><strong>CIN :</strong> {user.cin}</p>
            <p><strong>Âge :</strong> {user.age} ans</p>
            <p><strong>Genre :</strong> {user.genre}</p>
            <p><strong>Ville :</strong> {user.ville}</p>
            <p><strong>Téléphone :</strong> {user.telephone}</p>
          </div>

          <div className="recom-box">
            <h3>💡 Médecins recommandés</h3>
            {loadingRecom ? <p>Chargement...</p> : (
              <ul>
                {recommendations.map((doc, index) => (
                  <li key={index}>
                    <strong>{doc.nom} {doc.prenom}</strong> <br />
                    📍 {doc.ville} | 🩺 {doc.specialite}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="button-group">
          <button onClick={() => navigate('/appointments')}>📅 Prendre RDV</button>
          <button onClick={() => navigate('/chatbot')}>🤖 Chatbot</button>
          <button className="btn-logout" onClick={handleLogout}>🚪 Déconnexion</button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
