import React, { useState } from 'react';
import axios from 'axios';

function DoctorRecommendation({ age, ville, speciality }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post('http://localhost:5000/api/recommendation', {
        age,
        ville,
        speciality
      });
      setRecommendations(res.data.recommendations);
    } catch (err) {
      setError("Erreur lors de la récupération des recommandations");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={getRecommendations}>Voir médecins recommandés</button>

      {loading && <p>Chargement...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <ul>
        {recommendations.map(doc => (
          <li key={doc.id}>
            {doc.nom} {doc.prenom} - {doc.ville} - {doc.specialite}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default DoctorRecommendation;
