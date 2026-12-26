// UI is composited directly on the display canvas. Keep small CJK counters
// open and size the type in CSS pixels, regardless of the game's pixel grid.
const face='"Frog SC","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
function lettering(ctx,px,tracking=0){
  ctx.font='700 '+round(px)+'px '+face;
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  ctx.lineJoin='round';ctx.miterLimit=2;
  if('letterSpacing' in ctx)ctx.letterSpacing=tracking+'px'
}
function wordWidth(str,px){
  c.save();lettering(c,px);
  const width=c.measureText(str).width;
  c.restore();return width
}
function writeText(str,x,y,px,fill=white,edge=ink,limit=Infinity,tracking=0){
  str=String(str);px=max(1,round(px));
  c.save();lettering(c,px,tracking);
  let m=c.measureText(str);
  if(m.width>limit){
    px=max(1,floor(px*limit/m.width));
    lettering(c,px,tracking);m=c.measureText(str)
  }
  const baseline=round((y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)*dpr)/dpr;
  x=round(x*dpr)/dpr;
  if(edge){
    c.lineWidth=max(2.7,px*.18);
    c.strokeStyle=edge;c.strokeText(str,x,baseline)
  }
  c.fillStyle=fill;c.fillText(str,x,baseline);
  c.restore()
}
// The extra border and orange depth belong to the display lettering only.
function headline(str,x,y,px,bright=true,angle=0,lean=0){
  c.save();c.translate(x,y);c.rotate(angle);c.transform(1,0,lean,1,0,0);
  lettering(c,px,px*.058);
  const m=c.measureText(str),base=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  const left=px*.029,depth=px*.075;
  const gradient=c.createLinearGradient(0,-.49*px,0,.45*px);
  gradient.addColorStop(0,bright?'#fffba4':'#fffef4');
  gradient.addColorStop(.47,bright?'#ffe552':'#fffef4');
  gradient.addColorStop(.48,bright?'#ffd32a':'#d8f6ff');
  gradient.addColorStop(1,bright?'#ffac12':'#94d9ff');
  for(const [col,line,offset] of [[white,.265,depth],[white,.265,0],[ink,.18,depth],[ink,.18,0]]){
    c.strokeStyle=col;c.lineWidth=px*line;c.strokeText(str,left,base+offset)
  }
  c.fillStyle=bright?'#dc4a10':'#4378c6';c.fillText(str,left,base+depth);
  c.fillStyle=gradient;c.fillText(str,left,base);
  c.restore();
  return m.width
}
function bottomHint(str){
  const y=(sh+(Y+10)*sh/H)*.5;
  writeText(str,sw/2,y,clamp(zoom*11.6,15,34),white,'#502732',sw-16,.5)
}
