const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { pool, initializeDatabase } = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Salud del servicio
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'EnvíoEasy API' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// ==========================================
// AUTENTICACIÓN: LOGIN Y REGISTRO
// ==========================================
app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Ingresa tu usuario o correo y tu contraseña.' });
    }

    const result = await pool.query(
      `SELECT u.id, u.full_name, u.username, u.email, u.phone, u.role,
              c.id AS courier_id, c.motorcycle_model, c.plate_number
       FROM users u
       LEFT JOIN couriers c ON c.user_id = u.id
       WHERE (LOWER(u.username) = LOWER($1) OR LOWER(u.email) = LOWER($1))
         AND u.password = $2`,
      [identifier.trim(), password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Usuario/correo o contraseña incorrectos.' });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Error al iniciar sesión', details: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      full_name,
      username,
      email,
      phone,
      password,
      role,
      motorcycle_model,
      plate_number,
    } = req.body;

    if (!full_name || !username || !email || !phone || !password || !role) {
      return res.status(400).json({ error: 'Completa todos los campos obligatorios.' });
    }

    if (role === 'repartidor' && (!motorcycle_model || !plate_number)) {
      return res.status(400).json({ error: 'Para repartidores, el modelo y placa de la moto son obligatorios.' });
    }

    await client.query('BEGIN');

    const exists = await client.query(
      'SELECT id FROM users WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($2)',
      [username.trim(), email.trim()]
    );

    if (exists.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Ese nombre de usuario o correo ya está registrado.' });
    }

    const userRes = await client.query(
      `INSERT INTO users (full_name, username, email, phone, password, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, full_name, username, email, phone, role`,
      [full_name.trim(), username.trim(), email.trim(), phone.trim(), password, role]
    );

    const newUser = userRes.rows[0];

    if (role === 'repartidor') {
      const courierRes = await client.query(
        `INSERT INTO couriers (user_id, motorcycle_model, plate_number, is_available)
         VALUES ($1, $2, $3, TRUE)
         RETURNING id, motorcycle_model, plate_number`,
        [newUser.id, motorcycle_model.trim(), plate_number.trim().toUpperCase()]
      );
      newUser.courier_id = courierRes.rows[0].id;
      newUser.motorcycle_model = courierRes.rows[0].motorcycle_model;
      newUser.plate_number = courierRes.rows[0].plate_number;
    }

    await client.query('COMMIT');
    res.status(201).json({ user: newUser });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: 'No se pudo completar el registro', details: error.message });
  } finally {
    client.release();
  }
});

// Listar usuarios (Vista Admin)
app.get('/api/users', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.full_name, u.username, u.email, u.phone, u.role, u.created_at,
             c.motorcycle_model, c.plate_number
      FROM users u
      LEFT JOIN couriers c ON c.user_id = u.id
      ORDER BY u.id ASC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al listar usuarios', details: error.message });
  }
});

// ==========================================
// ENVÍOS Y RASTREO
// ==========================================
app.get('/api/shipments', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM shipments ORDER BY created_at DESC, id DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los envíos', details: error.message });
  }
});

app.post('/api/shipments', async (req, res) => {
  try {
    const { client_id, client_name, package_description, pickup_address, dropoff_address, distance_km } = req.body;

    if (!client_name || !pickup_address || !dropoff_address) {
      return res.status(400).json({ error: 'Nombre, dirección de recogida y destino son obligatorios.' });
    }

    const km = Math.max(1, Number(distance_km) || 3.5);
    const baseFare = 4500;
    const perKmRate = 1200;
    const totalFare = Math.round(baseFare + km * perKmRate);
    const courierEarnings = Math.round(totalFare * 0.85);
    const trackingCode = `EE-${Math.floor(1000 + Math.random() * 9000)}`;

    const query = `
      INSERT INTO shipments (
        tracking_code, client_id, client_name, package_description, pickup_address, dropoff_address,
        distance_km, total_fare, courier_earnings, status, progress_pct, current_lat, current_lng
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pendiente', 0, $10, $11)
      RETURNING *
    `;

    const values = [
      trackingCode,
      client_id || null,
      client_name.trim(),
      (package_description || 'Paquete estándar').trim(),
      pickup_address.trim(),
      dropoff_address.trim(),
      km,
      totalFare,
      courierEarnings,
      (6.17 + Math.random() * 0.05).toFixed(6),
      (-75.61 + Math.random() * 0.04).toFixed(6),
    ];

    const result = await pool.query(query, values);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'No se pudo crear el envío', details: error.message });
  }
});

app.patch('/api/shipments/:id/accept', async (req, res) => {
  try {
    const { id } = req.params;
    const courierId = req.body.courier_id || 1;
    const courierName = req.body.courier_name || 'Carlos Mendoza (Moto AKT NKD 125)';

    const result = await pool.query(
      `UPDATE shipments
       SET status = 'en_camino',
           courier_id = $1,
           courier_name = $2,
           progress_pct = 20
       WHERE id = $3 AND status = 'pendiente'
       RETURNING *`,
      [courierId, courierName, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Pedido no disponible o ya fue aceptado.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al aceptar pedido', details: error.message });
  }
});

app.patch('/api/shipments/:id/advance', async (req, res) => {
  try {
    const { id } = req.params;
    const currentRes = await pool.query('SELECT * FROM shipments WHERE id = $1', [id]);

    if (currentRes.rows.length === 0) {
      return res.status(404).json({ error: 'Envío no encontrado.' });
    }

    const shipment = currentRes.rows[0];
    const nextProgress = Math.min(100, Number(shipment.progress_pct) + 40);
    const nextStatus = nextProgress >= 100 ? 'entregado' : 'en_camino';
    const nextLat = (Number(shipment.current_lat) + 0.0085).toFixed(6);
    const nextLng = (Number(shipment.current_lng) + 0.0062).toFixed(6);

    const updated = await pool.query(
      `UPDATE shipments
       SET progress_pct = $1,
           status = $2,
           current_lat = $3,
           current_lng = $4
       WHERE id = $5
       RETURNING *`,
      [nextProgress, nextStatus, nextLat, nextLng, id]
    );

    res.json(updated.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar rastreo', details: error.message });
  }
});

app.delete('/api/shipments/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM shipments WHERE id = $1', [id]);
    res.json({ deleted: true });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar envío', details: error.message });
  }
});

app.get('/api/courier/stats', async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COALESCE(SUM(CASE WHEN status = 'entregado' THEN courier_earnings ELSE 0 END), 0) AS total_earnings,
        COALESCE(SUM(CASE WHEN status = 'entregado' THEN (total_fare - courier_earnings) ELSE 0 END), 0) AS platform_revenue,
        COALESCE(SUM(CASE WHEN status = 'entregado' THEN total_fare ELSE 0 END), 0) AS total_volume,
        COUNT(CASE WHEN status = 'entregado' THEN 1 END) AS completed_deliveries,
        COUNT(CASE WHEN status = 'en_camino' THEN 1 END) AS active_deliveries,
        COUNT(CASE WHEN status = 'pendiente' THEN 1 END) AS available_orders
      FROM shipments
    `);
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al calcular estadísticas', details: error.message });
  }
});

initializeDatabase().then(() => {
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🏍️  Servidor EnvíoEasy corriendo en http://localhost:${PORT}`);
  });
}
});

module.exports = app;
