import seedData from "./seedData.json";

const DB_STORAGE_KEY = "envioeasy_database_v3";
const LEGACY_KEYS = [
  "envioeasy_users_v1",
  "envioeasy_shipments_v1",
  "envioeasy_users_v2",
  "envioeasy_shipments_v2"
];

function clone(data) {
  return JSON.parse(JSON.stringify(data));
}

function initDatabase() {
  try {
    // Limpiar claves antiguas para evitar conflictos de contraseñas cacheadas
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

// Exponer en consola del navegador para inspección o reinicio rápido
if (typeof window !== "undefined") {
  window.envioeasyDB = db;
}

export default db;
