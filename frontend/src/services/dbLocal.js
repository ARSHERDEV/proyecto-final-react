// Servicio de datos 100% local en navegador (localStorage) — sin fetch ni peticiones HTTP
const USERS_KEY = 'envioeasy_users_v2';
const SHIPMENTS_KEY = 'envioeasy_shipments_v2';

const DEFAULT_USERS = [
  {
    id: 1,
    name: 'Administrador EnvíoEasy',
    username: 'admin',
    email: 'admin@envioeasy.com',
    password: '123456',
    role: 'admin',
    phone: '3001112233',
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    name: 'Comercio El Poblado',
    username: 'cliente',
    email: 'cliente@envioeasy.com',
    password: '123456',
    role: 'cliente',
    phone: '3004445566',
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    name: 'Carlos Restrepo (Moto)',
    username: 'repartidor',
    email: 'repartidor@envioeasy.com',
    password: '123456',
    role: 'repartidor',
    phone: '3007778899',
    vehicle: 'Yamaha FZ 2.0 - ABC12D',
    created_at: new Date().toISOString()
  }
];

const DEFAULT_SHIPMENTS = [
  {
    id: 1,
    client_id: 2,
    courier_id: null,
    origin: 'Parque Lleras, El Poblado, Medellín',
    destination: 'Parque Principal de Itagüí, Itagüí',
    package_description: 'Caja mediana con accesorios electrónicos',
    recipient_name: 'Laura Gómez',
    recipient_phone: '3112223344',
    distance_km: 8.4,
    price: 12500,
    courier_earnings: 10625,
    status: 'pendiente',
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    client_id: 2,
    courier_id: 3,
    origin: 'Centro Comercial Viva Envigado',
    destination: 'Estación Industriales, Medellín',
    package_description: 'Sobre sellado con documentos urgentes',
    recipient_name: 'Andrés Mejía',
    recipient_phone: '3125556677',
    distance_km: 5.2,
    price: 9000,
    courier_earnings: 7650,
    status: 'en_camino',
    created_at: new Date(Date.now() - 3600000).toISOString()
  }
];

export function getUsersLocal() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return [...DEFAULT_USERS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...DEFAULT_USERS];
  } catch {
    return [...DEFAULT_USERS];
  }
}

export function saveUsersLocal(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getShipmentsLocal() {
  try {
    const raw = localStorage.getItem(SHIPMENTS_KEY);
    if (!raw) {
      localStorage.setItem(SHIPMENTS_KEY, JSON.stringify(DEFAULT_SHIPMENTS));
      return [...DEFAULT_SHIPMENTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_SHIPMENTS];
  } catch {
    return [...DEFAULT_SHIPMENTS];
  }
}

export function saveShipmentsLocal(shipments) {
  localStorage.setItem(SHIPMENTS_KEY, JSON.stringify(shipments));
}

function createToken(user) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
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
  return `${header}.${payload}.local_session`;
}

function getUserFromHeaders(headers) {
  try {
    const auth =
      headers?.Authorization ||
      headers?.authorization ||
      (typeof headers?.get === 'function' ? headers.get('Authorization') : '');
    if (!auth || !auth.startsWith('Bearer ')) return null;
    const payloadPart = auth.slice(7).split('.')[1];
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
      const client = byId.get(String(s.client_id ?? s.user_id ?? ''));
      const courier = byId.get(String(s.courier_id ?? s.repartidor_id ?? ''));
      return {
        ...s,
        client_name: s.client_name || client?.name || client?.username || 'Cliente',
        user_name: s.user_name || client?.name || client?.username || 'Cliente',
        courier_name: s.courier_name || courier?.name || courier?.username || null,
        repartidor_name: s.repartidor_name || courier?.name || courier?.username || null
      };
    });
}

function makeLocalResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: { get: () => 'application/json' },
    json: async () => JSON.parse(JSON.stringify(data)),
    text: async () => JSON.stringify(data)
  };
}

// Reemplazo directo de fetch(): procesa todas las operaciones en memoria/localStorage sin red
export async function localRequest(input, init = {}) {
  const rawUrl = typeof input === 'string' ? input : input?.url || '';
  let pathname = rawUrl;

  try {
    const cleaned = rawUrl.replace(/^https?:\/\/[^/]+/i, '');
    pathname = new URL(cleaned, 'http://local.app').pathname;
  } catch {
    pathname = rawUrl.split('?')[0];
  }

  // Normalizar quitando prefijo opcional /api
  const route = pathname.replace(/^\/api(?=\/|$)/i, '') || '/';
  const method = (init.method || 'GET').toUpperCase();

  let body = {};
  if (init.body) {
    if (typeof init.body === 'string') {
      try {
        body = JSON.parse(init.body);
      } catch {
        body = {};
      }
    } else if (typeof init.body === 'object') {
      body = init.body;
    }
  }

  const currentUser = getUserFromHeaders(init.headers);

  // 1. INICIO DE SESIÓN (/auth/login, /login, /usuarios/login)
  if ((route === '/auth/login' || route === '/login' || route === '/usuarios/login') && method === 'POST') {
    const users = getUsersLocal();
    const identifier = String(
      body.email || body.username || body.identifier || body.usuario || ''
    )
      .trim()
      .toLowerCase();
    const password = String(body.password || body.contrasena || '').trim();

    const found = users.find((u) => {
      const matchUser =
        String(u.email || '').toLowerCase() === identifier ||
        String(u.username || '').toLowerCase() === identifier ||
        String(u.name || '').toLowerCase() === identifier;
      return matchUser && String(u.password) === password;
    });

    if (!found) {
      return makeLocalResponse(
        {
          error: 'Usuario o contraseña incorrectos',
          message: 'Usuario o contraseña incorrectos'
        },
        401
      );
    }

    const { password: _, ...safeUser } = found;
    return makeLocalResponse({ token: createToken(safeUser), user: safeUser }, 200);
  }

  // 2. REGISTRO DE USUARIO (/auth/register, /register, /usuarios/registro)
  if (
    (route === '/auth/register' ||
      route === '/register' ||
      route === '/usuarios/registro' ||
      (route === '/users' && method === 'POST')) &&
    method === 'POST'
  ) {
    const users = getUsersLocal();
    const email = String(body.email || '').trim().toLowerCase();
    const username = String(
      body.username || body.usuario || email.split('@')[0] || `usuario_${Date.now()}`
    ).trim();

    if (email && users.some((u) => String(u.email).toLowerCase() === email)) {
      return makeLocalResponse(
        { error: 'Este correo ya está registrado', message: 'Este correo ya está registrado' },
        400
      );
    }

    const nextId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
    const newUser = {
      id: nextId,
      name: body.name || body.nombre || username,
      username,
      email: email || `${username.toLowerCase()}@envioeasy.com`,
      password: String(body.password || '123456'),
      role: body.role || body.rol || 'cliente',
      phone: body.phone || body.telefono || '3000000000',
      vehicle: body.vehicle || body.vehiculo || '',
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    saveUsersLocal(users);
    const { password: _, ...safeUser } = newUser;
    return makeLocalResponse({ token: createToken(safeUser), user: safeUser }, 201);
  }

  // 3. PERFIL / SESIÓN ACTUAL (/auth/me, /me, /profile, /users/me)
  if (
    (route === '/auth/me' || route === '/me' || route === '/profile' || route === '/users/me') &&
    method === 'GET'
  ) {
    if (!currentUser) return makeLocalResponse({ error: 'No autenticado' }, 401);
    return makeLocalResponse({ user: currentUser, ...currentUser }, 200);
  }

  // 4. LISTADO DE USUARIOS (/users, /usuarios)
  if ((route === '/users' || route === '/usuarios') && method === 'GET') {
    const safeUsers = getUsersLocal().map(({ password: _, ...u }) => u);
    return makeLocalResponse(safeUsers, 200);
  }

  // 5. ENVÍOS: LISTAR (/shipments, /envios, /orders, /mis-envios, /disponibles)
  if (
    (route === '/shipments' ||
      route === '/envios' ||
      route === '/orders' ||
      route === '/shipments/my' ||
      route === '/mis-envios' ||
      route === '/shipments/available' ||
      route === '/disponibles') &&
    method === 'GET'
  ) {
    let list = enrichShipments(getShipmentsLocal(), getUsersLocal());
    if (route.includes('available') || route.includes('disponibles')) {
      list = list.filter((s) => s.status === 'pendiente');
    }
    return makeLocalResponse(list, 200);
  }

  // 6. ENVÍOS: CREAR (/shipments, /envios, /orders)
  if ((route === '/shipments' || route === '/envios' || route === '/orders') && method === 'POST') {
    const shipments = getShipmentsLocal();
    const nextId = shipments.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1;
    const price = Number(body.price || body.tariff || body.cost || body.precio || 10000);

    const newShipment = {
      id: nextId,
      client_id: body.client_id || currentUser?.id || 2,
      courier_id: null,
      origin: body.origin || body.origen || 'Medellín',
      destination: body.destination || body.destino || 'Itagüí',
      package_description:
        body.package_description || body.description || body.paquete || 'Paquete estándar',
      recipient_name: body.recipient_name || body.destinatario || 'Destinatario',
      recipient_phone: body.recipient_phone || body.telefono || '3000000000',
      distance_km: Number(body.distance_km || body.distancia || 5.0),
      price,
      courier_earnings: Number(body.courier_earnings || Math.round(price * 0.85)),
      status: 'pendiente',
      created_at: new Date().toISOString()
    };

    shipments.push(newShipment);
    saveShipmentsLocal(shipments);
    return makeLocalResponse(enrichShipments([newShipment], getUsersLocal())[0], 201);
  }

  // 7. ENVÍOS: ACEPTAR POR REPARTIDOR (/:id/accept o /:id/aceptar)
  const acceptMatch = route.match(/^\/(?:shipments|envios|orders)\/(\d+)\/(?:accept|aceptar)$/);
  if (acceptMatch && (method === 'PATCH' || method === 'PUT' || method === 'POST')) {
    const targetId = Number(acceptMatch[1]);
    const shipments = getShipmentsLocal();
    const idx = shipments.findIndex((s) => Number(s.id) === targetId);
    if (idx === -1) return makeLocalResponse({ error: 'Envío no encontrado' }, 404);

    shipments[idx] = {
      ...shipments[idx],
      courier_id: body.courier_id || currentUser?.id || 3,
      status: body.status || 'en_camino',
      accepted_at: new Date().toISOString()
    };
    saveShipmentsLocal(shipments);
    return makeLocalResponse(enrichShipments([shipments[idx]], getUsersLocal())[0], 200);
  }

  // 8. ENVÍOS: ACTUALIZAR ESTADO O ELIMINAR (/:id o /:id/status)
  const itemMatch = route.match(/^\/(?:shipments|envios|orders)\/(\d+)(?:\/(?:status|estado))?$/);
  if (itemMatch) {
    const targetId = Number(itemMatch[1]);
    const shipments = getShipmentsLocal();
    const idx = shipments.findIndex((s) => Number(s.id) === targetId);

    if (method === 'DELETE') {
      const filtered = shipments.filter((s) => Number(s.id) !== targetId);
      saveShipmentsLocal(filtered);
      return makeLocalResponse({ deleted: true, id: targetId }, 200);
    }

    if (method === 'PATCH' || method === 'PUT') {
      if (idx === -1) return makeLocalResponse({ error: 'Envío no encontrado' }, 404);
      shipments[idx] = {
        ...shipments[idx],
        ...body,
        updated_at: new Date().toISOString()
      };
      saveShipmentsLocal(shipments);
      return makeLocalResponse(enrichShipments([shipments[idx]], getUsersLocal())[0], 200);
    }

    if (method === 'GET') {
      if (idx === -1) return makeLocalResponse({ error: 'Envío no encontrado' }, 404);
      return makeLocalResponse(enrichShipments([shipments[idx]], getUsersLocal())[0], 200);
    }
  }

  // 9. ESTADÍSTICAS / DASHBOARD (/stats, /dashboard, /admin/stats)
  if (route.includes('stats') || route.includes('dashboard')) {
    const users = getUsersLocal();
    const shipments = getShipmentsLocal();
    const totalRevenue = shipments.reduce((acc, s) => acc + (Number(s.price) || 0), 0);
    return makeLocalResponse(
      {
        totalUsers: users.length,
        totalShipments: shipments.length,
        pendingShipments: shipments.filter((s) => s.status === 'pendiente').length,
        activeShipments: shipments.filter((s) => s.status === 'en_camino').length,
        deliveredShipments: shipments.filter((s) => s.status === 'entregado').length,
        totalRevenue
      },
      200
    );
  }

  return makeLocalResponse({ ok: true }, 200);
}
