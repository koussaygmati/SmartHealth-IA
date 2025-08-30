import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

function Register() {
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '', telephone: '', ville: '',
    age: '', cin: '', genre: '', motdepasse: '', motdepasse_confirm: ''
  });
  const navigate = useNavigate();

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
      maxWidth: '500px'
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
    loginForm: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1.5rem'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1rem',
      marginBottom: '1.5rem'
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
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%'
    },
    btnText: {
      letterSpacing: '0.5px'
    },
    btnIcon: {
      fontSize: '1.2rem'
    }
  };

  useEffect(() => {
    const formElements = document.querySelectorAll('.fade-in');
    formElements.forEach((el, index) => {
      setTimeout(() => {
        el.style.opacity = 1;
        el.style.transform = 'translateY(0)';
      }, 50 * index);
    });
  }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.motdepasse !== form.motdepasse_confirm) {
      alert("Les mots de passe ne correspondent pas");
      return;
    }

    try {
      const res = await api.post('/api/auth/register', form);
      alert(res.data.msg);
      navigate('/verify');
    } catch (err) {
      alert(err.response?.data?.msg || "Erreur !");
    }
  };

  return (
    <div style={styles.loginContainer}>
      <div style={styles.contentWrapper}>
        <div className="register-header fade-in" style={styles.loginHeader}>
          <h1 style={styles.appTitle}>SmartHealth<span style={styles.aiHighlight}>AI</span></h1>
          <p style={styles.slogan}>Créez votre compte professionnel</p>
        </div>

        <div className="login-card fade-in" style={styles.loginCard}>
          <h2 style={styles.loginTitle}>Inscription</h2>

          <form onSubmit={handleSubmit} style={styles.loginForm}>
            <div style={styles.formGrid}>
              {["nom", "prenom", "email", "telephone", "ville", "age", "cin", "genre", "motdepasse", "motdepasse_confirm"].map(field => (
                <div key={field} className="input-group fade-in" style={styles.inputGroup}>
                  <label htmlFor={field} style={styles.inputLabel}>
                    {field === "motdepasse_confirm"
                      ? "Confirmer mot de passe"
                      : field.charAt(0).toUpperCase() + field.slice(1)}
                  </label>
                  <input
                    id={field}
                    name={field}
                    placeholder={
                      field === 'genre' ? 'Homme/Femme'
                      : field === 'motdepasse_confirm' ? 'Re-saisir mot de passe'
                      : field.charAt(0).toUpperCase() + field.slice(1)
                    }
                    value={form[field]}
                    onChange={handleChange}
                    required
                    type={field.includes("motdepasse") ? "password" : (field === "email" ? "email" : "text")}
                    style={styles.inputField}
                  />
                </div>
              ))}
            </div>

            <button type="submit" style={styles.loginButton}>
              <span style={styles.btnText}>S'inscrire</span>
              <span style={styles.btnIcon}>→</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Register;
