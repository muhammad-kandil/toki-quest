#!/bin/bash
cd /tmp/claude-0/s/330041142925/scratchpad/qa
rm -rf shots out/*.json logs; mkdir -p logs out shots
PLANS="W E V1 V2 V3 V4 V5 V7 Rc1 Rc2 Rc3 Rmo R75 R50"
for pl in $PLANS; do for cfg in "en 390 844" "ar 390 844" "en 360 640" "ar 360 640"; do set -- $cfg; echo "$pl $1 $2 $3"; done; done | xargs -P 3 -L 1 bash -c 'timeout 1500 node beats.js $0 $1 $2 $3 > logs/$0-$1-$2.log 2>&1'
echo ALLDONE > logs/ALLDONE
