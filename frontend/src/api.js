import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000", // Assure-toi que Flask tourne bien sur ce port
  headers: {
    "Content-Type": "application/json"
  }
});

// Aucun intercepteur de token => simplifié pour une app sans authentification
export default api;
