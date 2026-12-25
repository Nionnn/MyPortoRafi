#!/bin/zsh -l
set -e
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
node_supported() {
  command -v "$1" >/dev/null 2>&1 &&
    "$1" -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 13) ? 0 : 1)'
}
if ! node_supported node; then
  for folder in "$HOME"/.local/share/fnm/node-versions/v*/installation/bin(NOn) "$HOME"/.nvm/versions/node/v*/bin(NOn); do
    if node_supported "$folder/node"; then
      export PATH="$folder:$PATH"
      break
    fi
  done
fi
if ! node_supported node; then
  echo "Instal Node.js 24 atau yang lebih baru dari https://nodejs.org/ lalu buka pintasan lagi."
  exit 1
fi
if [[ ! -x node_modules/.bin/next || ! -d node_modules/nodemailer ]]; then
  echo "Menyiapkan portofolio untuk pertama kali…"
  npm ci --no-audit --no-fund
fi
if [[ ! -f .next/BUILD_ID || ! -f public/pdf.worker.min.mjs ]]; then
  echo "Menyiapkan tampilan…"
  npm run build
fi
exec node scripts/launch.mjs
