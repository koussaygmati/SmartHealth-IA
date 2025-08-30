import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { useNavigate } from "react-router-dom";
import api from '../api';
import './DoctorAppointments.css'; // Réutilisation du style violet/noir

export default function PredictionChart() {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:5000/api/prediction")
      .then((res) => {
        if (!res.ok) throw new Error("Erreur lors du chargement des données");
        return res.json();
      })
      .then((json) => {
        const chartData = json.map((item) => ({
          date: item.ds,
          predictedAppointments: Math.round(item.yhat), // arrondi propre
        }));
        setData(chartData);
      })
      .catch((err) => {
        console.error("Erreur récupération prediction :", err);
        setError("Impossible de récupérer les prédictions.");
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="appointments-container">
      <header className="header-buttons">
        <button onClick={() => navigate('/availability')} className="btn nav-btn">Disponibilités</button>
        <button onClick={() => navigate('/doctorAppointments')} className="btn nav-btn">Mes Rendez-vous</button>
        <button onClick={handleLogout} className="btn nav-btn logout-btn">Déconnexion</button>
      </header>

      <h2>Prévision des Rendez-vous (30 prochains jours)</h2>

      {error ? (
        <p className="error">{error}</p>
      ) : data.length === 0 ? (
        <p className="loading">Chargement des prévisions...</p>
      ) : (
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={data} margin={{ top: 10, right: 30, bottom: 10, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
            <XAxis dataKey="date" stroke="#9c7fff" />
            <YAxis allowDecimals={false} stroke="#9c7fff" />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="predictedAppointments"
              stroke="#a084ff"
              strokeWidth={3}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
