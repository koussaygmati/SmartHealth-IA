import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  // Styles intégrés
  const styles = {
    homeContainer: {
      position: 'relative',
      minHeight: '100vh',
      width: '100%',
      overflow: 'hidden',
      background: 'linear-gradient(-45deg, #2c3e50, #8e44ad, #3498db, #1abc9c)',
      backgroundSize: '400% 400%',
      animation: 'gradientBG 15s ease infinite',
      color: '#f5f5f5',
      fontFamily: "'Montserrat', sans-serif"
    },
    particlesBackground: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'url(\'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><circle cx="20" cy="20" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="80" cy="20" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="50" cy="50" r="1.5" fill="rgba(255,255,255,0.15)"/><circle cx="10" cy="80" r="1" fill="rgba(255,255,255,0.1)"/><circle cx="90" cy="80" r="1.5" fill="rgba(255,255,255,0.15)"/></svg>\')',
      backgroundSize: '100px 100px',
      opacity: 0.5
    },
    contentWrapper: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      padding: '2rem'
    },
    welcomeBox: {
      maxWidth: '800px',
      width: '100%',
      textAlign: 'center',
      padding: '3rem',
      opacity: 0,
      transform: 'translateY(20px)',
      transition: 'all 0.8s ease'
    },
    appTitle: {
      fontSize: '4rem',
      fontWeight: 700,
      marginBottom: '1rem',
      letterSpacing: '1px',
      animation: 'float 6s ease-in-out infinite'
    },
    aiHighlight: {
      color: '#e74c3c',
      fontWeight: 800
    },
    slogan: {
      fontSize: '2rem',
      fontWeight: 300,
      marginBottom: '2rem',
      letterSpacing: '0.5px'
    },
    description: {
      fontSize: '1.2rem',
      lineHeight: 1.8,
      marginBottom: '3rem',
      maxWidth: '700px',
      marginLeft: 'auto',
      marginRight: 'auto',
      fontWeight: 300
    },
    buttonGroup: {
      display: 'flex',
      justifyContent: 'center',
      gap: '2rem',
      marginTop: '2rem'
    },
    loginBtn: {
      padding: '1rem 2.5rem',
      border: 'none',
      borderRadius: '50px',
      fontSize: '1.1rem',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.4s ease',
      position: 'relative',
      overflow: 'hidden',
      backgroundColor: '#e74c3c',
      color: 'white',
      boxShadow: '0 5px 15px rgba(231, 76, 60, 0.4)'
    },
    signupBtn: {
      padding: '1rem 2.5rem',
      border: '2px solid white',
      borderRadius: '50px',
      fontSize: '1.1rem',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.4s ease',
      position: 'relative',
      overflow: 'hidden',
      backgroundColor: 'transparent',
      color: 'white'
    },
    btnText: {},
    btnIcon: {
      position: 'absolute',
      right: '20px',
      top: '50%',
      transform: 'translateY(-50%)',
      opacity: 0,
      transition: 'all 0.3s ease'
    },
    // Styles pour les animations
    globalStyles: `
      @keyframes gradientBG {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      @keyframes float {
        0% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
        100% { transform: translateY(0px); }
      }
      @keyframes pulse {
        0% { box-shadow: 0 0 0 0 rgba(142, 68, 173, 0.7); }
        70% { box-shadow: 0 0 0 15px rgba(142, 68, 173, 0); }
        100% { box-shadow: 0 0 0 0 rgba(142, 68, 173, 0); }
      }
      .fade-in {
        opacity: 1;
        transform: translateY(0);
      }
      .pulse-hover:hover {
        animation: pulse 1.5s infinite;
        transform: translateY(-3px);
      }
      .slide-hover:hover {
        padding-right: 3.5rem;
        background-color: rgba(255, 255, 255, 0.1);
      }
      .slide-hover:hover .btn-icon {
        opacity: 1;
        right: 15px;
      }
      @media (max-width: 768px) {
        .app-title {
          font-size: 3rem;
        }
        .slogan {
          font-size: 1.5rem;
        }
        .button-group {
          flex-direction: column;
          gap: 1rem;
        }
        .login-btn, .signup-btn {
          width: 100%;
        }
      }
    `
  };

  useEffect(() => {
    // Effet d'apparition progressive au chargement
    const elements = document.querySelectorAll('.fade-in');
    elements.forEach((el, index) => {
      setTimeout(() => {
        el.style.opacity = 1;
        el.style.transform = 'translateY(0)';
      }, 200 * index);
    });

    // Injection des styles globaux
    const styleElement = document.createElement('style');
    styleElement.innerHTML = styles.globalStyles;
    document.head.appendChild(styleElement);

    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  return (
    <div style={styles.homeContainer}>
      <div style={styles.particlesBackground}></div>
      
      <div style={styles.contentWrapper}>
        <div className="welcome-box fade-in" style={styles.welcomeBox}>
          <h1 style={styles.appTitle}>SmartHealth<span style={styles.aiHighlight}>AI</span></h1>
          <h2 style={styles.slogan}>L'innovation médicale à portée de main</h2>
          <p style={styles.description}>
            Une révolution dans le suivi de santé personnel. Algorithmes intelligents, 
            analyses prédictives et interface intuitive pour des soins adaptés à votre profil unique.
          </p>
          
          <div style={styles.buttonGroup}>
            <button 
              className="login-btn pulse-hover"
              style={styles.loginBtn}
              onClick={() => navigate('/login')}
            >
              Connexion
            </button>
            <button 
              className="signup-btn slide-hover"
              style={styles.signupBtn}
              onClick={() => navigate('/register')}
            >
              <span style={styles.btnText}>Inscription</span>
              <span className="btn-icon" style={styles.btnIcon}>→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;