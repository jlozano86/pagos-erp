import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Dashboard from './Dashboard';
import GestionClientes from './GestionClientes';
import GestionPrestamos from './GestionPrestamos';
import './App.css';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
          />
          <Route
              path="/clientes"
              element={
                <PrivateRoute>
                  <GestionClientes />
                </PrivateRoute>
              }
          />
          <Route
              path="/prestamos"
              element={
                <PrivateRoute>
                  <GestionPrestamos />
                </PrivateRoute>
              }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
  );
}

export default App;