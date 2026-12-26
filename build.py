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
js = '\n'.join((src/(file+'.js')).read_text() for file in ('glyphs','art','world','shore','sprites','gear','ui','voices','play','game'))
(base/'dist').mkdir(exist_ok=True)
(base/'dist'/'index.html').write_text(html.replace('/* GAME */',data+'\n'+js))
