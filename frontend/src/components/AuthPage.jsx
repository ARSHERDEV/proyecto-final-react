import { localRequest } from "../services/dbLocal.js";
import React, { useState } from 'react';

export default function AuthPage({ apiUrl, onLoginSuccess, theme, toggleTheme }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Estado exclusivo de Login
  const [loginData, setLoginData] = useState({
    identifier: '',
    password: '',
  });

  // Estado exclusivo de Registro (con rol y datos de motocicleta)
  const [regData, setRegData] = useState({
    full_name: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    role: 'cliente',
    motorcycle_model: '',
    plate_number: '',
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await localRequest(`$ {(Number(apiUrl) || 0).toLocaleString("es-CO")}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al iniciar sesión');
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await localRequest(`$ {(Number(apiUrl) || 0).toLocaleString("es-CO")}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al crear cuenta');
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillQuickLogin = (identifier, password) => {
    setError('');
    setLoginData({ identifier, password });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-topbar">
        <button type="button" className="theme-btn" onClick={toggleTheme}>
          {theme === 'dark' ? '☀️ Modo Claro' : '🌙 Modo Oscuro'}
        </button>
      </div>

      {mode === 'login' ? (
        /* VISTA 1: LOGIN COMPACTO Y RÁPIDO */
        <div className="login-card">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <img
              src="/logo.png"
              alt="Logo EnvíoEasy"
              className="brand-logo"
              style={{ width: "78px", height: "78px", margin: "0 auto 0.75rem", display: "block" }}
            />
            <h2 style={{ fontSize: '1.5rem' }}>Bienvenido a EnvíoEasy</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Ingresa con tu usuario o correo electrónico
            </p>
          </div>

          {error && <div className="alert-banner">{error}</div>}

          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label>Usuario o Correo Electrónico</label>
              <input
                type="text"
                required
                placeholder="Ej: Admin o tu correo"
                value={loginData.identifier}
                onChange={(e) => setLoginData({ ...loginData, identifier: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Contraseña</label>
              <div className="input-wrap">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPass(!showPass)}
                  title="Mostrar/ocultar contraseña"
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Verificando...' : 'Iniciar Sesión'}
            </button>
          </form>

          <div className="quick-fill-box">
            <span>Autocompletar cuenta de prueba (1 clic):</span>
            <div className="quick-pills">
              <button
                type="button"
                className="pill-btn"
                onClick={() => fillQuickLogin('Admin', '1234')}
              >
                👑 Admin (1234)
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() => fillQuickLogin('laura', '1234')}
              >
                📦 Cliente Laura
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() => fillQuickLogin('carlos', '1234')}
              >
                🏍️ Moto Carlos
              </button>
            </div>
          </div>

          <div className="auth-switch">
            ¿Aún no tienes cuenta?
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setError('');
                setMode('register');
              }}
            >
              Regístrate aquí
            </button>
          </div>
        </div>
      ) : (
        /* VISTA 2: REGISTRO CON SELECTOR DE ROL Y DATOS DE MOTOCICLETA */
        <div className="register-container">
          <aside className="register-aside">
            <div>
              <div
                style={{
                  display: 'inline-block',
                  padding: '0.35rem 0.75rem',
                  borderRadius: '999px',
                  background: 'rgba(255,255,255,0.2)',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  marginBottom: '1rem',
                }}
              >
                ENVÍOEASY • REGISTRO
              </div>
              <h2>
                {regData.role === 'repartidor'
                  ? 'Conduce tu moto y gana el 85% por envío'
                  : 'Envía paquetes en minutos por toda la ciudad'}
              </h2>
              <p>
                {regData.role === 'repartidor'
                  ? 'Registra tu motocicleta, elige las rutas que más te convengan y controla tus ganancias en tiempo real.'
                  : 'Conecta al instante con motociclistas verificados, tarifas justas y seguimiento GPS paso a paso.'}
              </p>

              <ul className="benefit-list">
                {regData.role === 'repartidor' ? (
                  <>
                    <li>✓ Pagos justos: 85% directo para el motociclista</li>
                    <li>✓ Sin horarios forzados ni penalizaciones</li>
                    <li>✓ Panel de rutas activas y resumen de ingresos</li>
                  </>
                ) : (
                  <>
                    <li>✓ Cotización transparente antes de pedir</li>
                    <li>✓ Seguimiento en vivo desde recogida hasta entrega</li>
                    <li>✓ Ideal para hogares, tiendas y emprendimientos</li>
                  </>
                )}
              </ul>
            </div>

            <div style={{ fontSize: '0.82rem', opacity: 0.85, marginTop: '2rem' }}>
              Área Metropolitana • Itagüí & Medellín
            </div>
          </aside>

          <div className="register-form-box">
            <h2 style={{ fontSize: '1.35rem', marginBottom: '0.3rem' }}>Crea tu cuenta nueva</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1rem' }}>
              Selecciona cómo vas a usar la plataforma:
            </p>

            {error && <div className="alert-banner">{error}</div>}

            <div className="role-selector">
              <button
                type="button"
                className={`role-card ${regData.role === 'cliente' ? 'selected' : ''}`}
                onClick={() => setRegData({ ...regData, role: 'cliente' })}
              >
                <strong>📦 Cliente / Comercio</strong>
                <small>Quiero solicitar envíos y rastrearlos</small>
              </button>

              <button
                type="button"
                className={`role-card ${regData.role === 'repartidor' ? 'selected' : ''}`}
                onClick={() => setRegData({ ...regData, role: 'repartidor' })}
              >
                <strong>🏍️ Repartidor en Moto</strong>
                <small>Quiero aceptar pedidos y generar ingresos</small>
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit}>
              <div className="two-cols">
                <div className="form-group">
                  <label>Nombre Completo o Negocio</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Cristian Arce"
                    value={regData.full_name}
                    onChange={(e) => setRegData({ ...regData, full_name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Nombre de Usuario</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: cristian_dev"
                    value={regData.username}
                    onChange={(e) => setRegData({ ...regData, username: e.target.value })}
                  />
                </div>
              </div>

              <div className="two-cols">
                <div className="form-group">
                  <label>Correo Electrónico</label>
                  <input
                    type="email"
                    required
                    placeholder="correo@ejemplo.com"
                    value={regData.email}
                    onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Teléfono Celular</label>
                  <input
                    type="tel"
                    required
                    placeholder="Ej: 30012347"
                    value={regData.phone}
                    onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                  />
                </div>
              </div>

              {regData.role === 'repartidor' && (
                <div className="moto-extra-box">
                  <h4>🏍️ Datos de tu Motocicleta (Requerido para repartidores)</h4>
                  <div className="two-cols">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Modelo / Cilindraje</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Yamaha FZ 150"
                        value={regData.motorcycle_model}
                        onChange={(e) => setRegData({ ...regData, motorcycle_model: e.target.value })}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Placa</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: XYZ-98F"
                        value={regData.plate_number}
                        onChange={(e) => setRegData({ ...regData, plate_number: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>Crea una Contraseña</label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 4 caracteres"
                  value={regData.password}
                  onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading
                  ? 'Creando cuenta...'
                  : regData.role === 'repartidor'
                  ? 'Registrarme como Motociclista'
                  : 'Crear Cuenta de Cliente'}
              </button>
            </form>

            <div className="auth-switch">
              ¿Ya tienes una cuenta?
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setError('');
                  setMode('login');
                }}
              >
                Inicia sesión aquí
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
