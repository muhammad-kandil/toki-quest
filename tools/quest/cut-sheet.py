import sys
from PIL import Image
from rembg import remove, new_session
sheet,prefix,cols,rows,names=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5].split(',')
im=Image.open(sheet).convert('RGB'); W,H=im.size; s=new_session('isnet-general-use')
k=0
for r in range(rows):
  for c in range(cols):
    cell=im.crop((c*W//cols, r*H//rows, (c+1)*W//cols, (r+1)*H//rows))
    out=remove(cell, session=s, post_process_mask=True)
    bb=out.getbbox(); out=out.crop(bb)
    out.save(f'{prefix}-{names[k]}.png'); print(names[k], out.size); k+=1
