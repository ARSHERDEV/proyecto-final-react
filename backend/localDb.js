const fs = require("fs");
const path = require("path");

const DEFAULT_SEED = { users: [], shipments: [] };
function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

function getDbFilePath() {
  return process.env.VERCEL ? "/tmp/envioeasy_db.json" : path.join(__dirname, "data", "db.json");
}

function loadDatabase() {
  const targetPath = getDbFilePath();
  const seedPath = path.join(__dirname, "data", "db.json");
  try {
    if (fs.existsSync(targetPath)) {
      return { ...clone(DEFAULT_SEED), ...JSON.parse(fs.readFileSync(targetPath, "utf8")) };
    }
    if (fs.existsSync(seedPath)) {
      const parsedSeed = JSON.parse(fs.readFileSync(seedPath, "utf8"));
      saveDatabase(parsedSeed);
      return { ...clone(DEFAULT_SEED), ...parsedSeed };
    }
  } catch (err) {
    console.warn("⚠️ Inicializando base de datos propia en memoria:", err.message);
  }
  const fresh = clone(DEFAULT_SEED);
  saveDatabase(fresh);
  return fresh;
}

let memoryStore = null;
function getStore() {
  if (!memoryStore) memoryStore = loadDatabase();
  return memoryStore;
}

function saveDatabase(data) {
  memoryStore = data;
  try {
    const targetPath = getDbFilePath();
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, JSON.stringify(data, null, 2), "utf8");
  } catch {}
}

function nextId(rows) {
  if (!Array.isArray(rows) || rows.length === 0) return 1;
  return rows.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
}

function parseLiteral(token, params) {
  const t = token.trim();
  if (/^\$(\d+)$/.test(t)) return params[Number(t.slice(1)) - 1];
  if (/^NULL$/i.test(t)) return null;
  if (/^TRUE$/i.test(t)) return true;
  if (/^FALSE$/i.test(t)) return false;
  if (/^(NOW\(\)|CURRENT_TIMESTAMP)$/i.test(t)) return new Date().toISOString();
  if (/^'([sS]*)'$/.test(t)) return t.slice(1, -1).replace(/''/g, "'");
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  return t;
}

function splitTopLevel(str, delimiter = ",") {
  const parts = [];
  let current = "", depth = 0, inQuote = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "'") {
      if (inQuote && str[i + 1] === "'") { current += "''"; i++; continue; }
      inQuote = !inQuote; current += ch;
    } else if (!inQuote && ch === "(") { depth++; current += ch; }
    else if (!inQuote && ch === ")") { depth--; current += ch; }
    else if (!inQuote && depth === 0 && str.slice(i, i + delimiter.length) === delimiter) {
      parts.push(current.trim()); current = ""; i += delimiter.length - 1;
    } else { current += ch; }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function cleanColName(col) {
  return col.trim().replace(/^["`]|["`]$/g, "").split(".").pop();
}

function splitByKeyword(str, kw) {
  const parts = [];
  let current = "", depth = 0, inQuote = false;
  const rx = new RegExp("^\\b" + kw + "\\b", "i");
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "'") { inQuote = !inQuote; current += ch; continue; }
    if (!inQuote) {
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      else if (depth === 0 && (i === 0 || /\s/.test(str[i - 1])) && rx.test(str.slice(i))) {
        parts.push(current.trim()); current = ""; i += kw.length - 1; continue;
      }
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function matchCondition(row, condStr, params) {
  const c = condStr.trim().replace(/^\(+|\)+$/g, "").trim();
  if (!c) return true;
  const orParts = splitByKeyword(c, "OR");
  if (orParts.length > 1) return orParts.some(p => matchCondition(row, p, params));
  const andParts = splitByKeyword(c, "AND");
  if (andParts.length > 1) return andParts.every(p => matchCondition(row, p, params));

  let m;
  if ((m = c.match(/^([\w."]+)\s+IS\s+NULL$/i))) {
    const col = cleanColName(m[1]); return row[col] === null || row[col] === undefined;
  }
  if ((m = c.match(/^([\w."]+)\s+IS\s+NOT\s+NULL$/i))) {
    const col = cleanColName(m[1]); return row[col] !== null && row[col] !== undefined;
  }
  if ((m = c.match(/^([\w."]+)\s+IN\s*\(([^)]+)\)$/i))) {
    const col = cleanColName(m[1]);
    const list = splitTopLevel(m[2], ",").map(v => parseLiteral(v, params));
    return list.some(v => String(row[col]) === String(v));
  }
  if ((m = c.match(/^([\w."]+)\s+(I?LIKE)\s+(.+)$/i))) {
    const col = cleanColName(m[1]);
    const pattern = String(parseLiteral(m[3], params) ?? "").replace(/%/g, ".*").replace(/_/g, ".");
    const rx = new RegExp("^" + pattern + "$", m[2].toUpperCase() === "ILIKE" ? "i" : "");
    return rx.test(String(row[col] ?? ""));
  }
  if ((m = c.match(/^([\w."]+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/))) {
    const col = cleanColName(m[1]), op = m[2], target = parseLiteral(m[3], params), actual = row[col];
    if (op === "=") return String(actual) === String(target);
    if (op === "!=" || op === "<>") return String(actual) !== String(target);
    if (op === ">") return Number(actual) > Number(target);
    if (op === "<") return Number(actual) < Number(target);
    if (op === ">=") return Number(actual) >= Number(target);
    if (op === "<=") return Number(actual) <= Number(target);
  }
  return true;
}

function enrichJoinedRows(table, rows, store) {
  if (table !== "shipments") return rows;
  const usersById = new Map((store.users || []).map(u => [String(u.id), u]));
  return rows.map(r => {
    const copy = { ...r };
    const client = usersById.get(String(r.client_id ?? r.user_id ?? ""));
    const courier = usersById.get(String(r.courier_id ?? r.repartidor_id ?? ""));
    if (client) {
      if (!copy.client_name) copy.client_name = client.name || client.username;
      if (!copy.user_name) copy.user_name = client.name || client.username;
      if (!copy.client_email) copy.client_email = client.email;
      if (!copy.client_phone) copy.client_phone = client.phone || "";
    }
    if (courier) {
      if (!copy.courier_name) copy.courier_name = courier.name || courier.username;
      if (!copy.repartidor_name) copy.repartidor_name = courier.name || courier.username;
      if (!copy.courier_phone) copy.courier_phone = courier.phone || "";
    }
    return copy;
  });
}

function executeLocalQuery(sql, params = []) {
  const normalized = String(sql).replace(/\s+/g, " ").trim().replace(/;$/, "");
  const store = getStore();

  if (/^(CREATE|ALTER|DROP|BEGIN|COMMIT|ROLLBACK|SET)\b/i.test(normalized)) {
    return { rows: [], rowCount: 0 };
  }

  const insertMatch = normalized.match(/^INSERT\s+INTO\s+([\w."]+)\s*\(([^)]+)\)\s*VALUES\s*\((.+)\)(?:\s+RETURNING\s+.+)?$/i);
  if (insertMatch) {
    const table = cleanColName(insertMatch[1]);
    if (!Array.isArray(store[table])) store[table] = [];
    const cols = splitTopLevel(insertMatch[2], ",").map(cleanColName);
    const valuesSegment = insertMatch[3].replace(/\)\s+RETURNING\s+[\s\S]*$/i, "");
    const vals = splitTopLevel(valuesSegment, ",").map(v => parseLiteral(v, params));
    const newRow = { id: nextId(store[table]), created_at: new Date().toISOString() };
    cols.forEach((col, i) => { newRow[col] = vals[i] !== undefined ? vals[i] : null; });
    if (table === "shipments" && !newRow.status) newRow.status = "pendiente";
    store[table].push(newRow);
    saveDatabase(store);
    return { rows: [clone(newRow)], rowCount: 1 };
  }

  const selectMatch = normalized.match(/^SELECT\s+([\s\S]+?)\s+FROM\s+([\w."]+)(?:\s+(?:AS\s+)?(\w+))?([\s\S]*)$/i);
  if (selectMatch) {
    const selectClause = selectMatch[1].trim();
    const table = cleanColName(selectMatch[2]);
    let rest = selectMatch[4] || "";
    if (!Array.isArray(store[table])) store[table] = [];
    let rows = enrichJoinedRows(table, clone(store[table]), store);

    let whereClause = "", orderClause = "", limitCount = null;
    const limitMatch = rest.match(/\bLIMIT\s+(\$\d+|\d+)\s*$/i);
    if (limitMatch) { limitCount = Number(parseLiteral(limitMatch[1], params)); rest = rest.slice(0, limitMatch.index).trim(); }
    const orderMatch = rest.match(/\bORDER\s+BY\s+([\s\S]+)$/i);
    if (orderMatch) { orderClause = orderMatch[1].trim(); rest = rest.slice(0, orderMatch.index).trim(); }
    const whereMatch = rest.match(/\bWHERE\s+([\s\S]+)$/i);
    if (whereMatch) { whereClause = whereMatch[1].trim(); }

    if (whereClause) rows = rows.filter(r => matchCondition(r, whereClause, params));
    if (/COUNT\s*\(/i.test(selectClause)) return { rows: [{ count: String(rows.length), total: rows.length }], rowCount: 1 };

    const sumMatch = selectClause.match(/SUM\s*\(\s*([\w."]+)\s*\)/i);
    if (sumMatch) {
      const col = cleanColName(sumMatch[1]);
      const sum = rows.reduce((acc, r) => acc + (Number(r[col]) || 0), 0);
      return { rows: [{ sum, total: sum, coalesce: sum }], rowCount: 1 };
    }

    if (orderClause) {
      const firstOrder = splitTopLevel(orderClause, ",")[0];
      const [rawCol, dirToken] = firstOrder.split(/\s+/);
      const col = cleanColName(rawCol);
      const desc = /^DESC$/i.test(dirToken || "");
      rows.sort((a, b) => {
        const va = a[col], vb = b[col];
        if (va === vb) return 0;
        if (va === null || va === undefined) return 1;
        if (vb === null || vb === undefined) return -1;
        if (typeof va === "number" && typeof vb === "number") return desc ? vb - va : va - vb;
        return desc ? String(vb).localeCompare(String(va)) : String(va).localeCompare(String(vb));
      });
    }
    if (limitCount !== null && !Number.isNaN(limitCount)) rows = rows.slice(0, limitCount);
    return { rows, rowCount: rows.length };
  }

  const updateMatch = normalized.match(/^UPDATE\s+([\w."]+)\s+SET\s+([\s\S]+?)(?:\s+WHERE\s+([\s\S]+?))?(?:\s+RETURNING\s+[\s\S]+)?$/i);
  if (updateMatch) {
    const table = cleanColName(updateMatch[1]);
    const setClause = updateMatch[2].trim();
    const whereClause = (updateMatch[3] || "").trim();
    if (!Array.isArray(store[table])) store[table] = [];
    const assignments = splitTopLevel(setClause, ",").map(item => {
      const eqIdx = item.indexOf("=");
      return { col: cleanColName(item.slice(0, eqIdx)), valExpr: item.slice(eqIdx + 1).trim() };
    });
    const updatedRows = [];
    store[table] = store[table].map(row => {
      if (whereClause && !matchCondition(row, whereClause, params)) return row;
      const nextRow = { ...row, updated_at: new Date().toISOString() };
      for (const { col, valExpr } of assignments) nextRow[col] = parseLiteral(valExpr, params);
      updatedRows.push(clone(nextRow));
      return nextRow;
    });
    saveDatabase(store);
    return { rows: updatedRows, rowCount: updatedRows.length };
  }

  const deleteMatch = normalized.match(/^DELETE\s+FROM\s+([\w."]+)(?:\s+WHERE\s+([\s\S]+?))?(?:\s+RETURNING\s+[\s\S]+)?$/i);
  if (deleteMatch) {
    const table = cleanColName(deleteMatch[1]);
    const whereClause = (deleteMatch[2] || "").trim();
    if (!Array.isArray(store[table])) store[table] = [];
    const deletedRows = [];
    store[table] = store[table].filter(row => {
      const matches = !whereClause || matchCondition(row, whereClause, params);
      if (matches) { deletedRows.push(clone(row)); return false; }
      return true;
    });
    saveDatabase(store);
    return { rows: deletedRows, rowCount: deletedRows.length };
  }

  return { rows: [], rowCount: 0 };
}

class LocalPool {
  async query(sql, params = []) { return executeLocalQuery(sql, params); }
  async connect() { return { query: (sql, params = []) => executeLocalQuery(sql, params), release: () => {} }; }
  on() { return this; }
  async end() {}
}

module.exports = { LocalPool, executeLocalQuery, getStore, saveDatabase, pool: new LocalPool() };
