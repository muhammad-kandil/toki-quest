import json,base64,re,sys
out=sys.argv[1]; parts={}
for f in sys.argv[2:]:
  t=json.load(open(f))[0]['text']; m=re.search(r"CHUNK(\d+):([A-Za-z0-9+/=:;,.]*)",t); parts[int(m.group(1))]=m.group(2)
s=''.join(parts[i] for i in sorted(parts)); open(out,'wb').write(base64.b64decode(s.split(',',1)[1]))
from PIL import Image; print(out, Image.open(out).size)
