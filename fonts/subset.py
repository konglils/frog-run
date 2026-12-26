from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
import string
chars=set(string.digits+string.ascii_uppercase+'+ !！。，：×·')
for p in Path(__file__).resolve().parents[1].joinpath('src').iterdir():
 if p.is_file():
  chars.update(ch for ch in p.read_text() if '\u4e00'<=ch<='\u9fff')
font=TTFont('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',fontNumber=2)
opt=subset.Options()
opt.layout_features=[]
opt.name_IDs=[0,1,2,3,4,5,6,13,14]
sub=subset.Subsetter(options=opt)
sub.populate(text=''.join(sorted(chars)))
sub.subset(font)
for rec in font['name'].names:
 name={1:'Frog SC',3:'FrogSC-Bold-Subset',4:'Frog SC Bold',6:'FrogSC-Bold'}.get(rec.nameID)
 if name:rec.string=name.encode(rec.getEncoding())
font.flavor='woff'
font.save(Path(__file__).with_name('frog-sc.woff'))
assert not {c for c in chars if ord(c) not in font.getBestCmap()}
print('embedded font coverage',len(chars))
