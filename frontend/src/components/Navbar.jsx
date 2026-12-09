import React from 'react';

export default function Navbar({
  user,
  activeTab,
  setActiveTab,
  activeCount,
  theme,
  toggleTheme,
  onLogout,
}) {
  const roleLabel =
    user.role === 'admin'
      ? '👑 Admin'
      : user.role === 'repartidor'
      ? '🏍️ Repartidor'
      : '📦 Cliente';

  return (
    <header className="navbar">
      <div className="brand">
        <img src="/logo.png" alt="Logo EnvíoEasy" className="brand-logo" />
        <div>
          <h1>EnvíoEasy</h1>
          <span>Conectamos personas, empresas y domicilarios</span>
        </div>
      </div>

      <nav className="nav-tabs">
        {user.role === 'admin' && (
          <button
            className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            Panel Admin
          </button>
        )}

        {(user.role === 'cliente' || user.role === 'comercio' || user.role === 'admin') && (
          <button
            className={`tab-btn ${activeTab === 'cliente' ? 'active' : ''}`}
            onClick={() => setActiveTab('cliente')}
          >
            Solicitar Envío
          </button>
        )}

        <button
          className={`tab-btn ${activeTab === 'rastreo' ? 'active' : ''}`}
          onClick={() => setActiveTab('rastreo')}
        >
          Rastreo en Vivo ({activeCount})
        </button>

        {(user.role === 'repartidor' || user.role === 'admin') && (
          <button
            className={`tab-btn ${activeTab === 'repartidor' ? 'active' : ''}`}
            onClick={() => setActiveTab('repartidor')}
          >
            Panel Repartidor
          </button>
        )}
      </nav>

      <div className="nav-actions">
        <span className="live-indicator"><span className="live-dot"></span>Operación Activa</span>
        <div className="user-chip">
          <span>{roleLabel}:</span>
          <strong>{user.username || user.full_name}</strong>
        </div>

        <button type="button" className="theme-btn" onClick={toggleTheme}>
          {theme === 'dark' ? '☀️ Claro' : '🌙 Oscuro'}
        </button>

        <button type="button" className="logout-btn" onClick={onLogout}>
          Salir
        </button>
      </div>
    </header>
  );
}
