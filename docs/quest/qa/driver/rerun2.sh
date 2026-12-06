#!/bin/bash
cd /tmp/claude-0/s/330041142925/scratchpad/qa
while pgrep -f "beats.js W|beats.js V3" > /dev/null; do sleep 10; done
for pl in V4 V5 Rc1 Rc2 Rc3 Rmo; do for cfg in "en 390 844" "ar 390 844" "en 360 640" "ar 360 640"; do set -- $cfg; rm -rf shots/$pl/$1-$2; rm -f out/$pl-$1-$2.json; echo "$pl $1 $2 $3"; done; done | xargs -P 4 -L 1 bash -c 'timeout 900 node beats.js $0 $1 $2 $3 > logs/$0-$1-$2.log 2>&1'
echo done > logs/RERUN2_DONE
