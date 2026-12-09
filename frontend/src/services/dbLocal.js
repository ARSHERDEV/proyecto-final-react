import { db } from "../database/db.js";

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
    .map((s) => {
      const client = byId.get(String(s.client_id ?? s.user_id ?? ""));
      const courier = byId.get(String(s.courier_id ?? s.repartidor_id ?? ""));
      return {
        ...s,
        client_name: s.client_name || client?.name || client?.username || "Cliente",
        user_name: s.user_name || client?.name || client?.username || "Cliente",
        courier_name: s.courier_name || courier?.name || courier?.username || null,
        repartidor_name: s.repartidor_name || courier?.name || courier?.username || null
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
  return safeUser;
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

  // 1. LOGIN: acepta email, username, usuario, correo y password, contrasena, clave, pass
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
        String(u.name || "").trim().toLowerCase() === identifier;

      if (!userMatches) return false;

      const validPasswords = [
        String(u.password || "").trim(),
        ...(Array.isArray(u.altPasswords) ? u.altPasswords.map((p) => String(p).trim()) : [])
      ];
      return validPasswords.includes(password);
    });

    if (!found) {
      return makeLocalResponse(
        {
          error: "Usuario o contraseña incorrectos",
          message: "Usuario o contraseña incorrectos"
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
      body.password || body.contrasena || body.contraseña || body.clave || "123456"
    ).trim();

    if (email && users.some((u) => String(u.email || "").toLowerCase() === email)) {
      return makeLocalResponse(
        { error: "Este correo ya está registrado", message: "Este correo ya está registrado" },
        400
      );
    }

    const nextId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
    const newUser = {
      id: nextId,
      name: body.name || body.nombre || username,
      username,
      email: email || `${username.toLowerCase()}@envioeasy.com`,
      password,
      role: body.role || body.rol || "cliente",
      phone: body.phone || body.telefono || "3000000000",
      vehicle: body.vehicle || body.vehiculo || "",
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

  // 6. CREAR ENVÍO
  if ((route === "/shipments" || route === "/envios" || route === "/orders") && method === "POST") {
    const shipments = db.getTable("shipments");
    const nextId = shipments.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1;
    const price = Number(body.price || body.tariff || body.cost || body.precio || 10000);

    const newShipment = {
      id: nextId,
      client_id: body.client_id || currentUser?.id || 2,
      courier_id: null,
      origin: body.origin || body.origen || "Medellín",
      destination: body.destination || body.destino || "Itagüí",
      package_description:
        body.package_description || body.description || body.paquete || "Paquete estándar",
      recipient_name: body.recipient_name || body.destinatario || "Destinatario",
      recipient_phone: body.recipient_phone || body.telefono || "3000000000",
      distance_km: Number(body.distance_km || body.distancia || 5.0),
      price,
      courier_earnings: Number(body.courier_earnings || Math.round(price * 0.85)),
      status: "pendiente",
      created_at: new Date().toISOString()
    };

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

    shipments[idx] = {
      ...shipments[idx],
      courier_id: body.courier_id || currentUser?.id || 3,
      status: body.status || "en_camino",
      accepted_at: new Date().toISOString()
    };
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
      shipments[idx] = {
        ...shipments[idx],
        ...body,
        updated_at: new Date().toISOString()
      };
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
    const shipments = db.getTable("shipments");
    return makeLocalResponse(
      {
        totalUsers: users.length,
        totalShipments: shipments.length,
        pendingShipments: shipments.filter((s) => s.status === "pendiente").length,
        activeShipments: shipments.filter((s) => s.status === "en_camino").length,
        deliveredShipments: shipments.filter((s) => s.status === "entregado").length,
        totalRevenue: shipments.reduce((acc, s) => acc + (Number(s.price) || 0), 0)
      },
      200
    );
  }

  return makeLocalResponse({ ok: true }, 200);
}
