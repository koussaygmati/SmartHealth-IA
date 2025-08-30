import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { FaRobot, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom"; // 👈 Ajout ici

export default function ChatbotAI() {
  const [messages, setMessages] = useState([
    { from: "bot", text: "Bonjour, je suis SmartClinic Bot. Posez-moi une question !" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate(); // 👈 Hook de navigation

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    if (!input.trim()) return;

    const userMsg = { from: "user", text: input };
    setMessages((msgs) => [...msgs, userMsg]);
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/chatbot", { message: input });
      const reply = res.data.response || "Je n’ai pas bien compris 😅";
      setMessages((msgs) => [...msgs, { from: "bot", text: reply }]);
    } catch (error) {
      setMessages((msgs) => [...msgs, { from: "bot", text: "Erreur serveur Hugging Face 😥" }]);
    }

    setLoading(false);
    setInput("");
  }

  useEffect(() => {
    const styleSheet = document.styleSheets[0];
    const keyframes = `
      @keyframes gradientBG {
        0% {background-position: 0% 50%;}
        50% {background-position: 100% 50%;}
        100% {background-position: 0% 50%;}
      }`;
    if (!Array.from(styleSheet.cssRules).some(rule => rule.name === "gradientBG")) {
      styleSheet.insertRule(keyframes, styleSheet.cssRules.length);
    }
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.chatbox}>
        <div style={styles.messages}>
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: m.from === "user" ? "flex-end" : "flex-start",
                margin: "8px 0",
              }}
            >
              <div
                style={{
                  ...styles.message,
                  backgroundColor: m.from === "user" ? "#007bff" : "#f1f0f0",
                  color: m.from === "user" ? "#fff" : "#000",
                }}
              >
                {m.from === "user" ? <FaUser style={styles.icon} /> : <FaRobot style={styles.icon} />}
                <span>{m.text}</span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div style={styles.inputBox}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && sendMessage()}
            placeholder="Écrivez un message..."
            style={styles.input}
            disabled={loading}
            autoFocus
          />
          <button onClick={sendMessage} style={styles.button} disabled={loading}>
            {loading ? "..." : "Envoyer"}
          </button>
        </div>

        {/* ✅ Bouton Retour */}
        <button style={styles.backButton} onClick={() => navigate("/dashboard")}>
          ⬅ Retour au menu
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    width: "100vw",
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #3a8dff,rgb(49, 10, 190),rgb(60, 4, 120))",
    backgroundSize: "400% 400%",
    animation: "gradientBG 15s ease infinite",
  },
  chatbox: {
    width: 420,
    height: 600,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 20,
    boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
    display: "flex",
    flexDirection: "column",
    padding: 24,
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    paddingRight: 8,
  },
  message: {
    maxWidth: "75%",
    padding: "12px 16px",
    borderRadius: 20,
    display: "flex",
    alignItems: "center",
    gap: 10,
    fontSize: 15,
    lineHeight: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },
  icon: {
    marginRight: 8,
    fontSize: 18,
    opacity: 0.75,
  },
  inputBox: {
    display: "flex",
    gap: 12,
    marginTop: 12,
  },
  input: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    border: "1.5px solid #ccc",
    fontSize: 16,
    outline: "none",
    transition: "border-color 0.3s ease",
  },
  button: {
    padding: "14px 22px",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: "600",
    fontSize: 16,
    transition: "background-color 0.3s ease",
  },
  backButton: {
    marginTop: 12,
    padding: "12px 16px",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    fontSize: 14,
    fontWeight: 500,
    alignSelf: "flex-start",
  },
};
