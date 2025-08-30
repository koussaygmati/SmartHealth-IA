import React, { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

function VerifyOtp() {
  const [cin, setCin] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const navigate = useNavigate();

  // Styles identiques à Login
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
    successMessage: {
      backgroundColor: '#e8f5e9',
      color: '#2e7d32',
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
    },
    resendSection: {
      textAlign: 'center',
      marginTop: '1rem'
    },
    helpText: {
      color: '#666',
      fontSize: '0.9rem'
    },
    resendButton: {
      background: 'none',
      border: 'none',
      color: '#7c4dff',
      cursor: 'pointer',
      fontWeight: '600',
      padding: '0',
      textDecoration: 'underline'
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

  useEffect(() => {
    let timer;
    if (resendDisabled && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0) {
      setResendDisabled(false);
      setCountdown(60);
    }
    return () => clearTimeout(timer);
  }, [resendDisabled, countdown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await api.post('/api/auth/confirm_otp', { cin, code });
      setMessage(res.data.msg);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.msg || "Erreur de vérification");
    }
  };

  const handleResendCode = async () => {
    if (!cin) {
      setError("Veuillez entrer votre CIN avant de renvoyer le code.");
      return;
    }
    setError('');
    setMessage('');
    try {
      const res = await api.post('/api/auth/resend_otp', { cin });
      setMessage(res.data.msg || "Un nouveau code a été envoyé");
      setResendDisabled(true);
    } catch (err) {
      setError(err.response?.data?.msg || "Erreur lors de l'envoi du code");
    }
  };

  return (
    <div style={styles.loginContainer}>
      <div style={styles.contentWrapper}>
        <div className="verify-header fade-in" style={styles.loginHeader}>
          <h1 style={styles.appTitle}>SmartHealth<span style={styles.aiHighlight}>AI</span></h1>
          <p style={styles.slogan}>Vérification du compte</p>
        </div>

        <div className="login-card fade-in" style={styles.loginCard}>
          <h2 style={styles.loginTitle}>Vérification OTP</h2>

          <form onSubmit={handleVerify} style={styles.loginForm}>
            {error && <div style={styles.errorMessage}>{error}</div>}
            {message && <div style={styles.successMessage}>{message}</div>}

            <div className="input-group fade-in" style={styles.inputGroup}>
              <label htmlFor="cin" style={styles.inputLabel}>Numéro CIN</label>
              <input
                id="cin"
                type="text"
                value={cin}
                onChange={e => setCin(e.target.value)}
                style={styles.inputField}
                placeholder="Entrez votre CIN"
                required
                maxLength={8}
              />
            </div>

            <div className="input-group fade-in" style={styles.inputGroup}>
              <label htmlFor="code" style={styles.inputLabel}>Code OTP</label>
              <input
                id="code"
                type="text"
                value={code}
                onChange={e => setCode(e.target.value)}
                style={styles.inputField}
                placeholder="Entrez le code à 6 chiffres"
                required
                maxLength={6}
              />
            </div>

            <button 
              type="submit" 
              style={{ 
                ...styles.loginButton,
                opacity: resendDisabled ? 0.7 : 1 
              }} 
              disabled={resendDisabled}
            >
              <span style={styles.btnText}>Vérifier</span>
              <span style={styles.btnIcon}>→</span>
            </button>

            <div className="resend-section fade-in" style={styles.resendSection}>
              <p style={styles.helpText}>
                Vous n'avez pas reçu de code?&nbsp;
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={resendDisabled}
                  style={styles.resendButton}
                >
                  {resendDisabled ? `Renvoyer (${countdown}s)` : 'Renvoyer le code'}
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default VerifyOtp;