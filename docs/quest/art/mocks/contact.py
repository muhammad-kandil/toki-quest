"""Quantise the rendered mocks (256 colours) and build contact.jpg: EN row over AR row, 8 screens each."""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont

d = sys.argv[1]
names = ['campus', 'intro', 'c1', 'c2', 'c3', 'c4', 'consequence', 'complete']
labels = ['Campus / subject picker', 'Mission intro', 'C1 · MCQ (0–2)', 'C2 · Order (2–5)', 'C3 · Drop-down (5–7)', 'C4 · Match (7–10)', 'Consequence', 'Mission complete']
TW, TH, PAD, HEAD, LAB = 300, 649, 14, 70, 28
try:
    big = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 28)
    small = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
except OSError:
    big = small = ImageFont.load_default()
W = PAD + len(names) * (TW + PAD)
H = HEAD + 2 * (LAB + TH + PAD) + 30
sheet = Image.new('RGB', (W, H), (36, 22, 63))
dr = ImageDraw.Draw(sheet)
dr.text((PAD, 18), 'Alef Classroom Quest · key-screen mocks · 390×844 · EN (Mathematics, Ms. Sara) top · AR (Arabic, Ms. Mariam) bottom · stand-in art', fill=(185, 166, 221), font=big)
y = HEAD
for lang in ('en', 'ar'):
    for i, n in enumerate(names):
        f = glob.glob(os.path.join(d, f'*-{n}-{lang}.png'))[0]
        im = Image.open(f).convert('RGB')
        q = im.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
        q.save(f, optimize=True)
        x = PAD + i * (TW + PAD)
        dr.text((x, y + 4), f'{labels[i]} · {lang.upper()}', fill=(242, 238, 250), font=small)
        sheet.paste(im.resize((TW, TH), Image.LANCZOS), (x, y + LAB))
    y += LAB + TH + PAD
dr.text((PAD, H - 26), 'Layla · docs/quest/art/STYLE_GUIDE.md · painted art is stand-in (retired game scenes), production plates per ART_BRIEF.md', fill=(185, 166, 221), font=small)
sheet.save(os.path.join(d, 'contact.jpg'), quality=82, optimize=True)
print('contact.jpg', sheet.size)
