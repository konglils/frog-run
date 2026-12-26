const latin={
  0:'0e1b1b1b1b1b0e',1:'040c1c0c0c0c1e',2:'1e03030e18181f',3:'1e03030e03031e',4:'06161b1b1f0303',
  5:'1f18181e03031e',6:'0f18181e1b1b0e',7:'1f030306060c0c',8:'0e1b1b0e1b1b0e',9:'0e1b1b0f03031e',
  A:'0e1b1b1f1b1b1b',B:'1e1b1b1e1b1b1e',C:'0f18181818180f',D:'1e1b1b1b1b1b1e',E:'1f18181e18181f',
  F:'1f18181e181818',G:'0f18181b1b1b0f',H:'1b1b1b1f1b1b1b',I:'1e0c0c0c0c0c1e',J:'070303031b1b0e',
  K:'1b1b1e1c1e1b1b',L:'1818181818181f',M:'111b1f1f1b1b1b',N:'11191d1f171313',O:'0e1b1b1b1b1b0e',
  P:'1e1b1b1e181818',R:'1e1b1b1e1c1e1b',S:'0f18180e03031e',T:'1f0c0c0c0c0c0c',U:'1b1b1b1b1b1b0e',
  V:'1b1b1b1b1b0e04',Y:'1b1b1b0e040404','!':'0c0c0c0c0c000c','+':'0004041f040400','/':'010302060c0818',' ':'00000000000000'
};
// Bitmap text uses the first edition's 11×11 hanzi and 5×7 arcade digits.
// Compose on the native display grid after the camera moves. Cache unscaled
// words and keep one pixel per stroke even at the smallest normal size.
const words=new Map();
function word(str,fill,edge,gap){
  str=String(str);
  const key=[str,fill,edge,gap].join('|');
  if(words.has(key))return words.get(key);
  const chars=[...str],han=chars.some(ch=>cn[ch]),height=han?11:7;
  gap=gap??(han?2:1);
  const width=chars.reduce((n,ch)=>n+(cn[ch]?11:5)+gap,-gap);
  let im=make(width,height,()=>{
    let x=0;
    for(const ch of chars){
      if(cn[ch]){
        cn[ch].forEach((bits,y)=>{
          for(let j=0;j<11;j++)if(bits&(1<<j))r(x+j,y,1,1,fill)
        });
        x+=11+gap
      }else{
        const rows=latin[ch].match(/../g);
        rows.forEach((row,y)=>{
          for(let j=0;j<5;j++)if(parseInt(row,16)&(16>>j))r(x+j,y+(han?2:0),1,1,fill)
        });
        x+=5+gap
      }
    }
  });
  if(edge)im=border(im,edge,1,1);
  im.em=han?11:9;
  if(words.size>=300)words.clear();
  words.set(key,im);return im
}
function pixelScale(im,px,limit=Infinity){
  const ideal=px*dpr/im.em;
  // Prefer integral device pixels. Where that would noticeably change the
  // size, use a nearest-neighbor pass at the requested physical resolution.
  const snapped=abs(round(ideal)-ideal)<.32?round(ideal):ideal;
  return min(max(1,snapped)/dpr,limit/im.width)
}
function wordWidth(str,px,gap){
  const im=word(str,white,ink,gap);
  return im.width*pixelScale(im,px)
}
function writeText(str,x,y,px,fill=white,edge=ink,limit=Infinity,gap){
  const im=word(str,fill,edge,gap),s=pixelScale(im,px,limit);
  const w=round(im.width*s*dpr),h=round(im.height*s*dpr);
  const left=round(x*dpr-w/2),top=round(y*dpr-h/2-(edge?s*dpr/2:0));
  c.drawImage(im,left/dpr,top/dpr,w/dpr,h/dpr)
}
function bottomHint(str){
  const y=(sh+(Y+10)*sh/H)*.5;
  writeText(str,sw/2,y,clamp(zoom*11,15,34),white,'#502732',sw-16)
}
