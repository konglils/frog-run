// Original voice cues and foley share one audio context. Controls are silent.
let audioCtx,output;
function initAudio(){
  if(muted)return;
  try{
    if(!audioCtx){
      audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      output=audioCtx.createGain();output.gain.value=.65;output.connect(audioCtx.destination);
    }
    if(mode!=='pause'&&audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
  }catch{}
}
function updateSpeaker(){
  let el=buttons.audio;
  el.replaceChildren(smallButton(muted?'mute':'sound'));
  el.title=muted?'开启音效':'关闭音效';
  el.setAttribute('aria-label',el.title);
}
function toggleSound(){
  muted=!muted;save('ddMute',Number(muted));initAudio();
  if(muted){stopVoices();clearEffects()}
  if(output)output.gain.value=muted?0:.65;
  updateSpeaker()
}
function screenState(){
  let active=!!(document.fullscreenElement||document.webkitFullscreenElement);
  let el=buttons.screen;
  el.title=active?'退出全屏':'全屏';
  el.setAttribute('aria-label',el.title);el.replaceChildren(smallButton(active?'exit':'full'));
}
async function fullscreen(){
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await(main.requestFullscreen||main.webkitRequestFullscreen).call(main);
  }catch{
    document.querySelector('#status').textContent='当前窗口不支持全屏';
    canFull=false;layout()
  }
}
document.addEventListener('fullscreenchange',screenState);
document.addEventListener('webkitfullscreenchange',screenState);
let canFull=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
let player,items,fx,seconds,travel,score,rings,points,nextX,wave,buffer,shake,catchTime,newBest;
let held=false,shield,glide,magnet,kit,sets,toast,reward;
const glideDuration=3.65,magnetDuration=3.4;
let lastBell=-1;
let toolIndex,nextTool,jumpIndex=0;
const startX=()=>round(min(W*.215,124));
const speed=()=>clamp(W*.426,144,207)+min(148,seconds*3.15)*clamp(W/444,.55,1);
const result=()=>floor(points);

function switchMode(m){
  mode=m;layout();
  document.querySelector('#status').textContent={
    menu:'铃铛余额'+balance+'，点击开始游戏',intro:'楼上的，下来搞核酸！',run:'跳过大狗和叮咚鸡，收集身份证、雨伞和手机。空中再点一次可二段跳。',pause:'游戏暂停，铃铛余额'+balance,
    caught:'被大白抓住了！',over:'游戏结束，本局得分'+score+'，获得铃铛'+rings+'，余额'+balance
  }[mode]
}
function start(){
  stopVoices();clearEffects();jumpIndex=0;
  player={h:0,v:0,jumps:0,landing:0};
  items=[];fx=[];
  seconds=travel=score=rings=points=buffer=shake=catchTime=0;
  lastBell=-1;
  held=shield=newBest=false;glide=magnet=sets=0;
  kit=new Set();toast=reward=null;acc=coastMix=0;
  nextX=0;wave=toolIndex=0;
  nextTool=5.5;
  switchMode('intro');beginOpening()
}
function enterCourse(){
  opening=null;acc=0;
  nextX=startX()+speed()*2.35;
  for(let time of [.85,1.12])items.push({kind:'bell',x:startX()+speed()*time,h:17});
  spawn();switchMode('run');
  puff(startX(),2,6,'dust')
}
function pause(){
  if(mode!=='run'&&mode!=='intro')return;
  held=false;switchMode('pause');
  if(audioCtx)audioCtx.suspend().catch(()=>{})
}
function resume(){
  if(mode!=='pause')return;
  last=performance.now();
  if(opening)opening.last=last;
  switchMode(opening?'intro':'run');initAudio()
}
function home(){
  opening=null;stopVoices();clearEffects();save('ddBest',best);switchMode('menu')
}
function finish(){
  // Keep the failure horn ringing under the score panel.
  switchMode('over')
}
// Spawn one encounter at a time. Between two double jumps, leave time to land.
function spawn(){
  while(nextX<W+160){
    const b=speed(),x=nextX,eta=seconds+(x-startX())/b;
    const difficulty=clamp((eta-4)/42,0,1);
    const ring=(dx,h)=>items.push({kind:'bell',x:x+b*dx,h});
    let interval;
    if(eta>=nextTool){
      // Items have their own jump arcs, so their voice can finish before a clear.
      const kind=kinds[toolIndex%3],high=kind!=='id';
      items.push({kind,x,h:high?136:92,double:high,lead:true});
      ring(-.24,high?84:62);ring(.25,high?118:65);
      interval=kind==='phone'?3.52:1.96;
      if(kind==='phone')for(let dx of [1.16,1.47,1.8,2.09,2.4])ring(dx,17);
      nextTool=eta+9.3+Math.random()*1.1;toolIndex++
    }else{
      const dog=wave===0||(wave>1&&Math.random()<.55);
      const high=wave>1&&(wave===3||Math.random()<.33+.36*difficulty);
      interval=wave===0?2.16:(high?1.77-.38*difficulty:1.57-.45*difficulty)+Math.random()*.16;
      const o={kind:dog?'dog':'chick',x,lead:true,double:high,wave,style:wave%3,interval};
      if(dog){
        o.size=high?2.83:2.04;
        o.reach=round(o.size*15);
      }else{
        o.reach=17;
        o.phase=Math.random()*2*PI;
        o.rate=3.1+Math.random()*1.2+difficulty;
      }
      items.push(o);
      if(high){ring(-.15,132);ring(.14,142)}
      else if(wave%3===1)ring(0,88);
      else {ring(-.14,81);ring(.14,81)}
    }
    nextX+=b*interval;
    wave++
  }
}
// Sine motion reaches zero speed at each change of direction. Measure the
// feet once per tick and use the same coordinates for drawing and contact.
function flightHeight(o,time=seconds){
  return o.double?45+31*sin(time*o.rate+o.phase):16+11*sin(time*o.rate+o.phase)
}
function checkObstacle(o,dx){
  const p=player;
  const dog=o.kind==='dog',diff=o.x-startX(),d=abs(diff);
  if(dog&&!o.warn&&diff<speed()*.86){
    o.warn=true;
    if(seconds-lastWoof>1.65){
      lastWoof=seconds;
      sound(o.style===1?'bark':'woof',.5,o.style===2?.92:1,.07)
    }
  }
  const bottom=dog?0:flightHeight(o);
  // The snout is lower than the ears. The haunches drop to the rear paws.
  const front=dog?diff/o.size:0;
  const dogTop=front>14?15:front>11?21:front>-3?27:front>-11?19:14;
  const top=dog?dogTop*o.size:bottom+32;
  const reach=dog?(diff>0?o.reach+7:o.reach):o.reach;
  if(d<reach&&p.h<top-2&&p.h+35>bottom+2){
    hitObstacle(o);return
  }
  if(diff<=0&&diff+dx>0)o.above=p.jumps>0&&p.h>=top-2;
  if(!o.cleared&&diff<=-reach){
    o.cleared=true;
    if(o.above){
      const alt=o.style===1;
      const cue=!dog?(alt?'chickAlt':'chick'):o.wave===0?'dogChant':
        o.interval>1.53?(alt?'dogCall2':'dogCall'):(alt?'dogAlt':'dog');
      say(cue,.64);
      points+=15;showGain(15);
      puff(startX()+5,player.h+15,4,'star')
    }
  }
}
function puff(x,h,n,type){
  for(let i=0;i<n;i++){
    const life=.19+Math.random()*.24;
    fx.push({x,h,kind:type,t:life,life,vx:Math.random()*61-41,vy:20+Math.random()*72})
  }
}
function notice(str,x,h){
  fx.push({kind:'label',str,x,h,t:.54,life:.54,vx:0,vy:31})
}
function showGain(value){
  // Merge overlapping score labels from tools and obstacle clears.
  let old=fx.find(f=>f.kind==='label'&&f.str.startsWith('+')&&f.t>.19);
  const x=startX()+31,h=player.h+(glide>0&&player.h>0?55:36);
  if(!old){notice('+'+value,x,h);return}
  old.str='+'+(Number(old.str)+value);
  old.h=clamp(old.h,h,h+14);
  old.t=old.life
}
function jump(){
  let p=player;
  if(p.jumps>=2){
    if(p.h<25&&p.v<0)buffer=.1;
    return;
  }
  p.jumps++;
  let again=p.jumps===2;
  p.v=again?350:370;
  p.landing=0;
  if(!again)jumpIndex++;
  jumpSound(again);
  puff(startX()-5,p.h+4,again?9:6,again?'star':'dust')
}
function takeTool(o){
  o.dead=true;
  const key=o.kind;
  if(kit.size===3)kit.clear();
  points+=30;kit.add(key);
  puff(o.x,o.h,14,'star');
  showGain(30);
  if(key==='id')shield=true;
  if(key==='umbrella')glide=glideDuration;
  if(key==='phone')magnet=magnetDuration;
  // Only a pickup can trigger these three original voice cuts.
  say(key,.04,true);toolSound(key);
  toast={key,ttl:1.85,info:gear[key].effect};
  if(kit.size===3){
    sets++;
    points+=100;
    reward={delay:1.9};say('code',2.02)
  }
}
function gearStep(dt){
  const beach=sets%2===1;
  if(!reward)coastMix=clamp(coastMix+(beach?1:-1)*dt*2,0,1);
  glide=max(0,glide-dt);magnet=max(0,magnet-dt);
  if(toast&&(toast.ttl-=dt)<=0){
    if(toast.key==='code')kit.clear();
    toast=null
  }
  if(reward&&(reward.delay-=dt)<=0){
    toast={key:'code',ttl:1.68,info:'集齐三件  +100'};
    reward=null;
    sound('sparkle',.65,.98);
    puff(startX(),player.h+25,24,'star')
  }
}
function hitObstacle(o){
  o.dead=true;
  if(shield){
    shield=false;shake=.11;
    sound('glass',.68,.94);sound('sparkle',.46,1.12,.04,.05);
    notice('抵挡！',startX()+5,player.h+44);puff(o.x,player.h+20,14,'star');
    return
  }
  // A hit ends simulation immediately. The chase is a separate, non-playable shot.
  held=false;catchTime=0;shake=.28;player.hitHeight=player.h;
  stopVoices();clearEffects();
  sound('thump',.85,.86,.04);say('ouch');
  player.impact=o;
  switchMode('caught')
}
function collect(b){
  if(b.dead)return;
  b.dead=true;rings++;earnBell();lastBell=seconds;
  bellSound();puff(b.x,b.h,5,'star')
}
function moveFX(dt){
  for(let f of fx){
    f.t-=dt;f.x+=f.vx*dt;f.h+=f.vy*dt;
    if(f.kind!=='label')f.vy-=230*dt
  }
  fx=fx.filter(f=>f.t>0)
}
// Physics is integrated in small fixed-size steps, including on slow displays.
function step(dt){
  let p=player;
  moveFX(dt);shake=max(0,shake-dt);
  if(mode==='caught'){
    const before=catchTime;
    catchTime+=dt;
    if(before<grabAt&&catchTime>=grabAt&&!document.hidden&&document.hasFocus()){
      sound('fail',.86,1,0)
    }
    if(catchTime>=1.83)finish();
    return
  }
  seconds+=dt;let b=speed();
  let dx=b*dt;
  travel+=dx;nextX-=dx;
  points+=dt*5;
  gearStep(dt);
  p.v-=925*dt;
  if(glide>0&&p.h>0)p.v=max(p.v,held?-31:-320);
  p.h+=p.v*dt;
  p.landing=max(0,p.landing-dt);
  buffer=max(0,buffer-dt);
  if(p.h<=0){
    if(p.jumps){
      sound('land',.31,1.18,.08);puff(startX()-4,2,5,'dust');p.landing=.115
    }
    p.h=p.v=p.jumps=0;
    if(buffer>0){jump();buffer=0}
  }
  if(p.h===0&&Math.random()<dt*11)puff(startX()-15,3,1,'dust');
  for(let o of items){
    o.x-=dx;
    let diff=o.x-startX();
    if(o.kind==='bell'){
      let dy=p.h+16-o.h;
      if(magnet>0&&abs(diff)<103&&abs(dy)<142)o.pulled=true;
      if(o.pulled){
        // Chase the frog even as its height or scroll speed changes.
        o.x+=dx;
        const dist=Math.hypot(o.x-startX(),dy);
        const k=min(1,(b+420)*dt/max(1,dist));
        o.x+=(startX()-o.x)*k;o.h+=dy*k;
        diff=o.x-startX();dy=p.h+16-o.h
      }
      if(abs(diff)<21&&abs(dy)<25)collect(o)
    }else if(kinds.includes(o.kind)){
      if(abs(diff)<22&&abs(p.h+18-o.h)<27)takeTool(o)
    }else{
      checkObstacle(o,dx);
      if(mode==='caught')break
    }
  }
  items=items.filter(o=>o.x>-65&&!o.dead);
  if(mode==='run')spawn();
  score=result();
  if(score>best){
    best=score;newBest=true;
    if(score%10===0)save('ddBest',best)
  }
  if(mode==='caught')save('ddBest',best)
}
// Double chevrons mark the obstacles that cannot be cleared in one normal hop.
const doubleMark=border(make(15,14,()=>{
  for(let y of [0,7]){
    poly('#ff842e',0,y+5,7,y,8,y,15,y+5,15,y+8,7,y+4,0,y+8);
    line(0,y+5,7,y,gold,2);line(7,y,13,y+4,gold,2);
    r(6,y,3,1,'#fff8ba')
  }
}),ink,1,1);
const heroShadow=make(34,7,()=>oval(16,3,16,3,'#52322275'));
const barrier=make(52,52,()=>{
  oval(26,26,25,25,'#0d9cf7');oval(26,26,24,24,'#c6fbff');
  c.globalCompositeOperation='destination-out';oval(26,26,22,22,'#fff');
  c.globalCompositeOperation='source-over';
  oval(26,26,22,22,'#2adbff30');r(9,12,3,6,white);r(11,10,4,3,white);
  r(14,8,6,3,white);r(42,34,2,5,white)
});
// Frame zero of the shared grab strip is the first glove contact.
const grabAt=.72,catchFPS=22;
const cameraZoom=()=>{const a=clamp((catchTime-grabAt)/.64,0,1);return a*a*(3-2*a)};
function drawCapture(){
  const t=catchTime,px=startX();
  if(t<.47){
    c.save();c.globalAlpha=clamp((.45-t)/.34,0,1);
    const o=player.impact;
    drawObstacle(o,o.x-speed()*t,seconds+t);
    c.restore();
    for(let i=0;i<11;i++){
      const a=i*PI*2/11,d=14+90*t;
      center(i%2?spark:twinkle,px+9+d*cos(a),Y-player.hitHeight-21+d*sin(a),1.07*(1-t/.47))
    }
  }
  const zoomIn=cameraZoom();
  if(zoomIn){
    r(0,0,W,H,'rgba(37,22,58,'+zoomIn*.23+')');
    for(let i=0;i<14;i++){
      const a=i*PI/7+t*.26,dist=44+5*sin(t*12+i);
      center(i%2?spark:twinkle,px+6+cos(a)*dist,Y-32+sin(a)*dist,zoomIn*(.47+.28*sin(i+t*9)))
    }
  }
  if(t<grabAt){
    const stumble=min(1,t/.53),arrive=min(1,t/grabAt);
    const x=px+22*(1-(1-stumble)**2),y=Y-player.hitHeight*(1-stumble)-sin(stumble*PI)*21;
    const gx=-37+(px+27)*arrive;
    center(heroShadow,gx,Y+1,1.22);center(heroShadow,x,Y+1,1-stumble*.1);
    drawCel('chase',t*22,gx,Y);
    drawCel('stumble',min(11,t*19),x,y);
    panicMarks(x,y,t)
  }else{
    const frame=min(sheets.grip.count-1,floor((t-grabAt)*catchFPS));
    const raise=clamp((frame-3)/6,0,1);
    center(heroShadow,px-10,Y+1,1.35);center(heroShadow,px+22,Y+1,1-.46*raise);
    drawCel('grip',frame,px-10,Y);
    panicMarks(px+22,Y-17*raise,t)
  }
}
function drawObstacle(o,x,t){
  const dog=o.kind==='dog',h=dog?0:flightHeight(o,t);
  center(heroShadow,x,Y+1,dog?o.size*.96:1-h/145);
  if(dog){
    const cadence=clamp(speed()/(o.double?9.4:7.1),21,34);
    drawCel(o.double?'dire':'hound',travel/(o.double?9.4:7.1)+(t-seconds)*cadence,x,Y);
    return o.double?80:58
  }
  drawCel('flight',t*23+o.phase*2,x,Y-h);
  return h+37
}
function drawRunner(px,y){
  const p=player;
  if(p.h>0){
    const f=p.v>300?1:p.v>220?2:p.v>140?3:p.v>60?4:p.v>0?5:
      p.v>-85?6:p.v>-155?7:p.v>-235?8:9;
    drawCel('jump',f,px,y)
  }else if(p.landing>0){
    drawCel('jump',min(12,10+floor((.115-p.landing)*26)),px,y)
  }else drawCel('run',travel/8,px,y)
}
function drawRun(){
  const px=startX(),t=seconds;
  if(mode==='caught'||mode==='over'){drawCapture();return}
  for(const o of items){
    if(o.kind==='dog'||o.kind==='chick'){
      const top=drawObstacle(o,o.x,t);
      if(o.double&&o.x>px+speed()*.13){
        center(doubleMark,o.x,Y-(top+11)+sin(t*9)*2)
      }
    }else if(o.kind==='bell'){
      const v=sin(t*5+o.x*.05);
      if(o.pulled)center(twinkle,o.x,Y-o.h,.62);
      center(bell,o.x,Y-o.h+v*1.6);
      if(v>.45)center(twinkle,o.x-6,Y-o.h-6,.47)
    }else pickupSprite(o)
  }
  const p=player,y=Y-p.h;
  center(heroShadow,px,Y+1,clamp(1-p.h/140,.42,1));
  if(shield)center(barrier,px,y-21);
  if(glide>0&&p.h>0){
    const top=y-56+sin(t*6);
    line(px+7,y-20,px,top,ink,3);line(px+8,y-20,px,top,gold,1);
    center(canopy,px,top-3,held?1.75:1.38)
  }
  drawRunner(px,y);
  if(magnet>0){
    center(mobileIcon,px+18,y-20,.59);
    for(let j=0;j<2;j++){
      const d=mod(t*26+j*9,18);
      c.globalAlpha=1-d/18;
      for(let i=-4;i<=4;i++)r(px+26+d-i*i*.15,y-21+i*1.5,2,2,'#fff');
    }
    c.globalAlpha=1
  }
  for(let f of fx){
    const v=f.t/f.life;
    if(f.kind==='label')continue;
    if(f.kind==='star')center(spark,f.x,Y-f.h,.58*v);
    else r(f.x,Y-f.h,3*v,3*v,'#fffcdfae')
  }
}
function worldText(){
  const sx=sw/W,sy=sh/H;
  const font=clamp(zoom*10.5,14,30);
  for(const o of items){
    if(!kinds.includes(o.kind)||o.x< -30||o.x>W+30)continue;
    const y=Y-o.h+sin(seconds*4+o.x*.014)*2;
    writeText(gear[o.kind].name,o.x*sx,(y-25)*sy,font,white,'#32263f')
  }
  for(const f of fx){
    if(f.kind!=='label')continue;
    c.save();c.globalAlpha=min(1,3*f.t/f.life);
    writeText(f.str,f.x*sx,(Y-f.h)*sy,font,gold);c.restore()
  }
}
function runHud(){
  let safe=document.querySelector('#safe').getBoundingClientRect();
  const x=safe.left+pad,y=safe.top+pad+size*.5,sc=clamp(zoom,1.47,3.7);
  // The card and bubble already show protection. No second status badge.
  const levels=[Number(shield&&kit.has('id')),glide/glideDuration,magnet/magnetDuration];
  for(let i=0;i<3;i++){
    const k=kinds[i],cx=x+(7+i*16)*sc,cy=y,lit=kit.has(k);
    const a=gear[k];
    box(cx-sc*7,cy-sc*7,sc*14,sc*14,round(sc*2.3),lit?'#8d5025':'#284b7f');
    box(cx-sc*6,cy-sc*6,sc*12,sc*12,round(sc*2),lit?'#ffe88e':'#4174aa');
    c.globalAlpha=lit?1:.53;
    center(a.im,cx,cy,sc*11/max(a.im.width,a.im.height));c.globalAlpha=1;
    if(levels[i]>0){
      r(cx-sc*6.5,cy+sc*8,sc*13,sc*2.4,ink);
      r(cx-sc*6,cy+sc*8.5,sc*12*levels[i],sc*1.4,a.color)
    }
  }
  const mid=sw/2,scoreSize=clamp(17*sc,24,58),digits=String(score).padStart(4,'0');
  writeText(digits,mid,y,scoreSize,white,ink,sw*.29);
  const count=String(balance),ringFont=clamp(10*sc,14,36);
  const numWidth=min(wordWidth(count,ringFont),sw*.52),ringY=y+scoreSize*.91;
  const pop=sin(PI*clamp((seconds-lastBell)/.24,0,1));
  center(bell,mid-(numWidth+4*sc)/2,ringY,(.74+.19*pop)*sc);
  writeText(count,mid+7*sc,ringY,ringFont,gold,ink,sw*.52);
  if(toast){
    const a=gear[toast.key],msg=a.name+'  '+toast.info;
    const font=clamp(10.5*sc,15,30),icon=font*1.48;
    const cy=ringY+font*2.1,h=round(font*1.96);
    const w=min(round(wordWidth(msg,font)+icon+font*2),sw-2*pad);
    const left=round(mid-w/2),top=round(cy-h/2),edge=max(2,round(font*.11));
    c.save();c.globalAlpha=clamp(toast.ttl*6,0,1);
    box(left,top,w,h,round(font*.42),ink);
    box(left+edge,top+edge,w-2*edge,h-2*edge,round(font*.34),'#25486c');
    center(a.im,left+font*.64+icon*.5,cy,icon/max(a.im.width,a.im.height));
    writeText(msg,mid+(icon+font*.5)/2,cy,font,white,null,w-icon-font*1.65);
    c.restore()
  }
  let hint=seconds<4?'跳过大狗和叮咚鸡':floor(seconds/5)%2?'集齐三件道具  加分':'铃铛可跨局累积';
  if(glide>0)hint='按住滑翔  松开降落';
  else if(magnet>0)hint='手机自动吸铃铛';
  if(items.some(o=>o.double&&o.x>startX()-10&&o.x<startX()+speed()*1.65)){
    hint='双箭头  空中再按一次'
  }
  bottomHint(hint)
}
const panel=make(166,174,()=>{
  box(0,0,166,174,9,ink);box(2,2,162,167,8,'#e29457');
  box(2,2,162,163,8,'#fff5cd');box(5,5,156,157,6,'#f3c780');
  box(6,6,154,155,5,'#fff1c4');r(17,40,132,1,'#f5bd73');
  box(14,73,138,19,4,'#ffdf88')
});
function drawPanel(){
  r(0,0,sw,sh,'#1b163589');
  let s=panelScale,mx=sw/2,my=sh/2;
  center(panel,mx,my,s);
  let paused=mode==='pause';
  writeText(paused?'游戏暂停':'游戏结束',mx,my-64*s,18*s,gold,ink,132*s,2);
  writeText('本局得分',mx-34*s,my-37*s,11*s,coffee,null,59*s);
  center(trophy,mx+11*s,my-37*s,.8*s);
  writeText('最高分',mx+40*s,my-37*s,11*s,coffee,null,42*s);
  writeText(score,mx-34*s,my-23*s,14*s,ink,null,60*s);
  writeText(best,mx+33*s,my-23*s,14*s,ink,null,60*s);
  center(bell,mx-57*s,my-4.5*s,.83*s);
  writeText('+'+rings,mx-33*s,my-4.5*s,11*s,coffee,null,30*s);
  writeText(unsaved?'临时':'余额',mx+1*s,my-4.5*s,11*s,coffee,null,25*s);
  writeText(balance,mx+39*s,my-4.5*s,11*s,ink,null,45*s);
  if(!paused&&newBest)writeText('新纪录!',mx,my-85*s,12*s,white,'#b92424')
}
