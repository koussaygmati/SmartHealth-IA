import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Appointments from './pages/Appointments';
import DoctorAppointments from './pages/DoctorAppointments'; // page docteur
import DoctorAvailability from './pages/DoctorAvailability'; // nouvelle page disponibilités
import PredictionChart from './pages/PredictionChart';
import ProtectedRoute from './components/ProtectedRoute';
import ChatbotAI from './components/ChatbotAI';
import VerifyOtp from './pages/VerifyOtp';
import Home from './pages/Home';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* Routes accessibles uniquement aux utilisateurs connectés (role = 'user') */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/appointments"
          element={
            <ProtectedRoute allowedRoles={['user']}>
              <Appointments />
            </ProtectedRoute>
          }
        />

        {/* Routes accessibles uniquement aux docteurs (role = 'doctor') */}
        <Route
          path="/doctorAppointments"
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <DoctorAppointments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/availability"
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <DoctorAvailability />
            </ProtectedRoute>
          }
        />

        {/* Routes accessibles aux deux rôles */}
        <Route
          path="/prediction"
          element={
            <ProtectedRoute allowedRoles={['user', 'doctor']}>
              <PredictionChart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbot"
          element={
            <ProtectedRoute allowedRoles={['user', 'doctor']}>
              <ChatbotAI />
            </ProtectedRoute>
          }
        />

        {/* Route publique sans protection */}
        <Route path="/verify" element={<VerifyOtp />} />
      </Routes>
    </Router>
  );
}

export default App;
