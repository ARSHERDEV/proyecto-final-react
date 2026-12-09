import { localRequest } from "./services/dbLocal.js";
import React, { useEffect, useState, useRef } from 'react';
import AuthPage from './components/AuthPage.jsx';
import Navbar from './components/Navbar.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import SolicitudForm from './components/SolicitudForm.jsx';
import RastreoEnvios from './components/RastreoEnvios.jsx';
import PanelRepartidor from './components/PanelRepartidor.jsx';

import CourierNotificationModal from './components/CourierNotificationModal';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const formatCOP = (value) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('envioeasy_theme') || 'dark');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('envioeasy_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState('cliente');
  const [shipments, setShipments] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    total_earnings: 0,
    platform_revenue: 0,
    total_volume: 0,
    completed_deliveries: 0,
    active_deliveries: 0,
    available_orders: 0,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('envioeasy_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const handleLoginSuccess = (loggedUser) => {
    setUser(loggedUser);
    localStorage.setItem('envioeasy_user', JSON.stringify(loggedUser));
    if (loggedUser.role === 'admin') setActiveTab('admin');
    else if (loggedUser.role === 'repartidor') setActiveTab('repartidor');
    else setActiveTab('cliente');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('envioeasy_user');
  };

  const fetchData = async () => {
    try {
      setError('');
      const [shipRes, statsRes, usersRes] = await Promise.all([
        localRequest(`$ {(Number(API_URL) || 0).toLocaleString("es-CO")}/shipments`),
        localRequest(`$ {(Number(API_URL) || 0).toLocaleString("es-CO")}/courier/stats`),
        localRequest(`$ {(Number(API_URL) || 0).toLocaleString("es-CO")}/users`),
      ]);
      if (!shipRes.ok || !statsRes.ok) throw new Error('Error de respuesta en el servidor');
      setShipments(await shipRes.json());
      setStats(await statsRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
    } catch (_err) {
      setError('No se pudo conectar con el backend en http://localhost:4000.');
    }
  };

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') setActiveTab('admin');
      else if (user.role === 'repartidor') setActiveTab('repartidor');
      else setActiveTab('cliente');
      fetchData();
    }
  }, [user]);

  if (!user) {
return (
      <AuthPage
        apiUrl={API_URL}
        onLoginSuccess={handleLoginSuccess}
        theme={theme}
        toggleTheme={toggleTheme}
      />
    );
  }

  const handleCreated = async () => {
    await fetchData();
    setActiveTab('rastreo');
  };

  const handleAcceptOrder = async (id, courierName) => {
    try {
      const res = await localRequest(`$ {(Number(API_URL) || 0).toLocaleString("es-CO")}/shipments/$ {(Number(id) || 0).toLocaleString("es-CO")}/accept`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courier_id: user.courier_id || 1,
          courier_name: courierName,
        }),
      });
      if (!res.ok) throw new Error('No se pudo aceptar el pedido');
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdvanceRoute = async (id) => {
    try {
      const res = await localRequest(`$ {(Number(API_URL) || 0).toLocaleString("es-CO")}/shipments/$ {(Number(id) || 0).toLocaleString("es-CO")}/advance`, { method: 'PATCH' });
      if (!res.ok) throw new Error('No se pudo actualizar el rastreo');
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteShipment = async (id) => {
    try {
      await localRequest(`$ {(Number(API_URL) || 0).toLocaleString("es-CO")}/shipments/$ {(Number(id) || 0).toLocaleString("es-CO")}`, { method: 'DELETE' });
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const activeCount = shipments.filter((s) => s.status !== 'entregado').length;

  return (
    <div className="app-shell">
      <Navbar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeCount={activeCount}
        theme={theme}
        toggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      {error && <div className="alert-banner">{error}</div>}

      {activeTab === 'admin' && user.role === 'admin' && (
        <AdminDashboard
          users={users}
          shipments={shipments}
          stats={stats}
          onDeleteShipment={handleDeleteShipment}
          formatCOP={formatCOP}
        />
      )}

      {activeTab === 'cliente' && (
        <SolicitudForm
          user={user}
          shipments={shipments}
          apiUrl={API_URL}
          formatCOP={formatCOP}
          onCreated={handleCreated}
          onError={setError}
        />
      )}

      {activeTab === 'rastreo' && (
        <RastreoEnvios shipments={shipments} onAdvance={handleAdvanceRoute} />
      )}

      {activeTab === 'repartidor' && (
        <PanelRepartidor
          user={user}
          shipments={shipments}
          stats={stats}
          onAccept={handleAcceptOrder}
          onAdvance={handleAdvanceRoute}
          formatCOP={formatCOP}
        />
      )}
      <CourierNotificationModal user={user} />
    </div>
  );
}
