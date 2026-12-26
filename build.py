from pathlib import Path
import base64
import json
import wave

base = Path(__file__).parent
src = base/'src'
html = (src/'template.html').read_text()
with wave.open(str(base/'audio'/'voice.wav'), 'rb') as wav:
    assert wav.getnchannels() == 1 and wav.getsampwidth() == 2
    rate, frames = wav.getframerate(), wav.getnframes()
    raw = wav.readframes(frames)
cues = json.loads((base/'audio'/'cues.json').read_text())
for parts in cues.values():
    for start, end in parts:
        assert 0 <= start < end <= (frames+1)/rate
# Store the cleaned recording just once. No fetch or decoding race on the first tap.
data = f"const voiceRate={rate},voiceRanges={json.dumps(cues)},voicePCM='{base64.b64encode(raw).decode()}';"
with wave.open(str(base/'audio'/'effects.wav'), 'rb') as wav:
    assert wav.getnchannels()==1 and wav.getsampwidth()==2 and wav.getframerate()==rate
    fx_frames = wav.getnframes()
    fx_raw = wav.readframes(fx_frames)
effects = json.loads((base/'audio'/'effects.json').read_text())
assert all(0 <= start < start+length <= fx_frames for start,length in effects.values())
data += f"\nconst fxRanges={json.dumps(effects)},fxPCM='{base64.b64encode(fx_raw).decode()}';"
credits = (base/'audio'/'SOURCES.md').read_text()
js = '/*\n'+credits+'*/\n'+'\n'.join((src/(file+'.js')).read_text() for file in ('glyphs','art','world','shore','sprites','frog','gear','ui','voices','effects','play','opening','game'))
(base/'dist').mkdir(exist_ok=True)
(base/'dist'/'index.html').write_text(html.replace('/* GAME */',data+'\n'+js))
