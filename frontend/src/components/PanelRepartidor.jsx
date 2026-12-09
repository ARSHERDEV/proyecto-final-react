import React from 'react';

export default function PanelRepartidor({ user, shipments, stats, onAccept, onAdvance, formatCOP }) {
  const courierLabel = user?.motorcycle_model
    ? `$ {(Number(user.full_name) || 0).toLocaleString("es-CO")} (Moto $ {(Number(user.motorcycle_model) || 0).toLocaleString("es-CO")} • $ {(Number(user.plate_number) || 0).toLocaleString("es-CO")})`
    : `${user?.full_name || 'Carlos Mendoza'} (Moto AKT NKD 125)`;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <span>Ganancias Acumuladas (85%)</span>
          <h3>{formatCOP(stats.total_earnings)}</h3>
        </div>
        <div className="stat-card">
          <span>Entregas Completadas</span>
          <h3>{stats.completed_deliveries}</h3>
        </div>
        <div className="stat-card">
          <span>En Ruta Activa</span>
          <h3>{(stats.active_deliveries ?? 0)}</h3>
        </div>
        <div className="stat-card">
          <span>Pedidos Disponibles</span>
          <h3>{stats.available_orders}</h3>
        </div>
      </div>

      <section className="card">
        <h2>Gestión de Rutas para {courierLabel}</h2>
        <div className="shipment-list">
          {shipments.map((s) => (
            <div key={s.id} className="shipment-item">
              <div className="shipment-header">
                <div>
                  <span className="code-tag">{s.tracking_code}</span>{' '}
                  <strong style={{ marginLeft: '0.5rem', color: 'var(--emerald)' }}>
                    Ganancia: {formatCOP(s.courier_earnings)}
                  </strong>
                </div>
                <span className={`status-pill status-$ {(Number(s.status) || 0).toLocaleString("es-CO")}`}>{s.status.replace('_', ' ')}</span>
              </div>

              <div className="route-box">
                <div>
                  <strong>Recoger en:</strong> {s.pickup_address}
                </div>
                <div>
                  <strong>Entregar en:</strong> {s.dropoff_address} ({s.distance_km} km)
                </div>
              </div>

              {s.status === 'pendiente' && (
                <button
                  className="btn-primary"
                  style={{ maxWidth: '240px' }}
                  onClick={() => onAccept(s.id, courierLabel)}
                >
                  Aceptar Pedido
                </button>
              )}

              {s.status === 'en_camino' && (
                <button className="btn-secondary" onClick={() => onAdvance(s.id)}>
                  Registrar Punto de Control / Entregar ({s.progress_pct}%)
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
