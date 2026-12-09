#!/usr/bin/env bash
set -e

REPO_URL="https://github.com/ARSHERDEV/proyecto-final-react.git"

# 1. Ubicar la carpeta raíz del proyecto
if [ -d "frontend" ] && [ -d "backend" ]; then
  ROOT_DIR="$(pwd)"
elif [ -d "../frontend" ] && [ -d "../backend" ]; then
  ROOT_DIR="$(cd .. && pwd)"
else
  echo "❌ No se encontraron las carpetas 'frontend' y 'backend'. Ejecuta este script dentro de 'envioeasy'."
  exit 1
fi

cd "$ROOT_DIR"
echo "📂 Carpeta raíz detectada: $ROOT_DIR"

# Limpiar scripts parciales anteriores para mantener el repositorio ordenado
rm -f subir_a_github.sh reemplazar_emojis_por_iconos.sh fix_authpage_showpass.sh \
      restaurar_version_emojis.sh conectar_logo.sh preparar_para_vercel.sh \
      activar_base_datos_propia.sh

# 2. Configurar .gitignore
echo "📝 1/6 Configurando .gitignore..."
cat << 'EOF' > .gitignore
# Dependencias
node_modules/
frontend/node_modules/
backend/node_modules/

# Compilados y caché
dist/
frontend/dist/
.vite/

# Variables de entorno y secretos
.env
*.env
.env.local

# Sistema y logs
.DS_Store
Thumbs.db
*.log
npm-debug.log*
EOF

# 3. Conectar el logo (corrigiendo doble extensión como logo.png.jpeg)
echo "🖼️  2/6 Conectando imagen del logo en frontend..."
node -e '
const fs = require("fs");
const path = require("path");

function findLogoFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findLogoFiles(full, results);
    } else if (/^logo\.(png\.jpeg|png\.jpg|jpeg|jpg|png|webp)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const candidates = [
  ...findLogoFiles("frontend/public"),
  ...findLogoFiles("frontend/src"),
  ...findLogoFiles("frontend/dist"),
];

if (candidates.length > 0) {
  const sourceLogo = candidates.find(f => /logo\.png\.jpe?g$/i.test(f)) || candidates[0];
  fs.mkdirSync("frontend/public/assets", { recursive: true });
  fs.copyFileSync(sourceLogo, "frontend/public/logo.png");
  fs.copyFileSync(sourceLogo, "frontend/public/assets/logo.png");

  for (const badPath of ["frontend/public/logo.png.jpeg", "frontend/public/assets/logo.png.jpeg", "frontend/public/logo.png.jpg"]) {
    if (fs.existsSync(badPath)) fs.unlinkSync(badPath);
  }
  console.log("✔ Logo listo en frontend/public/logo.png (origen:", sourceLogo + ")");
} else {
  console.log("ℹ️ No se encontró archivo de logo nuevo; conservando configuración actual.");
}

function updateLogoRefs(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      updateLogoRefs(full);
    } else if (/\.(jsx|tsx|js|ts|html)$/.test(entry.name)) {
      const orig = fs.readFileSync(full, "utf8");
      const updated = orig.replace(
        /(["\x27(])(?:\.\.?\/)*(?:public\/)?(?:assets\/)?logo\.(?:png\.jpe?g|jpe?g|png|webp)(["\x27)])/gi,
        "$1/logo.png$2"
      );
      if (updated !== orig) fs.writeFileSync(full, updated, "utf8");
    }
  }
}

updateLogoRefs("frontend/src");
if (fs.existsSync("frontend/index.html")) {
  const html = fs.readFileSync("frontend/index.html", "utf8");
  const updatedHtml = html.replace(
    /(["\x27])(?:\.\.?\/)*(?:public\/)?(?:assets\/)?logo\.(?:png\.jpe?g|jpe?g|png|webp)(["\x27])/gi,
    "$1/logo.png$2"
  );
  if (updatedHtml !== html) fs.writeFileSync("frontend/index.html", updatedHtml, "utf8");
}
'

# 4. Crear y conectar la base de datos propia JSON sin dependencia de SQL
echo "🗄️  3/6 Configurando base de datos propia (backend/localDb.js + backend/data/db.json)..."
node -e '
const fs = require("fs");
const path = require("path");

const pkgPath = path.join("backend", "package.json");
const pkg = fs.existsSync(pkgPath) ? JSON.parse(fs.readFileSync(pkgPath, "utf8")) : {};
const isESM = pkg.type === "module";

const engineCore = `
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
  if (/^\\$(\\d+)$/.test(t)) return params[Number(t.slice(1)) - 1];
  if (/^NULL$/i.test(t)) return null;
  if (/^TRUE$/i.test(t)) return true;
  if (/^FALSE$/i.test(t)) return false;
  if (/^(NOW\\(\\)|CURRENT_TIMESTAMP)$/i.test(t)) return new Date().toISOString();
  if (/^\x27([\s\S]*)\x27$/.test(t)) return t.slice(1, -1).replace(/\x27\x27/g, "\x27");
  if (/^-?\\d+(\\.\\d+)?$/.test(t)) return Number(t);
  return t;
}

function splitTopLevel(str, delimiter = ",") {
  const parts = [];
  let current = "", depth = 0, inQuote = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "\x27") {
      if (inQuote && str[i + 1] === "\x27") { current += "\x27\x27"; i++; continue; }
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
  return col.trim().replace(/^["\x60]|["\x60]$/g, "").split(".").pop();
}

function splitByKeyword(str, kw) {
  const parts = [];
  let current = "", depth = 0, inQuote = false;
  const rx = new RegExp("^\\\\b" + kw + "\\\\b", "i");
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "\x27") { inQuote = !inQuote; current += ch; continue; }
    if (!inQuote) {
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      else if (depth === 0 && (i === 0 || /\\s/.test(str[i - 1])) && rx.test(str.slice(i))) {
        parts.push(current.trim()); current = ""; i += kw.length - 1; continue;
      }
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function matchCondition(row, condStr, params) {
  const c = condStr.trim().replace(/^\\(+|\\)+$/g, "").trim();
  if (!c) return true;
  const orParts = splitByKeyword(c, "OR");
  if (orParts.length > 1) return orParts.some(p => matchCondition(row, p, params));
  const andParts = splitByKeyword(c, "AND");
  if (andParts.length > 1) return andParts.every(p => matchCondition(row, p, params));

  let m;
  if ((m = c.match(/^([\\w."]+)\\s+IS\\s+NULL$/i))) {
    const col = cleanColName(m[1]); return row[col] === null || row[col] === undefined;
  }
  if ((m = c.match(/^([\\w."]+)\\s+IS\\s+NOT\\s+NULL$/i))) {
    const col = cleanColName(m[1]); return row[col] !== null && row[col] !== undefined;
  }
  if ((m = c.match(/^([\\w."]+)\\s+IN\\s*\\(([^)]+)\\)$/i))) {
    const col = cleanColName(m[1]);
    const list = splitTopLevel(m[2], ",").map(v => parseLiteral(v, params));
    return list.some(v => String(row[col]) === String(v));
  }
  if ((m = c.match(/^([\\w."]+)\\s+(I?LIKE)\\s+(.+)$/i))) {
    const col = cleanColName(m[1]);
    const pattern = String(parseLiteral(m[3], params) ?? "").replace(/%/g, ".*").replace(/_/g, ".");
    const rx = new RegExp("^" + pattern + "$", m[2].toUpperCase() === "ILIKE" ? "i" : "");
    return rx.test(String(row[col] ?? ""));
  }
  if ((m = c.match(/^([\\w."]+)\\s*(=|!=|<>|>=|<=|>|<)\\s*(.+)$/))) {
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
  const normalized = String(sql).replace(/\\s+/g, " ").trim().replace(/;$/, "");
  const store = getStore();

  if (/^(CREATE|ALTER|DROP|BEGIN|COMMIT|ROLLBACK|SET)\\b/i.test(normalized)) {
    return { rows: [], rowCount: 0 };
  }

  const insertMatch = normalized.match(/^INSERT\\s+INTO\\s+([\\w."]+)\\s*\\(([^)]+)\\)\\s*VALUES\\s*\\((.+)\\)(?:\\s+RETURNING\\s+.+)?$/i);
  if (insertMatch) {
    const table = cleanColName(insertMatch[1]);
    if (!Array.isArray(store[table])) store[table] = [];
    const cols = splitTopLevel(insertMatch[2], ",").map(cleanColName);
    const valuesSegment = insertMatch[3].replace(/\\)\\s+RETURNING\\s+[\\s\\S]*$/i, "");
    const vals = splitTopLevel(valuesSegment, ",").map(v => parseLiteral(v, params));
    const newRow = { id: nextId(store[table]), created_at: new Date().toISOString() };
    cols.forEach((col, i) => { newRow[col] = vals[i] !== undefined ? vals[i] : null; });
    if (table === "shipments" && !newRow.status) newRow.status = "pendiente";
    store[table].push(newRow);
    saveDatabase(store);
    return { rows: [clone(newRow)], rowCount: 1 };
  }

  const selectMatch = normalized.match(/^SELECT\\s+([\\s\\S]+?)\\s+FROM\\s+([\\w."]+)(?:\\s+(?:AS\\s+)?(\\w+))?([\\s\\S]*)$/i);
  if (selectMatch) {
    const selectClause = selectMatch[1].trim();
    const table = cleanColName(selectMatch[2]);
    let rest = selectMatch[4] || "";
    if (!Array.isArray(store[table])) store[table] = [];
    let rows = enrichJoinedRows(table, clone(store[table]), store);

    let whereClause = "", orderClause = "", limitCount = null;
    const limitMatch = rest.match(/\\bLIMIT\\s+(\\$\\d+|\\d+)\\s*$/i);
    if (limitMatch) { limitCount = Number(parseLiteral(limitMatch[1], params)); rest = rest.slice(0, limitMatch.index).trim(); }
    const orderMatch = rest.match(/\\bORDER\\s+BY\\s+([\\s\\S]+)$/i);
    if (orderMatch) { orderClause = orderMatch[1].trim(); rest = rest.slice(0, orderMatch.index).trim(); }
    const whereMatch = rest.match(/\\bWHERE\\s+([\\s\\S]+)$/i);
    if (whereMatch) { whereClause = whereMatch[1].trim(); }

    if (whereClause) rows = rows.filter(r => matchCondition(r, whereClause, params));
    if (/COUNT\\s*\\(/i.test(selectClause)) return { rows: [{ count: String(rows.length), total: rows.length }], rowCount: 1 };

    const sumMatch = selectClause.match(/SUM\\s*\\(\\s*([\\w."]+)\\s*\\)/i);
    if (sumMatch) {
      const col = cleanColName(sumMatch[1]);
      const sum = rows.reduce((acc, r) => acc + (Number(r[col]) || 0), 0);
      return { rows: [{ sum, total: sum, coalesce: sum }], rowCount: 1 };
    }

    if (orderClause) {
      const firstOrder = splitTopLevel(orderClause, ",")[0];
      const [rawCol, dirToken] = firstOrder.split(/\\s+/);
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

  const updateMatch = normalized.match(/^UPDATE\\s+([\\w."]+)\\s+SET\\s+([\\s\\S]+?)(?:\\s+WHERE\\s+([\\s\\S]+?))?(?:\\s+RETURNING\\s+[\\s\\S]+)?$/i);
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

  const deleteMatch = normalized.match(/^DELETE\\s+FROM\\s+([\\w."]+)(?:\\s+WHERE\\s+([\\s\\S]+?))?(?:\\s+RETURNING\\s+[\\s\\S]+)?$/i);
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
`;

const localDbFileContent = isESM
  ? `import fs from "fs";\nimport path from "path";\nimport { fileURLToPath } from "url";\nconst __filename = fileURLToPath(import.meta.url);\nconst __dirname = path.dirname(__filename);\n${engineCore}\nexport { LocalPool, executeLocalQuery, getStore, saveDatabase };\nexport default new LocalPool();\n`
  : `const fs = require("fs");\nconst path = require("path");\n${engineCore}\nmodule.exports = { LocalPool, executeLocalQuery, getStore, saveDatabase, pool: new LocalPool() };\n`;

fs.writeFileSync(path.join("backend", "localDb.js"), localDbFileContent, "utf8");

let bcrypt = null;
try { bcrypt = require(path.resolve("backend/node_modules/bcryptjs")); } catch {
  try { bcrypt = require(path.resolve("backend/node_modules/bcrypt")); } catch {}
}
const defaultHash = bcrypt ? bcrypt.hashSync("123456", 10) : "123456";

const dbJsonPath = path.join("backend", "data", "db.json");
if (!fs.existsSync(dbJsonPath)) {
  fs.mkdirSync(path.dirname(dbJsonPath), { recursive: true });
  const initialData = {
    users: [
      { id: 1, name: "Administrador EnvíoEasy", username: "admin", email: "admin@envioeasy.com", password: defaultHash, role: "admin", phone: "3001112233", created_at: new Date().toISOString() },
      { id: 2, name: "Comercio El Poblado", username: "cliente", email: "cliente@envioeasy.com", password: defaultHash, role: "cliente", phone: "3004445566", created_at: new Date().toISOString() },
      { id: 3, name: "Carlos Restrepo (Moto)", username: "repartidor", email: "repartidor@envioeasy.com", password: defaultHash, role: "repartidor", phone: "3007778899", vehicle: "Yamaha FZ 2.0 - ABC12D", created_at: new Date().toISOString() }
    ],
    shipments: [
      { id: 1, client_id: 2, courier_id: null, origin: "Parque Lleras, El Poblado, Medellín", destination: "Parque Principal de Itagüí, Itagüí", package_description: "Caja mediana con accesorios electrónicos", recipient_name: "Laura Gómez", recipient_phone: "3112223344", distance_km: 8.4, price: 12500, courier_earnings: 10625, status: "pendiente", created_at: new Date().toISOString() },
      { id: 2, client_id: 2, courier_id: 3, origin: "Centro Comercial Viva Envigado", destination: "Estación Industriales, Medellín", package_description: "Sobre sellado con documentos urgentes", recipient_name: "Andrés Mejía", recipient_phone: "3125556677", distance_km: 5.2, price: 9000, courier_earnings: 7650, status: "en_camino", created_at: new Date(Date.now() - 3600000).toISOString() }
    ]
  };
  fs.writeFileSync(dbJsonPath, JSON.stringify(initialData, null, 2), "utf8");
}

function walkBackend(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "data" || entry.name === "localDb.js") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkBackend(full);
    else if (/\.js$/.test(entry.name)) {
      let code = fs.readFileSync(full, "utf8");
      if (!code.includes("new Pool(") || code.includes("LocalPool")) continue;

      const relToLocalDb = path.relative(path.dirname(full), path.join("backend", "localDb.js")).replace(/\\/g, "/");
      const importPath = relToLocalDb.startsWith(".") ? relToLocalDb : "./" + relToLocalDb;

      code = (isESM ? `import { LocalPool } from "${importPath}";\n` : `const { LocalPool } = require("${importPath}");\n`) + code;
      code = code.replace(
        /new\s+Pool\s*\([\s\S]*?\)/g,
        match => `(process.env.USE_SQL === "true" && process.env.DATABASE_URL ? ${match} : new LocalPool())`
      );
      fs.writeFileSync(full, code, "utf8");
      console.log("✔ Base de datos propia enlazada en:", full);
    }
  }
}
walkBackend("backend");

const envPath = path.join("backend", ".env");
if (fs.existsSync(envPath)) {
  let envContent = fs.readFileSync(envPath, "utf8");
  if (!/^USE_SQL=/m.test(envContent)) {
    envContent += "\nUSE_SQL=false\n";
    fs.writeFileSync(envPath, envContent, "utf8");
  }
}
'

# 5. Configurar Vercel para Frontend y Backend
echo "☁️  4/6 Preparando rutas y exportación para Vercel..."
cat << 'EOF' > frontend/vercel.json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
EOF

node -e '
const fs = require("fs");
const path = require("path");

// Reemplazar http://localhost:4000 en frontend/src de forma idempotente
function walkFrontend(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFrontend(full);
    else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) {
      const orig = fs.readFileSync(full, "utf8");
      if (orig.includes("import.meta.env.VITE_API_URL")) continue;

      let updated = orig
        .replace(/["\x27]http:\/\/localhost:4000([^"\x27]*)["\x27]/g, (_, rest) => {
          return "`${import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? \x27http://localhost:4000\x27 : \x27\x27)}" + rest + "`";
        })
        .replace(/`http:\/\/localhost:4000([^`]*)`/g, (_, rest) => {
          return "`${import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? \x27http://localhost:4000\x27 : \x27\x27)}" + rest + "`";
        });

      if (updated !== orig) {
        fs.writeFileSync(full, updated, "utf8");
        console.log("✔ Endpoint dinámico configurado en:", full);
      }
    }
  }
}
walkFrontend("frontend/src");

// Adaptar Express en backend para Vercel serverless
const pkg = JSON.parse(fs.readFileSync("backend/package.json", "utf8"));
const isESM = pkg.type === "module";
const candidates = [pkg.main, "server.js", "index.js", "app.js", "src/server.js", "src/index.js"].filter(Boolean);

for (const rel of candidates) {
  const full = path.join("backend", rel);
  if (!fs.existsSync(full)) continue;
  let code = fs.readFileSync(full, "utf8");
  if (!code.includes("express")) continue;

  if (code.includes("app.listen(") && !code.includes("process.env.VERCEL")) {
    code = code.replace(
      /^([ \t]*app\.listen\([\s\S]*?\n[ \t]*\}\);?)/m,
      "if (!process.env.VERCEL) {\n$1\n}"
    );
  }
  if (isESM && !/export\s+default\s+app\b/.test(code)) {
    code += "\nexport default app;\n";
  } else if (!isESM && !/module\.exports\s*=\s*app\b/.test(code)) {
    code += "\nmodule.exports = app;\n";
  }
  fs.writeFileSync(full, code, "utf8");
  console.log("✔ Express listo para Vercel en:", full);
  break;
}
'

# 6. Verificar compilación, base de datos y subir a GitHub
echo "🔍 5/6 Verificando compilación del frontend y lectura de base de datos..."
cd frontend && npm run build && cd ..

node -e '
const fs = require("fs");
const pkg = JSON.parse(fs.readFileSync("backend/package.json", "utf8"));
if (pkg.type === "module") {
  import("./backend/localDb.js").then(async ({ default: pool }) => {
    const res = await pool.query("SELECT * FROM users");
    console.log("✔ Base de datos propia operativa (" + res.rows.length + " usuarios cargados).");
  });
} else {
  const { pool } = require("./backend/localDb.js");
  pool.query("SELECT * FROM users").then(res => {
    console.log("✔ Base de datos propia operativa (" + res.rows.length + " usuarios cargados).");
  });
}
'

echo "🚀 6/6 Sincronizando cambios con GitHub..."
if [ ! -d ".git" ]; then
  git init
fi
[ -z "$(git config user.name)" ] && git config user.name "ARSHERDEV"
[ -z "$(git config user.email)" ] && git config user.email "arsherdev@users.noreply.github.com"

git branch -M main
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"

git add .
git commit -m "Configuracion completa: logo, base de datos propia y despliegue en Vercel" || echo "ℹ️ Sin cambios nuevos para confirmar."
git pull --rebase origin main 2>/dev/null || true
git push -u origin main

echo "✅ ¡Todo configurado y subido a GitHub! Ya puedes desplegar en Vercel."
