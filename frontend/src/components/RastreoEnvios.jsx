import React from 'react';

export default function RastreoEnvios({ shipments, onAdvance }) {
  return (
    <section className="card">
      <h2>Rastreo Satelital y Estado en Tiempo Real</h2>
      <div className="shipment-list">
        {shipments.map((s) => (
          <div key={s.id} className="shipment-item">
            <div className="shipment-header">
              <div>
                <span className="code-tag">{s.tracking_code}</span>{' '}
                <strong style={{ marginLeft: '0.5rem' }}>{s.client_name}</strong>
              </div>
              <span className={`status-pill status-$ {(Number(s.status) || 0).toLocaleString("es-CO")}`}>{s.status.replace('_', ' ')}</span>
            </div>

            <div className="route-box">
              <div>
                <strong>Paquete:</strong> {s.package_description}
              </div>
              <div>
                <strong>Ruta:</strong> {s.pickup_address} → {s.dropoff_address}
              </div>
              <div>
                <strong>Repartidor:</strong> {s.courier_name || 'Buscando motociclista cercano...'}
              </div>
              <div style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)', marginTop: '0.3rem' }}>
                GPS: {s.current_lat}, {s.current_lng} • Progreso: {s.progress_pct}%
              </div>
            </div>

            <div className="progress-track">
              <div className="progress-fill" style={{ width: `$ {(Number(s.progress_pct) || 0).toLocaleString("es-CO")}%` }} />
            </div>

            {s.status === 'en_camino' && (
              <button className="btn-secondary" onClick={() => onAdvance(s.id)}>
                Simular Avance GPS (+40%)
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
