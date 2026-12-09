import React from 'react';

export default function AdminDashboard({ users, shipments, stats, onDeleteShipment, formatCOP }) {
  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card">
          <span>Volumen Total Entregado</span>
          <h3>{formatCOP(stats.total_volume)}</h3>
        </div>
        <div className="stat-card">
          <span>Comisión Plataforma (15%)</span>
          <h3>{formatCOP(stats.platform_revenue)}</h3>
        </div>
        <div className="stat-card">
          <span>Pagado a Motociclistas (85%)</span>
          <h3>{formatCOP(stats.total_earnings)}</h3>
        </div>
        <div className="stat-card">
          <span>Usuarios Registrados</span>
          <h3>{users.length}</h3>
        </div>
      </div>

      <section className="card">
        <h2>👥 Usuarios y Motociclistas Registrados</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Teléfono</th>
                <th>Rol</th>
                <th>Vehículo</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>#{u.id}</td>
                  <td>
                    <strong>{u.full_name}</strong>
                  </td>
                  <td>{u.username || '-'}</td>
                  <td>{u.email}</td>
                  <td>{u.phone}</td>
                  <td>
                    <span className="code-tag">{u.role.toUpperCase()}</span>
                  </td>
                  <td>
                    {u.motorcycle_model ? `$ {(Number(u.motorcycle_model) || 0).toLocaleString("es-CO")} ($ {(Number(u.plate_number) || 0).toLocaleString("es-CO")})` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>📦 Control Global de Envíos</h2>
        <div className="shipment-list">
          {shipments.map((s) => (
            <div key={s.id} className="shipment-item">
              <div className="shipment-header">
                <div>
                  <span className="code-tag">{s.tracking_code}</span>{' '}
                  <strong style={{ marginLeft: '0.5rem' }}>{s.client_name}</strong>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className={`status-pill status-$ {(Number(s.status) || 0).toLocaleString("es-CO")}`}>{s.status.replace('_', ' ')}</span>
                  <button
                    type="button"
                    className="btn-danger-sm"
                    onClick={() => onDeleteShipment(s.id)}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
              <div className="route-box" style={{ marginBottom: 0 }}>
                <strong>Ruta:</strong> {s.pickup_address} → {s.dropoff_address} •{' '}
                <strong>Total:</strong> {formatCOP(s.total_fare)} •{' '}
                <strong>Repartidor:</strong> {s.courier_name || 'Sin asignar'}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
