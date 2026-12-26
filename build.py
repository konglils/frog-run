from pathlib import Path
base = Path(__file__).parent
src = base/'src'
html = (src/'template.html').read_text()
js = '\n'.join((src/(file+'.js')).read_text() for file in ('glyphs','art','world','sprites','ui','play','game'))
(base/'dist').mkdir(exist_ok=True)
(base/'dist'/'index.html').write_text(html.replace('/* GAME */',js))
