const accent=make(12,19,()=>{
  line(3,0,10,5,'#fff',2);r(4,2,5,2,white);r(0,10,8,3,white);line(2,11,9,10,white,2);
  line(5,17,10,15,white,2)
});
const playIcon=border(make(10,13,()=>{
  poly(white,0,0,2,0,10,6,10,7,2,13,0,13);
}),ink,1,1);
function bigButton(text,secondary=false){
  let base=make(106,34,()=>{
    box(0,0,106,34,6,ink);box(2,2,102,29,5,secondary?'#6bb7df':'#dd6411');
    box(2,2,102,25,5,secondary?'#c5edff':'#ffae0f');
    box(3,2,100,22,5,secondary?'#fffdf1':'#ffcf22');
    box(3,2,100,13,4,secondary?'#fffdf1':'#ffdd3c');
    r(7,2,92,2,secondary?'white':'#fff795');r(5,4,5,2,white);r(11,4,3,1,white);
    r(3,7,2,13,secondary?'#fff':'#ffea68');r(101,7,2,13,secondary?'#fff':'#ffe676');
    r(7,27,92,1,secondary?'#73c4dd':'#ef8217');
    if(!secondary)stamp(playIcon,13,7);
  });
  const im=document.createElement('canvas');
  im.className='caption';im.caption={base,text,secondary};
  return im
}
function buttonFace(im,w,h){
  const {base,text,secondary}=im.caption;
  im.width=round(w*dpr);im.height=round(h*dpr);
  const target=im.getContext('2d');
  target.imageSmoothingEnabled=false;
  target.drawImage(base,0,0,im.width,im.height);
  target.setTransform(im.width/w,0,0,im.height/h,0,0);
  const original=c;c=target;
  writeText(text,(secondary?.5:.58)*w,h*.434,h*.445,ink,null,w*.69,h*.03);
  c=original
}
function smallButton(type){
  return make(22,23,()=>{
    box(0,0,22,23,4,ink);box(1,1,20,20,4,ink);box(2,2,18,19,2,'#d59861');
    box(2,2,18,16,2,'#fff4d2');r(4,2,14,2,white);r(3,4,2,2,white);
    let m=ink;
    if(type==='sound'||type==='mute'){
      r(5,8,3,5,m);poly(m,7,8,10,5,11,5,11,16,10,16,7,13);
      if(type==='sound'){
        r(12,8,1,5,m);r(13,9,1,3,m);r(14,5,1,2,m);r(15,6,1,2,m);r(16,8,1,5,m);r(15,13,1,2,m);r(14,14,1,2,m)
      }else{line(13,8,16,11,m,2);line(16,8,13,11,m,2)}
    }else if(type==='pause'){
      r(7,5,3,11,m);r(12,5,3,11,m)
    }else{
      for(let dx of [-1,1])for(let dy of [-1,1]){
        let a=11+(dx<0?-6:1),b=10+(dy<0?-6:1),dir=(type==='full'?1:-1);
        r(a,b+(dy===dir?3:0),5,2,m);r(a+(dx===dir?3:0),b,2,5,m)
      }
    }
  })
}
const buttons={};
function button(name,aria,im,action){
  let el=document.createElement('button');
  el.type='button';el.id=name;el.hidden=true;el.setAttribute('aria-label',aria);
  el.title=aria;el.append(im);main.append(el);
  el.addEventListener('click',()=>{el.blur();initAudio();action()});
  buttons[name]=el;
}
function place(name,x,y,w){
  const el=buttons[name],im=el.firstChild;
  el.hidden=false;
  w=round(w);
  const h=round(w*(im.caption?34/106:im.height/im.width));
  if(im.caption)buttonFace(im,w,h);
  Object.assign(el.style,{left:round(x-w/2)+'px',top:round(y-h/2)+'px',width:w+'px',height:h+'px'});
}
function layout(){
  for(let button of Object.values(buttons))button.hidden=true;
  const safe=document.querySelector('#safe').getBoundingClientRect();
  let right=safe.right-pad-size/2,top=safe.top+pad+size/2;
  if(mode==='caught')return;
  const playable=mode==='run'||mode==='intro';
  place('audio',right-((canFull||playable)?size*1.27:0),top,size);
  if(playable||canFull)place(playable?'pause':'screen',right,top,size);
  if(mode==='menu'){
    place('start',sw*.5,btnY,btnWidth);
    const unit=menuScale();
    place('listen',sw*.5,sh*.495,66*unit);
  }
  if(mode==='pause'||mode==='over'){
    place(mode==='over'?'retry':'resume',sw*.5,sh*.5+panelScale*25,panelScale*98);
    place('home',sw*.5,sh*.5+panelScale*61,panelScale*84);
  }
}
function menuScale(){
  return min(sh/288*1.02,sw/141,(sh*.29-min(ui*1.05,sw/220)*34)/42)
}
function menuFrog(time){
  const portrait=H>400;
  const blink=mod(time,3.45)>3.31;
  const k=floor(time*(previewVoice?12:6))%14;
  const frame=blink?8:mod(time,3.45)<.10?9:(k<=7?k:14-k);
  drawCel(portrait?'portrait':'idle',frame,W/2,H*.495+(portrait?54:37)-round(voiceLevel()*4))
}
function menuArt(time){
  const u=ui,mx=sw/2,cy=sh*.495,ty=sh*.198;

  let level=voiceLevel(),y=cy+round(sin(time*3.5)*3+(previewVoice?4-level*4:0))*u;
  let ts=min(u*1.06,sw/240),subY=ty+ts*34;
  const size=round(ts*41);
  const w=headline('奶蛙快跑',mx,ty,size,true,0,-.085);
  const tagSize=max(13,round(ts*10.2));
  const tagWidth=wordWidth('FROG RUN',tagSize)+tagSize*1.68;
  writeText('FROG RUN',mx,subY,tagSize,white,'#28324b',sw*.6,tagSize*.21);
  for(const d of [-1,1]){
    c.save();c.translate(mx,ty);c.scale(d,1);
    center(accent,-w/2-ts*17,0,ts);
    r(tagWidth/2+ts*5,subY-ty-ts,ts*10,ts*2,white);c.restore()
  }
  let scale=menuScale();

  if(previewVoice){
    for(let i=-2;i<=2;i++){
      const h=round(1+(3-abs(i))*level*3);
      const x=mx+(32+i*3)*scale;
      r(x,y-(6+h/2)*scale,2*scale,h*scale,white)
    }
  }
  for(const [art,x,dy,angle,s] of [[cardIcon,-48,7,-.22,.78],[umbrellaIcon,-36,-17,-.38,.72],[mobileIcon,48,4,.25,.88]]){
    c.save();c.translate(round(mx+x*scale),round(cy+(dy+sin(time*3+x)*2)*scale));
    c.rotate(angle+sin(time*2+x)*.06);center(art,0,0,s*scale);c.restore()
  }
  for(let [x,dy,s,i] of [[-59,-12,.64,0],[35,-19,.85,1],[-32,20,.54,2],[32,21,.65,3],[-62,19,.48,4],[60,-10,.52,5]]){
    center(i>=4?twinkle:spark,mx+x*scale,cy+dy*scale,scale*s*(.91+.13*sin(i*2+time*4)));
  }
  bottomHint(mobile?'轻点跳跃  再点二段跳':'空格跳跃  再按二段跳')
}
function bestHud(){
  const safe=document.querySelector('#safe').getBoundingClientRect();
  const x=pad+safe.left,y=pad+safe.top+size*.5;
  const sc=clamp(zoom,1.55,3.4),font=clamp(round(sc*10),15,30);
  const labelWidth=wordWidth('最高分',font);
  center(trophy,x+8*sc,y,sc);
  const left=x+20*sc;
  writeText('最高分',left+labelWidth/2,y,font);
  const score=String(best).padStart(4,'0'),points=font*1.16;
  const scoreW=min(wordWidth(score,points),sw*.32);
  writeText(score,left+labelWidth+4*sc+scoreW/2,y,points,gold,ink,scoreW+.5)
}
