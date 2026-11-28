"""Summarise $SHOTS/matrix.json: per cell, then audits aggregated across cells."""
import collections
import json
import os
import re
import sys

d = json.load(open(os.path.join(os.environ.get('SHOTS', '/tmp/qa-shots'), sys.argv[1] if len(sys.argv) > 1 else 'matrix.json')))
seen = set()
small = collections.defaultdict(set)
over, off, un = [], collections.defaultdict(set), collections.defaultdict(set)
con = collections.defaultdict(set)
for r in d['results']:
    seen |= set(r['seen'])
    c = r['console']
    print(r['id'], r['seed'], 'ok' if r['ok'] else 'FAIL', 'scen', r.get('scenarios'), 'xp', r.get('xp'), 'still', r.get('openingStill'), r.get('endingStill'),
          'end', r.get('endAction'), 'hub', r.get('hubHotspots'), r.get('hubNoLabel'), 'fu', r.get('hubFollowUps'), 'beats', len(r.get('openingBeats') or []),
          'dir', r.get('dir'), 'seen', ','.join(r['seen']), 'console', [len(c[k]) for k in ('errors', 'warnings', 'failed', 'requests')], r['notes'])
    for n, a in r['audits'].items():
        if a['overflowX'] > 0:
            over.append((r['id'], n, a['overflowX']))
        for s in a['small']:
            small[re.sub(r' "[^"]*"', '', s).rsplit(' ', 1)[0] + ' @' + n].add(f"{r['vp']}:{s.rsplit(' ', 1)[1]}")
        for s in a['offscreen']:
            off[r['id'] + ':' + n].add(s)
        for s in a['unnamed']:
            un[n].add(s)
        for s in a['contrast']:
            con[(r['lang'], n)].add(s)
print('SEEN', sorted(seen))
print('OVERFLOW', over)
print('OFFSCREEN', dict(off))
print('UNNAMED', dict(un))
print('SMALL')
for k, v in sorted(small.items()):
    print('  ', k, sorted(v)[:6])
print('CONTRAST')
for k, v in con.items():
    for s in v:
        print('  ', k, s)
