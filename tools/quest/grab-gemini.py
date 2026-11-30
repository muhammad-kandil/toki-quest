import json,sys,base64,re
src,out=sys.argv[1],sys.argv[2]
d=json.load(open(src))
t=d[0]['text'] if isinstance(d,list) else d
m=re.search(r'data:image/\w+;base64,([A-Za-z0-9+/=]+)',t)
open(out,'wb').write(base64.b64decode(m.group(1)))
from PIL import Image; im=Image.open(out); print(out, im.size)
