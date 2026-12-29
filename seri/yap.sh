#!/bin/bash
# whole video: bash yap.sh <slug> [output name]   -> videolar/<slug>/out/<name>.mp4 + kapak.jpg + qa.jpg
set -e; cd "$(dirname "$0")"; S=$1; V=videolar/$S; N=$(node bilgi.mjs $S ses | python3 -c "import json,sys;print(json.load(sys.stdin)['total'])")
python3 ses.py $S; rm -rf $V/frames; mkdir -p $V/out
WORKERS=4 node render.mjs $S $V/frames 0-$((N-1)) > $V/out/render.log; ! grep -E "ERR|PAGE" $V/out/render.log
node render.mjs $S $V/out cover > /dev/null
(cd $V && python3 ../../../tencere/finish.py ${2:-$S}) && rm -rf $V/frames
