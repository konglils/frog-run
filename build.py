from pathlib import Path
import base64
import json
import wave

base = Path(__file__).parent
src = base/'src'
glyphs = json.loads((base/'fonts'/'pixel.json').read_text(encoding='utf-8'))
html = (src/'template.html').read_text(encoding='utf-8')
with wave.open(str(base/'audio'/'voice.wav'), 'rb') as wav:
    assert wav.getnchannels() == 1 and wav.getsampwidth() == 2
    rate, frames = wav.getframerate(), wav.getnframes()
    raw = wav.readframes(frames)
cues = json.loads((base/'audio'/'cues.json').read_text(encoding='utf-8'))
for parts in cues.values():
    for start, end in parts:
        assert 0 <= start < end <= (frames+1)/rate
# Store the cleaned recording just once. No fetch or decoding race on the first tap.
data = f"const voiceRate={rate},voiceRanges={json.dumps(cues)},voicePCM='{base64.b64encode(raw).decode()}';"
with wave.open(str(base/'audio'/'effects.wav'), 'rb') as wav:
    assert wav.getnchannels()==1 and wav.getsampwidth()==2 and wav.getframerate()==rate
    fx_frames = wav.getnframes()
    fx_raw = wav.readframes(fx_frames)
effects = json.loads((base/'audio'/'effects.json').read_text(encoding='utf-8'))
assert all(0 <= start < start+length <= fx_frames for start,length in effects.values())
data += f"\nconst fxRanges={json.dumps(effects)},fxPCM='{base64.b64encode(fx_raw).decode()}';"
# Read the lossless strips baked by node art/bake.cjs. An indexed stream
# keeps the standalone game small without an asynchronous image-loading step.
from PIL import Image
import itertools
art = base/'art'/'cels'
palette = {}
sheets = json.loads((art/'frames.json').read_text(encoding='utf-8'))
for name, spec in sheets.items():
    w,h,x,y,count,cols = spec
    with Image.open(art/(name+'.png')) as im:
        assert im.mode=='RGBA' and im.size==(w*cols,h*((count+cols-1)//cols))
        encoded = bytearray()
        for color, group in itertools.groupby(im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()):
            index = palette.setdefault(color,len(palette))
            n = sum(1 for pixel in group)
            while n:
                batch = min(n,255)
                encoded.extend((batch,index))
                n -= batch
        spec.append(base64.b64encode(encoded).decode())
data += f"\nconst celPalette={json.dumps(list(palette))},celData={json.dumps(sheets)};"
credits = (base/'audio'/'SOURCES.md').read_text(encoding='utf-8')+'\n'+(base/'fonts'/'OFL.txt').read_text(encoding='utf-8')
js = '\n'.join((src/(file+'.js')).read_text(encoding='utf-8') for file in ('art','type','logo','world','shore','sprites','cels','gear','ui','voices','effects','play','opening','game'))
missing = sorted({ch for ch in js if '\u4e00' <= ch <= '\u9fff'} - glyphs.keys())
if missing:
    raise ValueError(f"Run python3 fonts/subset.py to add missing glyphs: {''.join(missing)}")
(base/'dist').mkdir(exist_ok=True)
code = '/*\n'+credits+'*/\n'+data+'\nconst cn='+json.dumps(glyphs,ensure_ascii=False)+';\n'+js
(base/'dist'/'index.html').write_bytes(html.replace('/* GAME */',code).encode('utf-8'))
