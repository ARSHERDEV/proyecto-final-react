#!/usr/bin/env bash
set -e

REPO_URL="https://github.com/ARSHERDEV/proyecto-final-react.git"

# 1. Ubicar carpeta raíz del proyecto
if [ -f "package.json" ] && [ -d "src" ]; then
  ROOT_DIR="$(pwd)"
elif [ -f "frontend/package.json" ] && [ -d "frontend/src" ]; then
  ROOT_DIR="$(cd frontend && pwd)"
else
  echo "❌ Ejecuta este script dentro de la carpeta del proyecto."
  exit 1
fi

cd "$ROOT_DIR"
echo "📂 Corrigiendo métricas y perfiles en: $ROOT_DIR"

mkdir -p src/database src/services

# 2. Actualizar src/database/seedData.json con métricas completas en usuarios, envíos y resumen
cat << 'EOF' > src/database/seedData.json
{
  "meta": {
    "app": "EnvíoEasy",
    "version": "5.0",
    "currency": "COP"
  },
  "users": [
    {
      "id": 1,
      "name": "Administrador EnvíoEasy",
      "nombre": "Administrador EnvíoEasy",
      "username": "admin",
      "usuario": "admin",
      "email": "admin@envioeasy.com",
      "password": "1234",
      "role": "admin",
      "rol": "admin",
      "phone": "3001112233",
      "telefono": "3001112233",
      "balance": 450000,
      "saldo": 450000,
      "earnings": 450000,
      "ganancias": 450000,
      "ganancias_acumuladas": 450000,
      "rating": 5.0,
      "calificacion": 5.0,
      "deliveries": 48,
      "entregas": 48,
      "entregas_completadas": 48,
      "active": true,
      "created_at": "2026-12-01T08:00:00.000Z"
    },
    {
      "id": 2,
      "name": "Comercio El Poblado",
      "nombre": "Comercio El Poblado",
      "username": "cliente",
      "usuario": "cliente",
      "email": "cliente@envioeasy.com",
      "password": "1234",
      "role": "cliente",
      "rol": "cliente",
      "phone": "3004445566",
      "telefono": "3004445566",
      "balance": 180000,
      "saldo": 180000,
      "earnings": 44000,
      "ganancias": 44000,
      "ganancias_acumuladas": 44000,
      "rating": 4.9,
      "calificacion": 4.9,
      "deliveries": 14,
      "entregas": 14,
      "entregas_completadas": 14,
      "active": true,
      "created_at": "2026-12-02T09:30:00.000Z"
    },
    {
      "id": 3,
      "name": "Carlos Restrepo (Moto)",
      "nombre": "Carlos Restrepo (Moto)",
      "username": "repartidor",
      "usuario": "repartidor",
      "email": "repartidor@envioeasy.com",
      "password": "1234",
      "role": "repartidor",
      "rol": "repartidor",
      "phone": "3007778899",
      "telefono": "3007778899",
      "vehicle": "Yamaha FZ 2.0 - ABC12D",
      "vehiculo": "Yamaha FZ 2.0 - ABC12D",
      "balance": 124500,
      "saldo": 124500,
      "earnings": 124500,
      "ganancias": 124500,
      "ganancias_acumuladas": 124500,
      "rating": 4.95,
      "calificacion": 4.95,
      "deliveries": 27,
      "entregas": 27,
      "entregas_completadas": 27,
      "active": true,
      "created_at": "2026-12-02T10:15:00.000Z"
    },
    {
      "id": 4,
      "name": "Boutique Laureles",
      "nombre": "Boutique Laureles",
      "username": "boutique",
      "usuario": "boutique",
      "email": "boutique@envioeasy.com",
      "password": "1234",
      "role": "cliente",
      "rol": "cliente",
      "phone": "3012345678",
      "telefono": "3012345678",
      "balance": 95000,
      "saldo": 95000,
      "earnings": 26500,
      "ganancias": 26500,
      "ganancias_acumuladas": 26500,
      "rating": 4.8,
      "calificacion": 4.8,
      "deliveries": 9,
      "entregas": 9,
      "entregas_completadas": 9,
      "active": true,
      "created_at": "2026-12-03T11:00:00.000Z"
    },
    {
      "id": 5,
      "name": "Jhonatan Gómez (Moto)",
      "nombre": "Jhonatan Gómez (Moto)",
      "username": "moto2",
      "usuario": "moto2",
      "email": "moto2@envioeasy.com",
      "password": "1234",
      "role": "repartidor",
      "rol": "repartidor",
      "phone": "3029876543",
      "telefono": "3029876543",
      "vehicle": "Bajaj Pulsar NS 200 - XYZ89E",
      "vehiculo": "Bajaj Pulsar NS 200 - XYZ89E",
      "balance": 89000,
      "saldo": 89000,
      "earnings": 89000,
      "ganancias": 89000,
      "ganancias_acumuladas": 89000,
      "rating": 4.85,
      "calificacion": 4.85,
      "deliveries": 19,
      "entregas": 19,
      "entregas_completadas": 19,
      "active": true,
      "created_at": "2026-12-04T14:20:00.000Z"
    }
  ],
  "shipments": [
    {
      "id": 101,
      "tracking_code": "EE-101",
      "codigo": "EE-101",
      "client_id": 2,
      "cliente_id": 2,
      "user_id": 2,
      "courier_id": null,
      "repartidor_id": null,
      "client_name": "Comercio El Poblado",
      "cliente_nombre": "Comercio El Poblado",
      "user_name": "Comercio El Poblado",
      "courier_name": null,
      "repartidor_name": null,
      "origin": "Parque Lleras, El Poblado, Medellín",
      "origen": "Parque Lleras, El Poblado, Medellín",
      "destination": "Parque Principal de Itagüí, Itagüí",
      "destino": "Parque Principal de Itagüí, Itagüí",
      "package_description": "Caja mediana con accesorios electrónicos",
      "description": "Caja mediana con accesorios electrónicos",
      "paquete": "Caja mediana con accesorios electrónicos",
      "recipient_name": "Laura Gómez",
      "destinatario": "Laura Gómez",
      "recipient_phone": "3112223344",
      "telefono": "3112223344",
      "distance_km": 8.4,
      "distancia": 8.4,
      "distancia_km": 8.4,
      "km": 8.4,
      "weight_kg": 2.5,
      "peso": 2.5,
      "estimated_minutes": 24,
      "tiempo_estimado": 24,
      "price": 12500,
      "precio": 12500,
      "tarifa": 12500,
      "tariff": 12500,
      "valor": 12500,
      "valor_envio": 12500,
      "valor_total": 12500,
      "cost": 12500,
      "costo": 12500,
      "total": 12500,
      "amount": 12500,
      "monto": 12500,
      "monto_total": 12500,
      "courier_earnings": 10625,
      "ganancia": 10625,
      "ganancias": 10625,
      "ganancia_repartidor": 10625,
      "ganancia_neta": 10625,
      "pago_repartidor": 10625,
      "repartidor_earnings": 10625,
      "platform_fee": 1875,
      "comision": 1875,
      "status": "pendiente",
      "estado": "pendiente",
      "created_at": "2026-12-09T13:15:00.000Z"
    },
    {
      "id": 102,
      "tracking_code": "EE-102",
      "codigo": "EE-102",
      "client_id": 4,
      "cliente_id": 4,
      "user_id": 4,
      "courier_id": null,
      "repartidor_id": null,
      "client_name": "Boutique Laureles",
      "cliente_nombre": "Boutique Laureles",
      "user_name": "Boutique Laureles",
      "courier_name": null,
      "repartidor_name": null,
      "origin": "Segundo Parque de Laureles, Medellín",
      "origen": "Segundo Parque de Laureles, Medellín",
      "destination": "Centro Comercial Mayorca, Sabaneta",
      "destino": "Centro Comercial Mayorca, Sabaneta",
      "package_description": "Bolsa sellada con prendas de vestir",
      "description": "Bolsa sellada con prendas de vestir",
      "paquete": "Bolsa sellada con prendas de vestir",
      "recipient_name": "Camila Ospina",
      "destinatario": "Camila Ospina",
      "recipient_phone": "3156667788",
      "telefono": "3156667788",
      "distance_km": 11.2,
      "distancia": 11.2,
      "distancia_km": 11.2,
      "km": 11.2,
      "weight_kg": 1.8,
      "peso": 1.8,
      "estimated_minutes": 30,
      "tiempo_estimado": 30,
      "price": 15000,
      "precio": 15000,
      "tarifa": 15000,
      "tariff": 15000,
      "valor": 15000,
      "valor_envio": 15000,
      "valor_total": 15000,
      "cost": 15000,
      "costo": 15000,
      "total": 15000,
      "amount": 15000,
      "monto": 15000,
      "monto_total": 15000,
      "courier_earnings": 12750,
      "ganancia": 12750,
      "ganancias": 12750,
      "ganancia_repartidor": 12750,
      "ganancia_neta": 12750,
      "pago_repartidor": 12750,
      "repartidor_earnings": 12750,
      "platform_fee": 2250,
      "comision": 2250,
      "status": "pendiente",
      "estado": "pendiente",
      "created_at": "2026-12-09T13:45:00.000Z"
    },
    {
      "id": 103,
      "tracking_code": "EE-103",
      "codigo": "EE-103",
      "client_id": 2,
      "cliente_id": 2,
      "user_id": 2,
      "courier_id": 3,
      "repartidor_id": 3,
      "client_name": "Comercio El Poblado",
      "cliente_nombre": "Comercio El Poblado",
      "user_name": "Comercio El Poblado",
      "courier_name": "Carlos Restrepo (Moto)",
      "repartidor_name": "Carlos Restrepo (Moto)",
      "origin": "Centro Comercial Viva Envigado",
      "origen": "Centro Comercial Viva Envigado",
      "destination": "Estación Industriales, Medellín",
      "destino": "Estación Industriales, Medellín",
      "package_description": "Sobre sellado con documentos urgentes",
      "description": "Sobre sellado con documentos urgentes",
      "paquete": "Sobre sellado con documentos urgentes",
      "recipient_name": "Andrés Mejía",
      "destinatario": "Andrés Mejía",
      "recipient_phone": "3125556677",
      "telefono": "3125556677",
      "distance_km": 5.2,
      "distancia": 5.2,
      "distancia_km": 5.2,
      "km": 5.2,
      "weight_kg": 0.5,
      "peso": 0.5,
      "estimated_minutes": 16,
      "tiempo_estimado": 16,
      "price": 9500,
      "precio": 9500,
      "tarifa": 9500,
      "tariff": 9500,
      "valor": 9500,
      "valor_envio": 9500,
      "valor_total": 9500,
      "cost": 9500,
      "costo": 9500,
      "total": 9500,
      "amount": 9500,
      "monto": 9500,
      "monto_total": 9500,
      "courier_earnings": 8075,
      "ganancia": 8075,
      "ganancias": 8075,
      "ganancia_repartidor": 8075,
      "ganancia_neta": 8075,
      "pago_repartidor": 8075,
      "repartidor_earnings": 8075,
      "platform_fee": 1425,
      "comision": 1425,
      "status": "en_camino",
      "estado": "en_camino",
      "created_at": "2026-12-09T12:30:00.000Z"
    },
    {
      "id": 104,
      "tracking_code": "EE-104",
      "codigo": "EE-104",
      "client_id": 4,
      "cliente_id": 4,
      "user_id": 4,
      "courier_id": 5,
      "repartidor_id": 5,
      "client_name": "Boutique Laureles",
      "cliente_nombre": "Boutique Laureles",
      "user_name": "Boutique Laureles",
      "courier_name": "Jhonatan Gómez (Moto)",
      "repartidor_name": "Jhonatan Gómez (Moto)",
      "origin": "Centro Comercial Unicentro, Medellín",
      "origen": "Centro Comercial Unicentro, Medellín",
      "destination": "Central Mayorista de Antioquia, Itagüí",
      "destino": "Central Mayorista de Antioquia, Itagüí",
      "package_description": "Paquete frágil de cosméticos",
      "description": "Paquete frágil de cosméticos",
      "paquete": "Paquete frágil de cosméticos",
      "recipient_name": "Valeria Ríos",
      "destinatario": "Valeria Ríos",
      "recipient_phone": "3184443322",
      "telefono": "3184443322",
      "distance_km": 7.6,
      "distancia": 7.6,
      "distancia_km": 7.6,
      "km": 7.6,
      "weight_kg": 3.0,
      "peso": 3.0,
      "estimated_minutes": 22,
      "tiempo_estimado": 22,
      "price": 11500,
      "precio": 11500,
      "tarifa": 11500,
      "tariff": 11500,
      "valor": 11500,
      "valor_envio": 11500,
      "valor_total": 11500,
      "cost": 11500,
      "costo": 11500,
      "total": 11500,
      "amount": 11500,
      "monto": 11500,
      "monto_total": 11500,
      "courier_earnings": 9775,
      "ganancia": 9775,
      "ganancias": 9775,
      "ganancia_repartidor": 9775,
      "ganancia_neta": 9775,
      "pago_repartidor": 9775,
      "repartidor_earnings": 9775,
      "platform_fee": 1725,
      "comision": 1725,
      "status": "en_camino",
      "estado": "en_camino",
      "created_at": "2026-12-09T12:10:00.000Z"
    },
    {
      "id": 105,
      "tracking_code": "EE-105",
      "codigo": "EE-105",
      "client_id": 2,
      "cliente_id": 2,
      "user_id": 2,
      "courier_id": 3,
      "repartidor_id": 3,
      "client_name": "Comercio El Poblado",
      "cliente_nombre": "Comercio El Poblado",
      "user_name": "Comercio El Poblado",
      "courier_name": "Carlos Restrepo (Moto)",
      "repartidor_name": "Carlos Restrepo (Moto)",
      "origin": "Centro Comercial Santa Fe, Medellín",
      "origen": "Centro Comercial Santa Fe, Medellín",
      "destination": "Barrio Santa María, Itagüí",
      "destino": "Barrio Santa María, Itagüí",
      "package_description": "Caja pequeña con repuestos de telefonía",
      "description": "Caja pequeña con repuestos de telefonía",
      "paquete": "Caja pequeña con repuestos de telefonía",
      "recipient_name": "Sofía Morales",
      "destinatario": "Sofía Morales",
      "recipient_phone": "3148889900",
      "telefono": "3148889900",
      "distance_km": 9.1,
      "distancia": 9.1,
      "distancia_km": 9.1,
      "km": 9.1,
      "weight_kg": 1.2,
      "peso": 1.2,
      "estimated_minutes": 25,
      "tiempo_estimado": 25,
      "price": 13500,
      "precio": 13500,
      "tarifa": 13500,
      "tariff": 13500,
      "valor": 13500,
      "valor_envio": 13500,
      "valor_total": 13500,
      "cost": 13500,
      "costo": 13500,
      "total": 13500,
      "amount": 13500,
      "monto": 13500,
      "monto_total": 13500,
      "courier_earnings": 11475,
      "ganancia": 11475,
      "ganancias": 11475,
      "ganancia_repartidor": 11475,
      "ganancia_neta": 11475,
      "pago_repartidor": 11475,
      "repartidor_earnings": 11475,
      "platform_fee": 2025,
      "comision": 2025,
      "status": "entregado",
      "estado": "entregado",
      "created_at": "2026-12-08T16:40:00.000Z"
    },
    {
      "id": 106,
      "tracking_code": "EE-106",
      "codigo": "EE-106",
      "client_id": 2,
      "cliente_id": 2,
      "user_id": 2,
      "courier_id": 3,
      "repartidor_id": 3,
      "client_name": "Comercio El Poblado",
      "cliente_nombre": "Comercio El Poblado",
      "user_name": "Comercio El Poblado",
      "courier_name": "Carlos Restrepo (Moto)",
      "repartidor_name": "Carlos Restrepo (Moto)",
      "origin": "Milla de Oro, El Poblado, Medellín",
      "origen": "Milla de Oro, El Poblado, Medellín",
      "destination": "Parque de Envigado, Envigado",
      "destino": "Parque de Envigado, Envigado",
      "package_description": "Pedido express restaurante gourmet",
      "description": "Pedido express restaurante gourmet",
      "paquete": "Pedido express restaurante gourmet",
      "recipient_name": "Mateo Cardona",
      "destinatario": "Mateo Cardona",
      "recipient_phone": "3109991122",
      "telefono": "3109991122",
      "distance_km": 4.3,
      "distancia": 4.3,
      "distancia_km": 4.3,
      "km": 4.3,
      "weight_kg": 2.0,
      "peso": 2.0,
      "estimated_minutes": 14,
      "tiempo_estimado": 14,
      "price": 8500,
      "precio": 8500,
      "tarifa": 8500,
      "tariff": 8500,
      "valor": 8500,
      "valor_envio": 8500,
      "valor_total": 8500,
      "cost": 8500,
      "costo": 8500,
      "total": 8500,
      "amount": 8500,
      "monto": 8500,
      "monto_total": 8500,
      "courier_earnings": 7225,
      "ganancia": 7225,
      "ganancias": 7225,
      "ganancia_repartidor": 7225,
      "ganancia_neta": 7225,
      "pago_repartidor": 7225,
      "repartidor_earnings": 7225,
      "platform_fee": 1275,
      "comision": 1275,
      "status": "entregado",
      "estado": "entregado",
      "created_at": "2026-12-08T14:20:00.000Z"
    }
  ],
  "tariffs": [
    { "id": 1, "zone": "Urbana Corta (0 - 4 km)", "base_price": 7500, "precio_base": 7500, "per_km": 1200, "por_km": 1200 },
    { "id": 2, "zone": "Metropolitana Media (4 - 10 km)", "base_price": 9500, "precio_base": 9500, "per_km": 1100, "por_km": 1100 },
    { "id": 3, "zone": "Valle de Aburrá Extendida (+10 km)", "base_price": 12000, "precio_base": 12000, "per_km": 1000, "por_km": 1000 }
  ]
}
EOF

# 3. Actualizar src/database/db.js (clave v5 para refrescar inmediatamente en todos los navegadores)
cat << 'EOF' > src/database/db.js
import seedData from "./seedData.json";

const DB_STORAGE_KEY = "envioeasy_database_v5";
const LEGACY_KEYS = [
  "envioeasy_users_v1",
  "envioeasy_shipments_v1",
  "envioeasy_users_v2",
  "envioeasy_shipments_v2",
  "envioeasy_database_v3",
  "envioeasy_database_v4"
];

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function initDatabase() {
  try {
    for (const oldKey of LEGACY_KEYS) {
      localStorage.removeItem(oldKey);
    }

    const existing = localStorage.getItem(DB_STORAGE_KEY);
    if (existing) {
      const parsed = JSON.parse(existing);
      if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
        return parsed;
      }
    }
  } catch {}

  const fresh = clone(seedData);
  saveDatabase(fresh);
  return fresh;
}

function saveDatabase(db) {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error("Error guardando base de datos local:", err);
  }
}

export const db = {
  read() {
    return initDatabase();
  },

  write(nextDb) {
    saveDatabase(nextDb);
    return nextDb;
  },

  getTable(tableName) {
    const current = initDatabase();
    return Array.isArray(current[tableName]) ? current[tableName] : [];
  },

  setTable(tableName, rows) {
    const current = initDatabase();
    current[tableName] = rows;
    saveDatabase(current);
    return rows;
  },

  reset() {
    const fresh = clone(seedData);
    saveDatabase(fresh);
    return fresh;
  }
};

if (typeof window !== "undefined") {
  window.envioeasyDB = db;
}

export default db;
EOF

# 4. Actualizar src/services/dbLocal.js para responder cualquier ruta de estadísticas, perfiles y envíos sin devolver nunca { ok: true } vacío
cat << 'EOF' > src/services/dbLocal.js
import { db } from "../database/db.js";

function toSafeNumber(val, fallback = 0) {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string") {
    const cleaned = val.replace(/[^0-9.-]/g, "");
    const parsed = Number(cleaned);
    if (cleaned !== "" && Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function normalizeShipmentNumbers(s) {
  const price = toSafeNumber(
    s.price ??
      s.precio ??
      s.tarifa ??
      s.tariff ??
      s.valor ??
      s.valor_envio ??
      s.valor_total ??
      s.cost ??
      s.costo ??
      s.total ??
      s.amount ??
      s.monto ??
      s.monto_total,
    10000
  );
  const courierEarnings = toSafeNumber(
    s.courier_earnings ??
      s.ganancia ??
      s.ganancias ??
      s.ganancia_repartidor ??
      s.ganancia_neta ??
      s.pago_repartidor ??
      s.repartidor_earnings,
    Math.round(price * 0.85)
  );
  const platformFee = toSafeNumber(
    s.platform_fee ?? s.comision ?? s.comision_plataforma,
    Math.max(0, price - courierEarnings)
  );
  const distance = toSafeNumber(
    s.distance_km ?? s.distancia ?? s.distancia_km ?? s.km,
    5.0
  );
  const weight = toSafeNumber(s.weight_kg ?? s.peso, 1.5);
  const minutes = toSafeNumber(
    s.estimated_minutes ?? s.tiempo_estimado,
    Math.max(10, Math.round(distance * 3))
  );

  const status = s.status || s.estado || "pendiente";

  return {
    ...s,
    status,
    estado: status,
    price,
    precio: price,
    tarifa: price,
    tariff: price,
    valor: price,
    valor_envio: price,
    valor_total: price,
    cost: price,
    costo: price,
    total: price,
    amount: price,
    monto: price,
    monto_total: price,
    courier_earnings: courierEarnings,
    ganancia: courierEarnings,
    ganancias: courierEarnings,
    ganancia_repartidor: courierEarnings,
    ganancia_neta: courierEarnings,
    pago_repartidor: courierEarnings,
    repartidor_earnings: courierEarnings,
    platform_fee: platformFee,
    comision: platformFee,
    comision_plataforma: platformFee,
    distance_km: distance,
    distancia: distance,
    distancia_km: distance,
    km: distance,
    weight_kg: weight,
    peso: weight,
    estimated_minutes: minutes,
    tiempo_estimado: minutes
  };
}

function createToken(user) {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(
    unescape(
      encodeURIComponent(
        JSON.stringify({
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
          role: user.role,
          exp: Math.floor(Date.now() / 1000) + 86400 * 30
        })
      )
    )
  );
  return `${header}.${payload}.local_db_token`;
}

function getUserFromHeaders(headers) {
  try {
    const auth =
      headers?.Authorization ||
      headers?.authorization ||
      (typeof headers?.get === "function" ? headers.get("Authorization") : "");
    if (!auth || !auth.startsWith("Bearer ")) return null;
    const payloadPart = auth.slice(7).split(".")[1];
    if (!payloadPart) return null;
    return JSON.parse(decodeURIComponent(escape(atob(payloadPart))));
  } catch {
    return null;
  }
}

function enrichShipments(shipments, users) {
  const byId = new Map(users.map((u) => [String(u.id), u]));
  return [...shipments]
    .sort((a, b) => Number(b.id) - Number(a.id))
    .map((raw) => {
      const s = normalizeShipmentNumbers(raw);
      const clientId = s.client_id ?? s.cliente_id ?? s.user_id ?? null;
      const courierId = s.courier_id ?? s.repartidor_id ?? null;
      const client = byId.get(String(clientId ?? ""));
      const courier = byId.get(String(courierId ?? ""));
      const clientName = s.client_name || s.cliente_nombre || client?.name || client?.username || "Cliente";
      const courierName = s.courier_name || s.repartidor_name || courier?.name || courier?.username || null;
      return {
        ...s,
        client_id: clientId,
        cliente_id: clientId,
        user_id: clientId,
        courier_id: courierId,
        repartidor_id: courierId,
        client_name: clientName,
        cliente_nombre: clientName,
        user_name: clientName,
        courier_name: courierName,
        repartidor_name: courierName
      };
    });
}

function buildAllMetrics(shipments, users, currentUser = null) {
  const delivered = shipments.filter((s) => ["entregado", "completado", "delivered"].includes(String(s.status).toLowerCase()));
  const active = shipments.filter((s) => ["en_camino", "en_ruta", "aceptado", "in_progress"].includes(String(s.status).toLowerCase()));
  const pending = shipments.filter((s) => ["pendiente", "disponible", "pending"].includes(String(s.status).toLowerCase()));

  const userId = currentUser?.id ? String(currentUser.id) : null;
  const myDelivered = userId
    ? delivered.filter((s) => String(s.courier_id) === userId || String(s.client_id) === userId)
    : delivered;
  const myActive = userId
    ? active.filter((s) => String(s.courier_id) === userId || String(s.client_id) === userId)
    : active;

  const effectiveDelivered = myDelivered.length > 0 ? myDelivered : delivered;
  const effectiveActive = myActive.length > 0 ? myActive : active;

  const totalRevenue = shipments.reduce((acc, s) => acc + toSafeNumber(s.price, 0), 0);
  const deliveredCourierEarnings = effectiveDelivered.reduce(
    (acc, s) => acc + toSafeNumber(s.courier_earnings, Math.round(toSafeNumber(s.price, 0) * 0.85)),
    0
  );
  const allCourierEarnings = shipments.reduce(
    (acc, s) => acc + toSafeNumber(s.courier_earnings, Math.round(toSafeNumber(s.price, 0) * 0.85)),
    0
  );
  const platformRevenue = Math.max(0, totalRevenue - allCourierEarnings);

  return {
    totalUsers: users.length,
    total_usuarios: users.length,
    totalShipments: shipments.length,
    total_envios: shipments.length,
    total_pedidos: shipments.length,
    pendingShipments: pending.length,
    pendientes: pending.length,
    disponibles: pending.length,
    pedidos_disponibles: pending.length,
    availableShipments: pending.length,
    activeShipments: effectiveActive.length,
    en_camino: effectiveActive.length,
    en_ruta: effectiveActive.length,
    en_ruta_activa: effectiveActive.length,
    activos: effectiveActive.length,
    activas: effectiveActive.length,
    deliveredShipments: effectiveDelivered.length,
    entregados: effectiveDelivered.length,
    entregadas: effectiveDelivered.length,
    entregas_completadas: effectiveDelivered.length,
    completados: effectiveDelivered.length,
    completadas: effectiveDelivered.length,
    totalRevenue,
    ingresos: totalRevenue,
    ingresos_totales: totalRevenue,
    total_gastado: totalRevenue,
    gasto_total: totalRevenue,
    totalCourierEarnings: deliveredCourierEarnings,
    ganancias: deliveredCourierEarnings,
    ganancias_acumuladas: deliveredCourierEarnings,
    ganancias_repartidor: deliveredCourierEarnings,
    ganancias_repartidores: allCourierEarnings,
    platformRevenue,
    ganancias_plataforma: platformRevenue,
    comision_plataforma: platformRevenue
  };
}

function makeLocalResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? "OK" : "Error",
    headers: { get: () => "application/json" },
    json: async () => JSON.parse(JSON.stringify(data)),
    text: async () => JSON.stringify(data)
  };
}

function sanitizeUser(user) {
  const { password, altPasswords, ...safeUser } = user;
  const bal = toSafeNumber(safeUser.balance ?? safeUser.saldo, 0);
  const earn = toSafeNumber(safeUser.earnings ?? safeUser.ganancias ?? safeUser.ganancias_acumuladas, 0);
  const deliv = toSafeNumber(safeUser.deliveries ?? safeUser.entregas ?? safeUser.entregas_completadas, 0);
  return {
    ...safeUser,
    balance: bal,
    saldo: bal,
    earnings: earn,
    ganancias: earn,
    ganancias_acumuladas: earn,
    rating: toSafeNumber(safeUser.rating ?? safeUser.calificacion, 5.0),
    calificacion: toSafeNumber(safeUser.calificacion ?? safeUser.rating, 5.0),
    deliveries: deliv,
    entregas: deliv,
    entregas_completadas: deliv
  };
}

export async function localRequest(input, init = {}) {
  const rawUrl = typeof input === "string" ? input : input?.url || "";
  let pathname = rawUrl;

  try {
    const cleaned = rawUrl.replace(/^https?:\/\/[^/]+/i, "");
    pathname = new URL(cleaned, "http://local.app").pathname;
  } catch {
    pathname = rawUrl.split("?")[0];
  }

  const route = pathname.replace(/^\/api(?=\/|$)/i, "") || "/";
  const method = (init.method || "GET").toUpperCase();

  let body = {};
  if (init.body) {
    if (typeof init.body === "string") {
      try {
        body = JSON.parse(init.body);
      } catch {
        body = {};
      }
    } else if (typeof init.body === "object") {
      body = init.body;
    }
  }

  const currentUser = getUserFromHeaders(init.headers);

  // 1. LOGIN (contraseña "1234" para todos)
  if (
    (route === "/auth/login" ||
      route === "/login" ||
      route === "/usuarios/login" ||
      route === "/users/login") &&
    method === "POST"
  ) {
    const users = db.getTable("users");
    const rawIdentifier =
      body.email ??
      body.username ??
      body.usuario ??
      body.correo ??
      body.identifier ??
      body.login ??
      "";
    const rawPassword =
      body.password ??
      body.contrasena ??
      body.contraseña ??
      body.clave ??
      body.pass ??
      "";

    const identifier = String(rawIdentifier).trim().toLowerCase();
    const password = String(rawPassword).trim();

    const found = users.find((u) => {
      const userMatches =
        String(u.email || "").trim().toLowerCase() === identifier ||
        String(u.username || "").trim().toLowerCase() === identifier ||
        String(u.usuario || "").trim().toLowerCase() === identifier ||
        String(u.name || "").trim().toLowerCase() === identifier;

      if (!userMatches) return false;
      return String(u.password || "1234").trim() === password;
    });

    if (!found) {
      return makeLocalResponse(
        {
          error: "Usuario o contraseña incorrectos (usa contraseña: 1234)",
          message: "Usuario o contraseña incorrectos (usa contraseña: 1234)"
        },
        401
      );
    }

    const safeUser = sanitizeUser(found);
    const token = createToken(safeUser);
    return makeLocalResponse(
      {
        success: true,
        token,
        user: safeUser,
        usuario: safeUser
      },
      200
    );
  }

  // 2. REGISTRO DE USUARIO
  if (
    (route === "/auth/register" ||
      route === "/register" ||
      route === "/usuarios/registro" ||
      (route === "/users" && method === "POST")) &&
    method === "POST"
  ) {
    const users = db.getTable("users");
    const email = String(body.email || body.correo || "").trim().toLowerCase();
    const username = String(
      body.username || body.usuario || email.split("@")[0] || `usuario_${Date.now()}`
    ).trim();
    const password = String(
      body.password || body.contrasena || body.contraseña || body.clave || "1234"
    ).trim();

    if (email && users.some((u) => String(u.email || "").toLowerCase() === email)) {
      return makeLocalResponse(
        { error: "Este correo ya está registrado", message: "Este correo ya está registrado" },
        400
      );
    }

    const nextId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
    const displayName = body.name || body.nombre || username;
    const role = body.role || body.rol || "cliente";
    const newUser = {
      id: nextId,
      name: displayName,
      nombre: displayName,
      username,
      usuario: username,
      email: email || `${username.toLowerCase()}@envioeasy.com`,
      password,
      role,
      rol: role,
      phone: body.phone || body.telefono || "3000000000",
      telefono: body.phone || body.telefono || "3000000000",
      vehicle: body.vehicle || body.vehiculo || "",
      vehiculo: body.vehicle || body.vehiculo || "",
      balance: 0,
      saldo: 0,
      earnings: 0,
      ganancias: 0,
      ganancias_acumuladas: 0,
      rating: 5.0,
      calificacion: 5.0,
      deliveries: 0,
      entregas: 0,
      entregas_completadas: 0,
      active: true,
      created_at: new Date().toISOString()
    };

    db.setTable("users", [...users, newUser]);
    const safeUser = sanitizeUser(newUser);
    const token = createToken(safeUser);
    return makeLocalResponse(
      {
        success: true,
        token,
        user: safeUser,
        usuario: safeUser
      },
      201
    );
  }

  // 3. PERFIL ACTUAL
  if (
    (route === "/auth/me" || route === "/me" || route === "/profile" || route === "/users/me") &&
    method === "GET"
  ) {
    if (!currentUser) return makeLocalResponse({ error: "No autenticado" }, 401);
    const fullUser = db.getTable("users").find((u) => Number(u.id) === Number(currentUser.id)) || currentUser;
    const safe = sanitizeUser(fullUser);
    return makeLocalResponse({ user: safe, usuario: safe, ...safe }, 200);
  }

  // 4. LISTADO DE USUARIOS
  if ((route === "/users" || route === "/usuarios") && method === "GET") {
    return makeLocalResponse(db.getTable("users").map(sanitizeUser), 200);
  }

  // 5. LISTAR ENVÍOS (cualquier variante de ruta GET)
  if (
    method === "GET" &&
    (route === "/shipments" ||
      route === "/envios" ||
      route === "/orders" ||
      route.startsWith("/shipments/") ||
      route.startsWith("/envios/") ||
      route.startsWith("/orders/")) &&
    !/^\/(?:shipments|envios|orders)\/\d+$/.test(route) &&
    !route.includes("stats") &&
    !route.includes("dashboard") &&
    !route.includes("resumen") &&
    !route.includes("metricas")
  ) {
    let list = enrichShipments(db.getTable("shipments"), db.getTable("users"));
    if (route.includes("available") || route.includes("disponibles") || route.includes("pendientes")) {
      list = list.filter((s) => s.status === "pendiente");
    }
    return makeLocalResponse(list, 200);
  }

  // 6. CREAR ENVÍO
  if ((route === "/shipments" || route === "/envios" || route === "/orders") && method === "POST") {
    const shipments = db.getTable("shipments");
    const nextId = shipments.reduce((max, s) => Math.max(max, Number(s.id) || 100), 100) + 1;
    const distance = toSafeNumber(
      body.distance_km ?? body.distancia ?? body.distancia_km ?? body.km,
      5.5
    );
    const calculatedPrice = Math.max(7500, Math.round(7500 + distance * 1100));
    const price = toSafeNumber(
      body.price ??
        body.precio ??
        body.tarifa ??
        body.tariff ??
        body.valor ??
        body.valor_envio ??
        body.cost ??
        body.costo ??
        body.total,
      calculatedPrice
    );
    const courierEarnings = toSafeNumber(
      body.courier_earnings ?? body.ganancia ?? body.ganancias ?? body.ganancia_repartidor,
      Math.round(price * 0.85)
    );

    const origin = body.origin || body.origen || "El Poblado, Medellín";
    const destination = body.destination || body.destino || "Parque Principal, Itagüí";
    const pkgDesc = body.package_description || body.description || body.paquete || "Paquete estándar";
    const recipientName = body.recipient_name || body.destinatario || "Destinatario";
    const recipientPhone = body.recipient_phone || body.telefono || "3000000000";
    const clientId = body.client_id || body.cliente_id || currentUser?.id || 2;

    const newShipment = normalizeShipmentNumbers({
      id: nextId,
      tracking_code: `EE-${nextId}`,
      codigo: `EE-${nextId}`,
      client_id: clientId,
      cliente_id: clientId,
      user_id: clientId,
      courier_id: null,
      repartidor_id: null,
      origin,
      origen: origin,
      destination,
      destino: destination,
      package_description: pkgDesc,
      description: pkgDesc,
      paquete: pkgDesc,
      recipient_name: recipientName,
      destinatario: recipientName,
      recipient_phone: recipientPhone,
      telefono: recipientPhone,
      distance_km: distance,
      price,
      courier_earnings: courierEarnings,
      status: "pendiente",
      estado: "pendiente",
      created_at: new Date().toISOString()
    });

    db.setTable("shipments", [...shipments, newShipment]);
    return makeLocalResponse(enrichShipments([newShipment], db.getTable("users"))[0], 201);
  }

  // 7. ACEPTAR ENVÍO POR REPARTIDOR
  const acceptMatch = route.match(/^\/(?:shipments|envios|orders)\/(\d+)\/(?:accept|aceptar)$/);
  if (acceptMatch && (method === "PATCH" || method === "PUT" || method === "POST")) {
    const targetId = Number(acceptMatch[1]);
    const shipments = db.getTable("shipments");
    const idx = shipments.findIndex((s) => Number(s.id) === targetId);
    if (idx === -1) return makeLocalResponse({ error: "Envío no encontrado" }, 404);

    const courierId = body.courier_id || body.repartidor_id || currentUser?.id || 3;
    shipments[idx] = normalizeShipmentNumbers({
      ...shipments[idx],
      courier_id: courierId,
      repartidor_id: courierId,
      status: body.status || body.estado || "en_camino",
      estado: body.status || body.estado || "en_camino",
      accepted_at: new Date().toISOString()
    });
    db.setTable("shipments", shipments);
    return makeLocalResponse(enrichShipments([shipments[idx]], db.getTable("users"))[0], 200);
  }

  // 8. ACTUALIZAR O ELIMINAR ENVÍO
  const itemMatch = route.match(/^\/(?:shipments|envios|orders)\/(\d+)(?:\/(?:status|estado))?$/);
  if (itemMatch) {
    const targetId = Number(itemMatch[1]);
    const shipments = db.getTable("shipments");
    const idx = shipments.findIndex((s) => Number(s.id) === targetId);

    if (method === "DELETE") {
      db.setTable(
        "shipments",
        shipments.filter((s) => Number(s.id) !== targetId)
      );
      return makeLocalResponse({ deleted: true, id: targetId }, 200);
    }

    if (method === "PATCH" || method === "PUT") {
      if (idx === -1) return makeLocalResponse({ error: "Envío no encontrado" }, 404);
      const nextStatus = body.status || body.estado || shipments[idx].status;
      shipments[idx] = normalizeShipmentNumbers({
        ...shipments[idx],
        ...body,
        status: nextStatus,
        estado: nextStatus,
        updated_at: new Date().toISOString()
      });
      db.setTable("shipments", shipments);
      return makeLocalResponse(enrichShipments([shipments[idx]], db.getTable("users"))[0], 200);
    }

    if (method === "GET") {
      if (idx === -1) return makeLocalResponse({ error: "Envío no encontrado" }, 404);
      return makeLocalResponse(enrichShipments([shipments[idx]], db.getTable("users"))[0], 200);
    }
  }

  // 9. TARIFAS
  if (route.includes("tariff") || route.includes("tarifa")) {
    return makeLocalResponse(db.getTable("tariffs"), 200);
  }

  // 10. ESTADÍSTICAS, RESÚMENES Y CUALQUIER OTRA RUTA DE PERFIL (nunca devuelve campos vacíos ni NaN)
  const users = db.getTable("users");
  const shipments = enrichShipments(db.getTable("shipments"), users);
  const metrics = buildAllMetrics(shipments, users, currentUser);

  return makeLocalResponse(
    {
      ok: true,
      ...metrics,
      stats: metrics,
      resumen: metrics,
      metricas: metrics,
      shipments,
      envios: shipments,
      users: users.map(sanitizeUser),
      usuarios: users.map(sanitizeUser)
    },
    200
  );
}
EOF

# 5. Parchear todos los componentes de React en src/ (Admin, Cliente, Repartidor, etc.) para eliminar $ NaN y tarjetas vacías
node -e '
const fs = require("fs");
const path = require("path");

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === "database" || entry.name === "services") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (/\.(jsx|tsx|js|ts)$/.test(entry.name)) {
      let code = fs.readFileSync(full, "utf8");
      const orig = code;

      // 1) Proteger .toLocaleString() cuando el receptor pueda ser undefined o NaN
      code = code.replace(
        /(\b[a-zA-Z_$][\w$.]*)\.toLocaleString\(/g,
        (match, expr) => {
          if (expr.includes("new Date") || expr.includes("Date")) return match;
          return `(Number(${expr}) || 0).toLocaleString(`;
        }
      );

      // 2) Proteger sumatorias reduce((acc, item) => acc + item.campo, 0) para que nunca den NaN
      code = code.replace(
        /\.reduce\(\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*=>\s*\1\s*\+\s*Number\(([^)]+)\)/g,
        ".reduce(($1, $2) => $1 + (Number($3) || 0)"
      );
      code = code.replace(
        /\.reduce\(\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*=>\s*\1\s*\+\s*(\2(?:\.[a-zA-Z_$][\w$]*)+)/g,
        ".reduce(($1, $2) => $1 + (Number($3) || 0)"
      );

      // 3) Evitar "$ {expr}" o "${expr}" con NaN/undefined en JSX
      code = code.replace(
        /\$\s*\{([^{}\n;]+)\}/g,
        (match, expr) => {
          const trimmed = expr.trim();
          // Ignorar si ya está protegido o si es una llamada de texto/formato
          if (trimmed.startsWith("(Number(") || trimmed.includes("|| 0") || trimmed.includes("?? 0")) {
            return match;
          }
          if (/^[a-zA-Z_$][\w$.]*(?:\s*\*\s*[\d.]+)?$/.test(trimmed)) {
            return `$ {(Number(${trimmed}) || 0).toLocaleString("es-CO")}`;
          }
          return match;
        }
      );

      // 4) Asegurar que los contadores de tarjetas (entregadas, enRuta, disponibles, etc.) muestren 0 en lugar de blanco si son undefined
      code = code.replace(
        />\s*\{([a-zA-Z_$][\w$.]*(?:\.length)?)\}\s*<\//g,
        (match, expr) => {
          const trimmed = expr.trim();
          if (/(entregad|completad|ruta|camino|activ|disponibl|pendient|total|count|cantidad|ganancia|ingreso|saldo|balance)/i.test(trimmed)) {
            if (trimmed.endsWith(".length")) {
              const arrExpr = trimmed.slice(0, -7);
              return `>{(${arrExpr}?.length ?? 0)}</`;
            }
            return `>{(${trimmed} ?? 0)}</`;
          }
          return match;
        }
      );

      if (code !== orig) {
        fs.writeFileSync(full, code, "utf8");
        console.log("✔ Métricas y formato numérico corregidos en:", full);
      }
    }
  }
}

walk("src");
'

echo "🔍 Verificando compilación..."
npm run build

echo "🚀 Subiendo corrección de perfiles a GitHub..."
git add -A
git commit -m "Corregir metricas NaN y contadores vacios en todos los perfiles" || true
git push -u origin main

rm -f corregir_perfiles.sh
echo "✅ ¡Listo! Recarga el navegador con Ctrl + Shift + R y revisa los perfiles."
