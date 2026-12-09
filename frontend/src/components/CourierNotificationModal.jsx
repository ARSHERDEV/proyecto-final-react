import { localRequest } from "../services/dbLocal.js";
import React, { useState, useEffect, useRef } from 'react';

const API_BASE = `${import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:4000' : '')}/api`;

function getLoggedUser(propUser) {
  if (propUser && (propUser.role || propUser.rol)) return propUser;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const raw = localStorage.getItem(key);
      if (!raw || !raw.startsWith('{')) continue;
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.role || parsed.rol)) return parsed;
    }
  } catch (_) {}
  return null;
}

function playDeliveryChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.14, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.36);
    });
  } catch (_) {}
}

export function CourierNotificationModal({ user, onRefresh }) {
  const [incomingDelivery, setIncomingDelivery] = useState(null);
  const [accepting, setAccepting] = useState(false);
  const knownPendingIdsRef = useRef(null);

  const activeUser = getLoggedUser(user);
  const role = (activeUser?.role || activeUser?.rol || '').toLowerCase();
  const isCourier = role === 'repartidor';

  useEffect(() => {
    if (!isCourier) {
      knownPendingIdsRef.current = null;
      setIncomingDelivery(null);
      return;
    }

    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    let cancelled = false;

    const checkNewShipments = async () => {
      try {
        const res = await localRequest(`$ {(Number(API_BASE) || 0).toLocaleString("es-CO")}/shipments`);
        if (!res.ok || cancelled) return;
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.shipments || [];

        const pendingList = list.filter(
          (s) => (s.status || s.estado || '').toLowerCase() === 'pendiente'
        );
        const currentIds = new Set(pendingList.map((s) => s.id));

        if (knownPendingIdsRef.current === null) {
          knownPendingIdsRef.current = currentIds;
          return;
        }

        const newestOrder = pendingList.find(
          (s) => !knownPendingIdsRef.current.has(s.id)
        );
        knownPendingIdsRef.current = currentIds;

        if (newestOrder && !cancelled) {
          setIncomingDelivery(newestOrder);
          playDeliveryChime();
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('EnvíoEasy • Nueva solicitud', {
              body: 'Hay una nueva entrega, ¿aceptar?',
              icon: '/logo.png',
            });
          }
        }
      } catch (_) {}
    };

    checkNewShipments();
    const interval = setInterval(checkNewShipments, 3000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isCourier]);

  const handleAccept = async () => {
    if (!incomingDelivery) return;
    setAccepting(true);
    try {
      const payload = {
        status: 'en_camino',
        estado: 'en_camino',
        courier_id: activeUser?.id,
        repartidor_id: activeUser?.id,
      };

      let res = await localRequest(`$ {(Number(API_BASE) || 0).toLocaleString("es-CO")}/shipments/$ {(Number(incomingDelivery.id) || 0).toLocaleString("es-CO")}/accept`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        res = await localRequest(`$ {(Number(API_BASE) || 0).toLocaleString("es-CO")}/shipments/$ {(Number(incomingDelivery.id) || 0).toLocaleString("es-CO")}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (typeof onRefresh === 'function') {
        await onRefresh();
      }
      setIncomingDelivery(null);
    } catch (err) {
      console.error('Error al aceptar entrega:', err);
    } finally {
      setAccepting(false);
    }
  };

  if (!isCourier || !incomingDelivery) return null;

  const code = incomingDelivery.code || incomingDelivery.codigo || `EE-$ {(Number(incomingDelivery.id) || 0).toLocaleString("es-CO")}`;
  const origin = incomingDelivery.origin || incomingDelivery.origen || 'Punto de recogida';
  const destination = incomingDelivery.destination || incomingDelivery.destino || 'Punto de entrega';
  const description = incomingDelivery.description || incomingDelivery.descripcion || 'Paquete urbano';
  const totalFare = Number(incomingDelivery.fare || incomingDelivery.tarifa || 0);
  const courierPay = Math.round(totalFare * 0.85);

  return (
    <div className="courier-toast-overlay" role="alert" aria-live="assertive">
      <div className="courier-toast-card">
        <div className="courier-toast-header">
          <span className="live-indicator">
            <span className="live-dot"></span>
            NUEVA ENTREGA
          </span>
          <span className="code-tag">{code}</span>
        </div>

        <h3 className="courier-toast-title">Hay una nueva entrega, ¿aceptar?</h3>

        <div className="courier-toast-details">
          <p>
            <strong>Paquete:</strong> {description}
          </p>
          <p>
            <strong>Recoger en:</strong> {origin}
          </p>
          <p>
            <strong>Entregar en:</strong> {destination}
          </p>
          {totalFare > 0 && (
            <p className="courier-toast-pay">
              <strong>Tu ganancia (85%):</strong> ${(Number(courierPay) || 0).toLocaleString('es-CO')}
            </p>
          )}
        </div>

        <div className="courier-toast-actions">
          <button
            type="button"
            className="btn-accept-delivery"
            onClick={handleAccept}
            disabled={accepting}
          >
            {accepting ? 'Asignando...' : '✅ Aceptar'}
          </button>
          <button
            type="button"
            className="btn-dismiss-delivery"
            onClick={() => setIncomingDelivery(null)}
            disabled={accepting}
          >
            Omitir
          </button>
        </div>
      </div>
    </div>
  );
}

export default CourierNotificationModal;
