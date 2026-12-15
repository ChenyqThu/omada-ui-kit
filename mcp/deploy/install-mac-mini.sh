#!/usr/bin/env bash
set -euo pipefail

# Idempotent Mac mini installer & updater for Omada UI Kit Remote MCP
# Endpoint: https://omada-uikit.chenge.ink/mcp  ->  http://127.0.0.1:7229
# Uses a dedicated Cloudflare Tunnel (`omada-uikit`) so existing tunnels remain untouched.

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

REPO_URL="${OMADA_UIKIT_REPO_URL:-https://github.com/ChenyqThu/omada-ui-kit.git}"
INSTALL_DIR="${OMADA_UIKIT_INSTALL_DIR:-$HOME/Projects/omada-ui-kit}"
STATE_DIR="${OMADA_UIKIT_MCP_STATE_DIR:-$HOME/.omada-ui-kit-mcp}"
HOSTNAME="${OMADA_UIKIT_HOSTNAME:-omada-uikit.chenge.ink}"
PUBLIC_URL="https://${HOSTNAME}"
PORT="${OMADA_UIKIT_PORT:-7229}"
TUNNEL_NAME="${OMADA_UIKIT_TUNNEL_NAME:-omada-uikit}"
TUNNEL_DIR="$HOME/.cloudflared/${TUNNEL_NAME}"
LAUNCH_AGENTS_DIR="$HOME/Library/LaunchAgents"
UID_NUM="$(id -u)"

echo "==> [1/6] Syncing repository into ${INSTALL_DIR}"
mkdir -p "$(dirname "$INSTALL_DIR")"
if [ -d "$INSTALL_DIR/.git" ]; then
  git -C "$INSTALL_DIR" fetch origin
  git -C "$INSTALL_DIR" checkout main
  git -C "$INSTALL_DIR" pull --ff-only origin main
else
  git clone "$REPO_URL" "$INSTALL_DIR"
fi

echo "==> [2/6] Installing dependencies & building dist/ standalone runtime + catalog"
cd "$INSTALL_DIR"
pnpm install --frozen-lockfile 2>/dev/null || pnpm install
pnpm build:lib
node "$INSTALL_DIR/scripts/sync-local-skill.mjs"

echo "==> [3/6] Initializing OAuth 2.1 + Owner API Key state in ${STATE_DIR}"
node "$INSTALL_DIR/mcp/admin-cli.mjs" init --state-dir "$STATE_DIR"

echo "==> [4/6] Configuring dedicated Cloudflare Tunnel (${TUNNEL_NAME} -> ${HOSTNAME})"
mkdir -p "$TUNNEL_DIR"
chmod 700 "$TUNNEL_DIR"

TUNNEL_ID="$(cloudflared tunnel list -o json 2>/dev/null | node -e '
  const data = JSON.parse(require("fs").readFileSync(0, "utf8") || "[]");
  const hit = data.find((t) => t.name === process.argv[1]);
  if (hit && hit.id) process.stdout.write(hit.id);
' "$TUNNEL_NAME")"

if [ -z "$TUNNEL_ID" ]; then
  echo "Creating new tunnel ${TUNNEL_NAME}..."
  cloudflared tunnel create --credentials-file "$TUNNEL_DIR/${TUNNEL_NAME}.json" "$TUNNEL_NAME"
  TUNNEL_ID="$(cloudflared tunnel list -o json | node -e '
    const data = JSON.parse(require("fs").readFileSync(0, "utf8") || "[]");
    const hit = data.find((t) => t.name === process.argv[1]);
    if (hit && hit.id) process.stdout.write(hit.id);
  ' "$TUNNEL_NAME")"
elif [ ! -f "$TUNNEL_DIR/${TUNNEL_NAME}.json" ] && [ -f "$HOME/.cloudflared/${TUNNEL_ID}.json" ]; then
  cp "$HOME/.cloudflared/${TUNNEL_ID}.json" "$TUNNEL_DIR/${TUNNEL_NAME}.json"
  chmod 600 "$TUNNEL_DIR/${TUNNEL_NAME}.json"
fi

if [ -z "$TUNNEL_ID" ]; then
  echo "ERROR: Could not resolve tunnel ID for ${TUNNEL_NAME}" >&2
  exit 1
fi

cloudflared tunnel route dns --overwrite-dns "$TUNNEL_NAME" "$HOSTNAME"

cat > "$TUNNEL_DIR/config.yml" <<EOF
tunnel: ${TUNNEL_ID}
credentials-file: ${TUNNEL_DIR}/${TUNNEL_NAME}.json
protocol: http2

ingress:
  - hostname: ${HOSTNAME}
    service: http://127.0.0.1:${PORT}
    originRequest:
      connectTimeout: 10s
      keepAliveTimeout: 90s
  - service: http_status:404
EOF

echo "==> [5/6] Installing launchd LaunchAgents"
mkdir -p "$LAUNCH_AGENTS_DIR" "$STATE_DIR/logs"

NODE_BIN="$(which node)"
CLOUDFLARED_BIN="$(which cloudflared)"

MCP_PLIST="$LAUNCH_AGENTS_DIR/ink.chenge.omada-uikit-mcp.plist"
cat > "$MCP_PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>ink.chenge.omada-uikit-mcp</string>
  <key>ProgramArguments</key>
  <array>
    <string>${NODE_BIN}</string>
    <string>${INSTALL_DIR}/mcp/server.mjs</string>
    <string>--port</string>
    <string>${PORT}</string>
    <string>--bind</string>
    <string>127.0.0.1</string>
    <string>--public-url</string>
    <string>${PUBLIC_URL}</string>
    <string>--state-dir</string>
    <string>${STATE_DIR}</string>
  </array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
  <key>WorkingDirectory</key>
  <string>${INSTALL_DIR}</string>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>ThrottleInterval</key>
  <integer>5</integer>
  <key>StandardOutPath</key>
  <string>${STATE_DIR}/logs/mcp.stdout.log</string>
  <key>StandardErrorPath</key>
  <string>${STATE_DIR}/logs/mcp.stderr.log</string>
</dict>
</plist>
EOF

TUNNEL_PLIST="$LAUNCH_AGENTS_DIR/ink.chenge.omada-uikit-tunnel.plist"
cat > "$TUNNEL_PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>ink.chenge.omada-uikit-tunnel</string>
  <key>ProgramArguments</key>
  <array>
    <string>${CLOUDFLARED_BIN}</string>
    <string>tunnel</string>
    <string>--config</string>
    <string>${TUNNEL_DIR}/config.yml</string>
    <string>--no-autoupdate</string>
    <string>run</string>
    <string>${TUNNEL_NAME}</string>
  </array>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>ThrottleInterval</key>
  <integer>5</integer>
  <key>StandardOutPath</key>
  <string>${STATE_DIR}/logs/tunnel.stdout.log</string>
  <key>StandardErrorPath</key>
  <string>${STATE_DIR}/logs/tunnel.stderr.log</string>
</dict>
</plist>
EOF

reload_agent() {
  local label="$1"
  local plist="$2"
  launchctl bootout "gui/${UID_NUM}/${label}" 2>/dev/null || true
  for _ in 1 2 3 4 5; do
    if launchctl bootstrap "gui/${UID_NUM}" "$plist" 2>/dev/null; then
      return 0
    fi
    sleep 1
  done
  echo "ERROR: Failed to bootstrap ${label}" >&2
  exit 1
}

reload_agent "ink.chenge.omada-uikit-mcp" "$MCP_PLIST"
reload_agent "ink.chenge.omada-uikit-tunnel" "$TUNNEL_PLIST"

echo "==> [6/6] Waiting for local health check http://127.0.0.1:${PORT}/health"
for _ in $(seq 1 20); do
  if curl -fsS "http://127.0.0.1:${PORT}/health"; then
    echo ""
    echo "DONE: Omada UI Kit MCP live at ${PUBLIC_URL}/mcp"
    exit 0
  fi
  sleep 1
done

echo "ERROR: Local health endpoint did not respond in time" >&2
tail -n 30 "$STATE_DIR/logs/mcp.stderr.log" 2>/dev/null || true
exit 1
