import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [identifiant, setIdentifiant] = useState('');
  const [motdepasse, setMotdepasse] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Styles inline
  const styles = {
    loginContainer: {
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      background: 'linear-gradient(135deg, #6e45e2 0%, #2d0b59 100%)',
      fontFamily: "'Segoe UI', Roboto, sans-serif",
      padding: '20px'
    },
    contentWrapper: {
      width: '100%',
      maxWidth: '400px'
    },
    loginHeader: {
      textAlign: 'center',
      marginBottom: '2rem',
      opacity: 0,
      transform: 'translateY(-20px)'
    },
    appTitle: {
      fontSize: '2rem',
      fontWeight: '700',
      color: 'white',
      marginBottom: '0.5rem'
    },
    aiHighlight: {
      color: '#b388ff'
    },
    slogan: {
      fontSize: '1rem',
      color: 'rgba(255, 255, 255, 0.85)'
    },
    loginCard: {
      background: 'white',
      borderRadius: '10px',
      padding: '2rem',
      boxShadow: '0 5px 20px rgba(0, 0, 0, 0.15)',
      opacity: 0,
      transform: 'translateY(20px)'
    },
    loginTitle: {
      fontSize: '1.5rem',
      color: '#333',
      marginBottom: '1.5rem',
      textAlign: 'center',
      fontWeight: '600'
    },
    errorMessage: {
      backgroundColor: '#ffebee',
      color: '#d32f2f',
      padding: '0.8rem',
      borderRadius: '6px',
      marginBottom: '1.2rem',
      fontSize: '0.9rem',
      textAlign: 'center'
    },
    loginForm: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem'
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem'
    },
    inputLabel: {
      fontSize: '0.95rem',
      color: '#555',
      fontWeight: '500'
    },
    inputField: {
      padding: '0.8rem 1rem',
      border: '1px solid #ddd',
      borderRadius: '6px',
      fontSize: '1rem',
      backgroundColor: '#f8f8f8',
      width: '100%',
      boxSizing: 'border-box'
    },
    loginButton: {
      background: 'linear-gradient(90deg, #7c4dff 0%, #6e45e2 100%)',
      color: 'white',
      border: 'none',
      padding: '1rem',
      borderRadius: '6px',
      fontSize: '1rem',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '0.5rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    btnText: {
      letterSpacing: '0.5px'
    },
    btnIcon: {
      fontSize: '1.2rem'
    }
  };

  useEffect(() => {
    const elements = document.querySelectorAll('.fade-in');
    elements.forEach((el, index) => {
      setTimeout(() => {
        el.style.opacity = 1;
        el.style.transform = 'translateY(0)';
      }, 100 * index);
    });
  }, []);

  const handleLogin = async e => {
    e.preventDefault();
    setError('');

    try {
      const res = await api.post('/api/auth/login', { identifiant, motdepasse });
      const user = res.data.user;

      if (!user || !user.id) {
        setError("Réponse invalide du serveur. Veuillez réessayer.");
        return;
      }

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('user_id', user.id);
      if (res.data.token) {
        localStorage.setItem('token', res.data.token);
      }

      console.log("Connexion réussie :", user);

      if (user.role === 'user') {
        navigate('/dashboard');
      } else if (user.role === 'doctor') {
        navigate('/doctorappointments');
      } else {
        setError("Rôle inconnu. Contactez l'administrateur.");
        localStorage.clear();
      }

    } catch (err) {
      setError(err.response?.data?.msg || "Erreur de connexion. Vérifiez vos identifiants.");
      localStorage.removeItem('user');
      localStorage.removeItem('user_id');
    }
  };

  return (
    <div style={styles.loginContainer}>
      <div style={styles.contentWrapper}>
        <div className="login-header fade-in" style={styles.loginHeader}>
          <h1 style={styles.appTitle}>SmartHealth<span style={styles.aiHighlight}>AI</span></h1>
          <p style={styles.slogan}>Accédez à votre espace sécurisé</p>
        </div>
        
        <div className="login-card fade-in" style={styles.loginCard}>
          <h2 style={styles.loginTitle}>Connexion</h2>
          
          {error && <div style={styles.errorMessage}>{error}</div>}
          
          <form onSubmit={handleLogin} style={styles.loginForm}>
            <div style={styles.inputGroup}>
              <label htmlFor="identifiant" style={styles.inputLabel}>Identifiant</label>
              <input
                id="identifiant"
                type="text"
                value={identifiant}
                onChange={e => setIdentifiant(e.target.value)}
                style={styles.inputField}
                placeholder="CIN ou téléphone"
                required
              />
            </div>
            
            <div style={styles.inputGroup}>
              <label htmlFor="motdepasse" style={styles.inputLabel}>Mot de passe</label>
              <input
                id="motdepasse"
                type="password"
                value={motdepasse}
                onChange={e => setMotdepasse(e.target.value)}
                style={styles.inputField}
                placeholder="••••••••"
                required
              />
            </div>
            
            <button type="submit" style={styles.loginButton}>
              <span style={styles.btnText}>Se connecter</span>
              <span style={styles.btnIcon}>→</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;