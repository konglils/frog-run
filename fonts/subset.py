"""Rebuild the 11×11 glyph table using Fusion Pixel 12px proportional SC."""
from pathlib import Path
import gzip
import json
import re
from PIL import Image, ImageDraw, ImageFont

base = Path(__file__).resolve().parent
with gzip.open(base / 'fusion-pixel-sc.ttf.gz', 'rb') as fp:
    font = ImageFont.truetype(fp, 12)
chars = set('！')
for p in (base.parent / 'src').glob('*.js'):
    chars.update(re.findall('[\u4e00-\u9fff]', p.read_text(encoding='utf-8')))

glyphs = {}
for ch in sorted(chars):
    im = Image.new('1', (12, 12))
    ImageDraw.Draw(im).text((0, -3), ch, font=font, fill=1)
    rows = [sum(1 << x for x in range(11) if im.getpixel((x, y))) for y in range(11)]
    if not any(rows):
        raise ValueError(f'Empty glyph for {ch}')
    glyphs[ch] = rows
(base / 'pixel.json').write_text(json.dumps(glyphs, ensure_ascii=False, separators=(',', ':'))+'\n', encoding='utf-8')
