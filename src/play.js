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
const glideDuration=3.65,magnetDuration=3.4,shieldCost=16;
let toolIndex,nextTool,jumpIndex=0;
const startX=()=>round(min(W*.215,124));
const speed=()=>clamp(W*.426,144,207)+min(148,seconds*3.15)*clamp(W/444,.55,1);
const result=()=>floor(points);
const liftScale=()=>clamp(H/288,1,1.19);
function switchMode(m){
  mode=m;layout();
  document.querySelector('#status').textContent={
    menu:'点击开始游戏',intro:'楼上的，下来搞核酸！',run:'跳过大狗和叮咚鸡，收集身份证、雨伞和手机。空中再点一次可二段跳。',pause:'游戏暂停',
    caught:'被大白抓住了！',over:'游戏结束，本局得分'+score
  }[mode]
}
function start(){
  stopVoices();clearEffects();jumpIndex=0;
  player={h:0,v:0,jumps:0,squish:0};
  items=[];fx=[];
  seconds=travel=score=rings=points=buffer=shake=catchTime=0;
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
  switchMode('over');
  stopVoices();clearEffects();
  if(!document.hidden&&document.hasFocus())sound('fail',.86,1,0);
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
function flightHeight(o){
  return o.double?45+31*sin(seconds*o.rate+o.phase):16+11*sin(seconds*o.rate+o.phase)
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
  // Combine rapid pickups so the phone never creates a pile of labels.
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
  p.squish=-.11;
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
  b.dead=true;rings++;points+=10;bellSound();
  puff(b.x,b.h,5,'star');showGain(10);
  if(rings%shieldCost===0){
    if(!shield){
      shield=true;notice('护盾',startX(),player.h+58);
      sound('sparkle',.58,1.12);puff(startX(),player.h+23,10,'star')
    }else{
      points+=30;showGain(30)
    }
  }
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
    catchTime+=dt;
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
  p.squish*=Math.pow(.0004,dt);
  buffer=max(0,buffer-dt);
  if(p.h<=0){
    if(p.jumps){
      sound('land',.31,1.18,.08);puff(startX()-4,2,5,'dust');p.squish=.15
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
const litShield=border(make(14,16,()=>{
  poly('#1d76d1',0,3,7,0,14,3,13,11,7,16,1,11);
  poly('#6cf2ff',0,2,7,0,14,2,12,10,7,14,2,10);
  poly('#159dff',2,4,7,2,12,4,11,9,7,12,3,9);
  line(4,7,6,9,white,2);line(6,9,9,5,white,2)
}),ink);
const unlitShield=make(litShield.width,litShield.height,()=>{
  stamp(tint(litShield,'#23375b'),0,0);
  poly('#5285ae',1,3,8,1,15,3,13,11,8,15,3,11);
  poly('#2f517b',3,5,8,3,13,5,11,10,8,13,5,10);
  line(6,8,9,8,'#d3ecff',2)
});
const cameraZoom=()=>{const a=clamp((catchTime-.72)/.68,0,1);return a*a*(3-2*a)};
function chaseCamera(){
  const k=cameraZoom();
  c.translate(0,Y-k*H*.082);
  c.scale(1+1.08*k,1+1.08*k);c.translate(0,-Y)
}
function drawCapture(){
  const t=catchTime,u=liftScale(),px=startX();
  const smooth=(a,b)=>{
    const v=clamp((t-a)/(b-a),0,1);return v*v*(3-2*v)
  };
  const arrive=smooth(.02,.80),grip=smooth(.62,.89),zoomIn=cameraZoom();
  const stumble=smooth(0,.53),raised=smooth(.87,1.21);
  const scale=u+(min(3.25,W/92,H/117)-u)*zoomIn;
  const floorY=Y-H*.082*zoomIn;
  const base=px+22*stumble;
  const ax=base+(W*.5-base)*zoomIn;
  const fx=ax+(1-grip)*sin(t*32)*4+16*scale*zoomIn;
  const gx=-43+(fx+43-32*scale)*arrive;
  const gy=floorY+sin(t*28)*(1-arrive)*3;
  const fy=floorY-(player.hitHeight*(1-stumble)+sin(stumble*PI)*21)*u-
    (16+sin(t*18)*1.5)*scale*raised;
  const f=floor(t*19)%8;
  if(t<.47){
    c.save();c.globalAlpha=1-smooth(.08,.45);
    const o=player.impact;
    drawObstacle(o,o.x-speed()*t,seconds+t,u);
    c.restore();
    for(let i=0;i<11;i++){
      const a=i*PI*2/11,d=14+90*t;
      center(i%2?spark:twinkle,px+9+d*cos(a),Y-(player.hitHeight+21)*u+d*sin(a),1.07*(1-t/.47))
    }
  }
  if(zoomIn){
    r(0,0,W,H,'rgba(37,22,58,'+zoomIn*.23+')');
    for(let i=0;i<14;i++){
      const a=i*PI/7+t*.26,dist=scale*(44+5*sin(t*12+i));
      center(i%2?spark:twinkle,ax+cos(a)*dist,gy-scale*32+sin(a)*dist,zoomIn*(.47+.28*sin(i+t*9)))
    }
  }
  center(heroShadow,gx,gy+1,scale*1.45);
  center(heroShadow,fx,floorY+1,scale*(1-.36*raised));
  // The far arm goes behind the frog. The nearer glove closes around its belly.
  c.save();c.translate(gx,gy);c.scale(scale,scale);
  center(guardRun[arrive<1?f%4:0],0,-35,1.18);
  if(arrive<1){
    for(let i=0;i<4;i++)r(-23-i*6,-18-i*7,13,2,'#fff8b9')
  }
  const reach=sin(t*19)*(1-grip);
  const gripY=-18-16*raised;
  sleeve(15,-32,26,-24-11*raised,33+11*grip,gripY-7+8*reach);
  c.restore();
  c.save();c.translate(fx,fy-20*scale);c.rotate((1-grip)*(.24+.15*sin(18*t))+.07*sin(27*t));
  center(frog[grip>.4?'held':'alarm'][f],0,0,(.50+grip*.06)*scale);
  c.restore();
  panicMarks(fx,fy-20*scale,.55*scale,t,true);
  c.save();c.translate(gx,gy);c.scale(scale,scale);
  sleeve(-15,-32,-6+8*grip,-16-6*raised,7+18*grip-7*reach,gripY-6*reach);
  if(grip>.75&&raised<.88)for(const x of [20,44])center(spark,x,gripY-5,.94*(1-raised));
  c.restore()
}
function drawObstacle(o,x,t,lift){
  const dog=o.kind==='dog',h=dog?0:flightHeight(o);
  const row=floor(t*(dog?12:10))%4;
  center(heroShadow,x,Y+1,dog?o.size*.96:1-h/145);
  if(dog){
    const art=dogs[o.style][row];
    stamp(art,x-art.width*o.size/2,Y-art.height*o.size*lift-(row%2),o.size,o.size*lift)
  }else{
    c.save();c.translate(round(x),round(Y-(h+17)*lift));c.scale(-1,lift);
    center(flyingBird[row],0,0,.61);c.restore()
  }
  return dog?o.size*29:h+37
}
function drawRun(){
  const px=startX(),t=seconds,lift=liftScale();
  if(mode==='caught'||mode==='over'){drawCapture();return}
  for(const o of items){
    if(o.kind==='dog'||o.kind==='chick'){
      const top=drawObstacle(o,o.x,t,lift);
      if(o.double&&o.x>px+speed()*.13){
        center(doubleMark,o.x,Y-(top+11)*lift+sin(t*9)*2)
      }
    }else if(o.kind==='bell'){
      const v=sin(t*5+o.x*.05);
      if(o.pulled)center(twinkle,o.x,Y-o.h*lift,.62);
      center(bell,o.x,Y-o.h*lift+v*1.6);
      if(v>.45)center(twinkle,o.x-6,Y-o.h*lift-6,.47)
    }else pickupSprite(o,lift)
  }
  const p=player,y=Y-p.h*lift;
  const pose=p.h>0?'leap':'run',phase=floor(t*18)%8;
  center(heroShadow,px,Y+1,clamp(1-p.h/140,.42,1));
  if(shield)center(barrier,px,y-21*lift,lift*(1+.035*sin(t*7)));
  if(glide>0&&p.h>0){
    const top=y-56*lift+sin(t*6);
    line(px+7,y-20,px,top,ink,3);line(px+8,y-20,px,top,gold,1);
    center(canopy,px,top-3,held?1.75:1.38)
  }
  c.save();c.translate(round(px),round(y));
  c.scale(1+p.squish,(1-p.squish)*lift);
  c.rotate(p.h>0?-p.v*.00041:.065);
  stamp(frog[pose][phase],-18,-40-(p.h===0?phase%2:0),.5);
  c.restore();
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
    if(f.kind==='label'){
      c.globalAlpha=min(1,3*v);
      center(label(f.str,gold),f.x,Y-f.h*lift,.94);c.globalAlpha=1;
    }else if(f.kind==='star'){
      center(spark,f.x,Y-f.h*lift,.58*v)
    }else r(f.x,Y-f.h*lift,3*v,3*v,'#fffcdfae')
  }
}
function runHud(){
  let safe=document.querySelector('#safe').getBoundingClientRect();
  const x=safe.left+pad,y=safe.top+pad+size*.5,sc=min(size/20,sw/190);
  const shieldIcon=shield?litShield:unlitShield;
  center(shieldIcon,x+8*sc,y,sc);
  stamp(label(shield?'护盾已激活':'无护盾',shield?gold:white,1,1),x+19*sc,y-5*sc,sc*.73);
  // Bright frames mark collected tools, bars below show the remaining power.
  const levels=[Number(shield&&kit.has('id')),glide/glideDuration,magnet/magnetDuration];
  for(let i=0;i<3;i++){
    const k=kinds[i],cx=x+(7+i*16)*sc,cy=y+16*sc,lit=kit.has(k);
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
  let mid=sw/2;
  center(label(String(score).padStart(4,'0'),white,1,1),mid,y,sc*1.57);
  const text=label((rings%shieldCost)+'/'+shieldCost,gold);
  center(bell,mid-sc*16,y+sc*15,sc*.71);
  center(text,mid+sc*6,y+sc*15,sc);
  if(toast){
    const a=gear[toast.key],msg=label(a.name+'  '+toast.info,white,1,1,1,false,ink);
    const s=min(ui*.93,sw/(msg.width+44)),cy=y+sc*40,len=msg.width+28;
    c.save();c.globalAlpha=clamp(toast.ttl*6,0,1);
    c.translate(round(mid),round(cy));c.scale(s,s);
    box(-len/2,-10,len,21,5,ink);box(-len/2+1,-9,len-2,18,4,'#2d507a');
    box(-len/2+2,-8,len-4,15,4,'#315789');
    center(a.im,10-len/2,0,16/max(a.im.width,a.im.height));
    center(msg,9,0);c.restore()
  }
  const bottomY=(sh+(Y+12)*zoom)/2;
  let hint=seconds<4?'跳过大狗和叮咚鸡':floor(seconds/5)%2?'集齐三件道具  加分':'集齐'+shieldCost+'个铃铛  护盾';
  if(glide>0)hint='按住滑翔  松开降落';
  else if(magnet>0)hint='手机自动吸铃铛';
  if(items.some(o=>o.double&&o.x>startX()-10&&o.x<startX()+speed()*1.65)){
    hint='双箭头  空中再按一次'
  }
  const txt=label(hint,white,1,1,2,false,'#5c2a25');
  center(txt,mid,bottomY,min(ui*.8,sw/(txt.width+12)))
}
const panel=make(166,174,()=>{
  box(0,0,166,174,9,ink);box(2,2,162,167,8,'#e29457');
  box(2,2,162,163,8,'#fff5cd');box(5,5,156,157,6,'#f3c780');
  box(6,6,154,155,5,'#fff1c4');r(30,48,106,1,'#f5bd73');
  r(30,89,106,1,'#f5bd73')
});
function drawPanel(){
  r(0,0,sw,sh,'#1b163589');
  let s=panelScale,mx=sw/2,my=sh/2;
  center(panel,mx,my,s);
  let paused=mode==='pause';
  center(label(paused?'游戏暂停':'游戏结束',gold,1,1,2),mx,my-60*s,1.68*s);
  let msg=label('得分',ink,0,0,2);
  center(msg,mx-32*s,my-22*s,s);center(label(''+score,ink,0),mx+26*s,my-22*s,s*1.36);
  center(bell,mx-40*s,my-7*s,.84*s);
  center(label(''+rings,coffee,0),mx-22*s,my-7*s,s);
  center(trophy,mx+5*s,my-7*s,.86*s);
  center(label(''+best,coffee,0),mx+29*s,my-7*s,s);
  if(!paused&&newBest){
    center(label('新纪录！',white,1,1,1,false,'#c6381b'),mx,my-84*s,s)
  }
}
