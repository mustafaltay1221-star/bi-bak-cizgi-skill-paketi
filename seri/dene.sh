#!/bin/bash
# stills + contact sheet: bash dene.sh <slug> [frames|auto] [cols]   (auto = 3 pictures from every shot)
cd "$(dirname "$0")"; S=$1; F=${2:-auto}; O=videolar/$S/stills
[ "$F" = auto ] && F=$(node bilgi.mjs $S kareler)
rm -rf $O; WORKERS=4 node render.mjs $S $O "$F" 1 0.85 | sort | uniq -c; python3 ../tencere/sheet.py $O $O/sayfa.jpg ${3:-8}
