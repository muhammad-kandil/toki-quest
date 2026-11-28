# Draw red boxes (CSS px coords, DSF 2) with issue-id tags onto review screenshots.
import os
from PIL import Image, ImageDraw, ImageFont
B = '/tmp/claude-0/-home-claude/f223db6b-5c5f-5fde-b59f-83dfa33be3b3/scratchpad/layrev'
OUT = '/home/claude/toki-quest/.claude/worktrees/agent-a57aee6ce73f630c1/docs/design/review/layout/shots'
os.makedirs(OUT, exist_ok=True)
try:
    FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception:
    FONT = ImageFont.load_default()
RED, BLUE = (230, 20, 40), (30, 110, 230)

# (out, src, crop css (x,y,w,h) or None, [(x,y,w,h,tag,color)])
SPECS = [
    ('L01-markers-320-en.png', '320-en-s32/15-hub-l01.png', (0, 90, 320, 175), [
        (31, 188, 50, 56, 'Ahmed', BLUE), (92, 188, 50, 56, 'Sara', BLUE), (153, 188, 50, 56, 'Omar', BLUE),
        (58, 218, 54, 19, 'L-01', RED), (126, 218, 40, 19, 'L-01', RED), (61, 168, 48, 48, '', RED), (122, 168, 48, 48, '', RED)]),
    ('L01-markers-390-en.png', '390-en-s32/15-hub-l01.png', (0, 90, 390, 200), [
        (38, 198, 60, 68, 'Ahmed', BLUE), (112, 198, 60, 68, 'Sara', BLUE), (186, 198, 60, 68, 'Omar', BLUE),
        (76, 230, 54, 19, 'L-01', RED), (157, 230, 40, 19, 'L-01', RED), (79, 180, 48, 48, '', RED), (153, 180, 48, 48, '', RED)]),
    ('L01-markers-390-ar.png', '390-ar-s32/15-hub-l01.png', (0, 90, 390, 200), [
        (38, 198, 60, 68, 'أحمد', BLUE), (112, 198, 60, 68, '', BLUE), (76, 230, 54, 19, 'L-01', RED), (157, 230, 40, 19, 'L-01', RED)]),
    ('L02-L10-header-scene-320-en.png', '320-en-s32/15-hub-l01.png', (0, 0, 320, 265), [
        (68, 36, 84, 32, 'L-02', RED), (68, 68, 128, 24, 'L-02', RED), (296, 118, 24, 28, 'L-10', RED), (168, 104, 26, 22, 'L-10', RED)]),
    ('L02-header-320-ar.png', '320-ar-s32/15-hub-l01.png', (0, 0, 320, 110), [(120, 56, 132, 26, 'L-02', RED)]),
    ('L03-evidence-320-en.png', '320-en-s32/20-s1e1-investigate-solved.png', (0, 380, 320, 270), [
        (122, 448, 96, 30, 'L-03', RED), (14, 396, 294, 250, '', RED)]),
    ('L04-sort-320-en.png', '320-en-s6/34-s2e1-sort-filled.png', (0, 420, 320, 290), [
        (34, 565, 74, 20, 'L-04', RED), (108, 573, 70, 20, '', RED), (164, 565, 80, 20, '', RED), (242, 619, 68, 20, '', RED)]),
    ('L04-sort-320-ar.png', '320-ar-s6/34-s2e1-sort-filled.png', (0, 410, 320, 290), [(6, 576, 64, 24, 'L-04', RED)]),
    ('L05-termpass-320-en.png', '320-en-s32/95-pass-late.png', (0, 560, 320, 300), [
        (186, 700, 116, 128, 'L-05', RED), (186, 836, 116, 128, 'L-05', RED)]),
    ('L05-termpass-390-ar.png', '390-ar-s32/95-pass-late.png', (0, 420, 390, 300), [(14, 568, 150, 128, 'L-05', RED)]),
    ('L06-start-320-en.png', '320-en-s32/00-start.png', None, [
        (12, 8, 290, 64, 'L-06 dup title', RED), (30, 358, 240, 74, 'L-06', RED), (0, 548, 320, 20, 'CTA starts y=730', RED)]),
    ('L07-campus-320-en.png', '320-en-s32/02-campus-0.png', None, [
        (190, 16, 94, 30, 'L-07', RED), (8, 56, 112, 62, 'L-07', RED), (8, 512, 304, 56, 'L-07', RED), (118, 68, 134, 40, 'L-09', RED)]),
    ('L07-campus-largetext-320-en.png', 'late-320-en/campus-large.png', (0, 0, 320, 200), [(4, 26, 112, 140, 'L-07', RED), (200, 8, 70, 34, 'L-07', RED)]),
    ('L08-community-390-en.png', '390-en-s32/91-community-1.png', None, [(16, 76, 358, 52, 'L-08', RED), (0, 140, 390, 700, 'empty', RED)]),
    ('L11-locked-choices-390-en.png', '390-en-s32/19-s1e1-investigate-full.png', (0, 600, 390, 350), [(14, 716, 362, 148, 'L-11', RED)]),
    ('L14-endcard-actions-390-en.png', '390-en-s32/87-endcard-full.png', (0, 1580, 390, 900), [
        (30, 1612, 330, 48, 'primary', RED), (12, 2390, 172, 52, 'L-14 2nd primary', RED), (12, 1770, 250, 56, 'L-14', RED)]),
    ('L15-continue-ghost-390-en.png', '390-en-s32/28-s1-done.png', None, [(14, 478, 362, 50, 'L-15', RED)]),
    ('L19-ar-name-largetext-390-ar.png', 'late-390-ar/campus-large.png', (0, 560, 390, 160), [(166, 648, 144, 26, 'L-19', RED), (8, 676, 136, 40, 'L-19', RED)]),
    ('L20-toast-cert-320-en.png', 'late-320-en/cert-full.png', (0, 420, 320, 282), [(20, 576, 280, 70, 'L-20', RED)]),
    ('L13-ending-390-ar.png', '390-ar-s32/85-ending-film.png', (0, 0, 390, 420), [(336, 12, 46, 30, 'L-13', RED), (176, 100, 70, 44, 'L-13', RED)]),
    ('L12-numerals-390-ar.png', '390-ar-s32/18-s1e1-investigate.png', (0, 180, 390, 400), [(300, 520, 80, 22, 'L-12', RED), (268, 428, 70, 22, 'L-12', RED)]),
    ('L18-settings-320-en.png', 'late-320-en/settings.png', None, [(24, 530, 300, 22, 'L-18', RED), (0, 552, 320, 16, 'Close below fold', RED)]),
    ('L17-pattern-320-en.png', '320-en-s6/63-s5e1-pattern-filled.png', (0, 620, 320, 120), [(138, 646, 168, 18, 'L-17', RED)]),
]


def draw(spec):
    out, src, crop, boxes = spec
    im = Image.open(os.path.join(B, src)).convert('RGB')
    d = ImageDraw.Draw(im)
    for (x, y, w, h, tag, col) in boxes:
        X, Y, W, H = x * 2, y * 2, w * 2, h * 2
        d.rectangle([X, Y, X + W, Y + H], outline=col, width=4)
        if tag:
            try:
                tw = d.textlength(tag, font=FONT)
            except Exception:
                tw = 8 * len(tag)
            ty = Y - 28 if Y > 30 else Y + H + 2
            d.rectangle([X, ty, X + tw + 10, ty + 26], fill=col)
            d.text((X + 5, ty + 1), tag, fill=(255, 255, 255), font=FONT)
    if crop:
        x, y, w, h = crop
        im = im.crop((x * 2, y * 2, min(im.width, (x + w) * 2), min(im.height, (y + h) * 2)))
    im.save(os.path.join(OUT, out), optimize=True)
    return out


if __name__ == '__main__':
    import sys
    only = sys.argv[1:]
    for s in SPECS:
        if not only or s[0] in only:
            print(draw(s))
