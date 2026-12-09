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
    s.price ?? s.precio ?? s.tarifa ?? s.tariff ?? s.valor ?? s.cost ?? s.costo ?? s.total ?? s.amount ?? s.monto,
    10000
  );
  const courierEarnings = toSafeNumber(
    s.courier_earnings ?? s.ganancia ?? s.ganancias ?? s.repartidor_earnings,
    Math.round(price * 0.85)
  );
  const platformFee = toSafeNumber(
    s.platform_fee ?? s.comision,
    Math.max(0, price - courierEarnings)
  );
  const distance = toSafeNumber(
    s.distance_km ?? s.distancia ?? s.distancia_km ?? s.km,
    5.0
  );
  const weight = toSafeNumber(s.weight_kg ?? s.peso, 1.5);
  const minutes = toSafeNumber(s.estimated_minutes ?? s.tiempo_estimado, Math.max(10, Math.round(distance * 3)));

  return {
    ...s,
    price,
    precio: price,
    tarifa: price,
    tariff: price,
    valor: price,
    cost: price,
    costo: price,
    total: price,
    amount: price,
    monto: price,
    courier_earnings: courierEarnings,
    ganancia: courierEarnings,
    ganancias: courierEarnings,
    repartidor_earnings: courierEarnings,
    platform_fee: platformFee,
    comision: platformFee,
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
      const client = byId.get(String(s.client_id ?? s.user_id ?? ""));
      const courier = byId.get(String(s.courier_id ?? s.repartidor_id ?? ""));
      const clientName = s.client_name || client?.name || client?.username || "Cliente";
      const courierName = s.courier_name || courier?.name || courier?.username || null;
      return {
        ...s,
        client_name: clientName,
        user_name: clientName,
        courier_name: courierName,
        repartidor_name: courierName
      };
    });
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
  return {
    ...safeUser,
    balance: toSafeNumber(safeUser.balance ?? safeUser.saldo, 0),
    saldo: toSafeNumber(safeUser.saldo ?? safeUser.balance, 0),
    earnings: toSafeNumber(safeUser.earnings ?? safeUser.ganancias, 0),
    ganancias: toSafeNumber(safeUser.ganancias ?? safeUser.earnings, 0),
    rating: toSafeNumber(safeUser.rating ?? safeUser.calificacion, 5.0),
    calificacion: toSafeNumber(safeUser.calificacion ?? safeUser.rating, 5.0),
    deliveries: toSafeNumber(safeUser.deliveries ?? safeUser.entregas, 0),
    entregas: toSafeNumber(safeUser.entregas ?? safeUser.deliveries, 0)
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

  // 1. LOGIN (contraseña "1234" para todos los usuarios)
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

  // 2. REGISTRO DE NUEVO USUARIO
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
      altPasswords: [password],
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
      rating: 5.0,
      calificacion: 5.0,
      deliveries: 0,
      entregas: 0,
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
    return makeLocalResponse({ user: currentUser, usuario: currentUser, ...currentUser }, 200);
  }

  // 4. LISTADO DE USUARIOS
  if ((route === "/users" || route === "/usuarios") && method === "GET") {
    return makeLocalResponse(db.getTable("users").map(sanitizeUser), 200);
  }

  // 5. LISTAR ENVÍOS
  if (
    (route === "/shipments" ||
      route === "/envios" ||
      route === "/orders" ||
      route === "/shipments/my" ||
      route === "/mis-envios" ||
      route === "/shipments/available" ||
      route === "/disponibles") &&
    method === "GET"
  ) {
    let list = enrichShipments(db.getTable("shipments"), db.getTable("users"));
    if (route.includes("available") || route.includes("disponibles")) {
      list = list.filter((s) => s.status === "pendiente");
    }
    return makeLocalResponse(list, 200);
  }

  // 6. CREAR ENVÍO (siempre con valores numéricos limpios, cero NaN)
  if ((route === "/shipments" || route === "/envios" || route === "/orders") && method === "POST") {
    const shipments = db.getTable("shipments");
    const nextId = shipments.reduce((max, s) => Math.max(max, Number(s.id) || 100), 100) + 1;
    const distance = toSafeNumber(
      body.distance_km ?? body.distancia ?? body.distancia_km ?? body.km,
      5.5
    );
    const calculatedPrice = Math.max(7500, Math.round(7500 + distance * 1100));
    const price = toSafeNumber(
      body.price ?? body.precio ?? body.tarifa ?? body.tariff ?? body.valor ?? body.cost ?? body.costo ?? body.total,
      calculatedPrice
    );
    const courierEarnings = toSafeNumber(
      body.courier_earnings ?? body.ganancia ?? body.ganancias,
      Math.round(price * 0.85)
    );

    const origin = body.origin || body.origen || "El Poblado, Medellín";
    const destination = body.destination || body.destino || "Parque Principal, Itagüí";
    const pkgDesc = body.package_description || body.description || body.paquete || "Paquete estándar";
    const recipientName = body.recipient_name || body.destinatario || "Destinatario";
    const recipientPhone = body.recipient_phone || body.telefono || "3000000000";

    const newShipment = normalizeShipmentNumbers({
      id: nextId,
      tracking_code: `EE-${nextId}`,
      codigo: `EE-${nextId}`,
      client_id: body.client_id || currentUser?.id || 2,
      user_id: body.client_id || currentUser?.id || 2,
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

    const courierId = body.courier_id || currentUser?.id || 3;
    shipments[idx] = normalizeShipmentNumbers({
      ...shipments[idx],
      courier_id: courierId,
      repartidor_id: courierId,
      status: body.status || "en_camino",
      estado: body.status || "en_camino",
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

  // 9. TARIFAS Y ESTADÍSTICAS
  if (route.includes("tariff") || route.includes("tarifa")) {
    return makeLocalResponse(db.getTable("tariffs"), 200);
  }

  if (route.includes("stats") || route.includes("dashboard")) {
    const users = db.getTable("users");
    const shipments = enrichShipments(db.getTable("shipments"), users);
    const totalRevenue = shipments.reduce((acc, s) => acc + toSafeNumber(s.price, 0), 0);
    const totalCourierEarnings = shipments.reduce(
      (acc, s) => acc + toSafeNumber(s.courier_earnings, 0),
      0
    );
    const platformRevenue = Math.max(0, totalRevenue - totalCourierEarnings);

    return makeLocalResponse(
      {
        totalUsers: users.length,
        total_usuarios: users.length,
        totalShipments: shipments.length,
        total_envios: shipments.length,
        pendingShipments: shipments.filter((s) => s.status === "pendiente").length,
        pendientes: shipments.filter((s) => s.status === "pendiente").length,
        activeShipments: shipments.filter((s) => s.status === "en_camino").length,
        en_camino: shipments.filter((s) => s.status === "en_camino").length,
        deliveredShipments: shipments.filter((s) => s.status === "entregado").length,
        entregados: shipments.filter((s) => s.status === "entregado").length,
        totalRevenue,
        ingresos: totalRevenue,
        ingresos_totales: totalRevenue,
        totalCourierEarnings,
        ganancias_repartidores: totalCourierEarnings,
        platformRevenue,
        ganancias_plataforma: platformRevenue
      },
      200
    );
  }

  return makeLocalResponse({ ok: true }, 200);
}
