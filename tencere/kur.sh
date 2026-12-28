#!/usr/bin/env bash
# One-time setup in a fresh environment. Run inside proje/. Prints what is missing instead of failing silently.
cd "$(dirname "$0")"
command -v node >/dev/null || echo "MISSING: node 18+"
command -v ffmpeg >/dev/null || echo "MISSING: ffmpeg (apt-get install ffmpeg, or npm i ffmpeg-static and add it to PATH)"
python3 -c "import numpy, PIL" 2>/dev/null || python3 -m pip install -q numpy pillow || echo "MISSING: python3 numpy + pillow"
NODE_PATH="$(npm root -g)" node -e "require('playwright')" 2>/dev/null && { mkdir -p node_modules; [ -e node_modules/playwright ] || ln -s "$(npm root -g)/playwright" node_modules/playwright; } || npm i --no-audit --no-fund
python3 build.py && echo "build ok"
node render.mjs stills/test "5" && echo "READY: test frame in stills/test" || { npx playwright install chromium; node render.mjs stills/test "5" && echo READY; }
