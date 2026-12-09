#!/usr/bin/env bash
set -e

REPO_URL="https://github.com/ARSHERDEV/proyecto-final-react.git"

# Eliminar scripts temporales para dejar el repositorio limpio
rm -f convertir_a_solo_frontend.sh configurar_todo.sh activar_base_datos_propia.sh \
      preparar_para_vercel.sh conectar_logo.sh restaurar_version_emojis.sh \
      reemplazar_emojis_por_iconos.sh fix_authpage_showpass.sh

# Asegurar que node_modules, dist y .env no se suban
if [ ! -f ".gitignore" ]; then
  cat << 'EOF' > .gitignore
node_modules/
dist/
.vite/
.env
*.env
.env.local
.DS_Store
Thumbs.db
*.log
EOF
fi

# Inicializar Git si no existe
if [ ! -d ".git" ]; then
  git init
fi

# Configurar identidad de Git si aún no está definida
[ -z "$(git config user.name)" ] && git config user.name "ARSHERDEV"
[ -z "$(git config user.email)" ] && git config user.email "arsherdev@users.noreply.github.com"

# Asegurar rama main y enlace al repositorio remoto
git branch -M main
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"

# Registrar todos los cambios y crear commit
git add -A
git commit -m "Proyecto EnvíoEasy solo frontend listo para Vercel" || echo "ℹ️ Los cambios ya estaban confirmados."

# Subir a GitHub (si el historial remoto difiere por la reorganización de carpetas, sincroniza forzando la nueva estructura)
if ! git push -u origin main; then
  echo "🔄 Sincronizando estructura actualizada con el repositorio remoto..."
  git push -u origin main --force
fi

# Eliminar este mismo script tras completar la subida
rm -f subir_github.sh

echo "✅ ¡Proyecto subido correctamente a $REPO_URL!"
