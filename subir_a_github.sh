#!/usr/bin/env bash
set -e

REPO_URL="https://github.com/ARSHERDEV/proyecto-final-react.git"

echo "📦 Configurando .gitignore para proteger node_modules y credenciales..."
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

echo "🔧 Inicializando repositorio Git..."
if [ ! -d ".git" ]; then
  git init
fi

# Configurar identidad local si aún no existe en tu máquina
if [ -z "$(git config user.name)" ]; then
  git config user.name "ARSHERDEV"
fi
if [ -z "$(git config user.email)" ]; then
  git config user.email "arsherdev@users.noreply.github.com"
fi

git branch -M main

# Vincular el repositorio remoto
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"

echo "➕ Agregando archivos y creando commit..."
git add .
git commit -m "Subida inicial: Proyecto EnvíoEasy (React + Node.js + PostgreSQL)" || echo "ℹ️ Sin cambios nuevos para confirmar."

# Si el repositorio en GitHub ya tenía un README.md inicial, lo integra sin abrir editor
git pull origin main --allow-unrelated-histories --no-edit 2>/dev/null || true

echo "🚀 Subiendo código a $REPO_URL..."
git push -u origin main

echo "✅ ¡Proyecto subido correctamente a GitHub!"
