// All sound is from the uploaded voice track. Controls are silent.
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
  if(muted)stopVoices();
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
let player,items,fx,lives,seconds,travel,score,rings,boost,hit,points,nextX,wave,buffer,shake,fallTime,newBest;
let held=false,shield,glide,magnet,kit,sets,toast,reward;
const glideDuration=5.8,magnetDuration=5.5;
let callIndex=0,jumpIndex=0;
const rushDuration=3.75,rushLines=['chant','chantAlt'];
const startX=()=>round(min(W*.215,124));
const speed=()=>clamp(W*.39,136,193)+min(115,seconds*1.65)*clamp(W/410,.67,1);
const result=()=>floor(points);
function switchMode(m){
  mode=m;layout();
  document.querySelector('#status').textContent={
    menu:'点击开始游戏',run:'跳过大狗和大白，收集身份证、雨伞和手机。空中再点一次可二段跳。',pause:'游戏暂停',
    over:'游戏结束，本局得分'+score
  }[mode]
}
function start(){
  stopVoices();callIndex=jumpIndex=0;
  player={h:0,v:0,jumps:0,squish:0};
  items=[];fx=[];lives=3;
  seconds=travel=score=rings=boost=hit=points=buffer=shake=fallTime=0;
  held=shield=newBest=false;glide=magnet=sets=0;
  kit=new Set();toast=reward=null;acc=coastMix=0;
  nextX=startX()+speed()*4.40;wave=0;
  for(let time of [.56,.78,1.98,2.19])items.push({kind:'bell',x:startX()+speed()*time,h:17});
  items.push({kind:'id',x:startX()+speed()*1.4,h:22});
  spawn();switchMode('run');
  say('chick');
}
function pause(){
  if(mode!=='run')return;
  held=false;switchMode('pause');
  if(audioCtx)audioCtx.suspend().catch(()=>{})
}
function resume(){
  if(mode!=='pause')return;
  last=performance.now();switchMode('run');initAudio()
}
function home(){
  stopVoices();save('ddBest',best);switchMode('menu')
}
function finish(){
  switchMode('over');
  if(!document.hidden&&document.hasFocus())say('intro',.1,true);
}
// Each stretch has a tool to chase, plus a low or high arc of bells.
function spawn(){
  while(nextX<W+200){
    const b=speed(),a=nextX,slot=wave%6;
    const item=kinds[(wave+1)%3];
    const low=slot===1||slot===3||slot===5;
    const tricky=wave>=4&&wave%4===0;
    const pathH=tricky?136:88;
    const addBell=(offset,h)=>items.push({kind:'bell',x:a+b*offset,h});
    function obstacle(at,kind,pair=false){
      const x=a+b*at;
      items.push({kind,x:x-(pair?21:0),warn:false,style:wave%3});
      if(pair)items.push({kind:'dog',x:x+21,warn:true,quiet:true,style:(wave+1)%3})
    }
    items.push({kind:item,x:a,h:low?22:pathH});
    const first=low?1.03:0;
    const second=first+(wave<2?1.9:1.53+Math.random()*.38);
    obstacle(first,slot===2||slot===5?'guard':'dog');
    if(!low){
      addBell(-.24,pathH-20);addBell(.24,pathH-20)
    }else{
      addBell(first-.21,69);addBell(first,89);addBell(first+.21,69)
    }
    const paired=wave>=3&&slot%3===0;
    obstacle(second,slot===0||slot===3||slot===4?'guard':'dog',paired);
    const high=slot===1||slot===4;
    for(let i=-1;i<=1;i++)addBell(second+i*.21,(high?137:89)-abs(i)*17);
    // A trail to follow with the umbrella. The next path runs along the ground.
    if(slot===0){
      addBell(.69,78);addBell(1.13,65)
    }else if(!low&&wave>=2){
      const third=second+1.38+Math.random()*.25;
      obstacle(third,slot===2?'dog':'guard');
      addBell(third,90)
    }
    nextX+=b*(4.44+Math.random()*.16);
    wave++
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
// Leave the next beat free if the upcoming bells can start a rush.
function rushAhead(inAir){
  let needed=10-rings%10;
  if(needed>3)return false;
  const px=startX(),reach=speed()*.91+21;
  for(const o of items){
    if(o.kind!=='bell'||o.dead||o.x<px-21||o.x>px+reach)continue;
    if(!inAir&&o.h>39)continue;
    if(--needed===0)return true
  }
  return false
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
  if(!again&&!boost&&!rushAhead(true)&&!toolAhead(.87))say(jumpIndex++%2?'chick':'chickAlt',.21);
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
  say(key,.04,true);
  toast={key,ttl:1.85,info:gear[key].effect};
  if(kit.size===3){
    sets++;
    const healed=lives<3;
    lives=min(3,lives+1);
    points+=100;
    // Finish the last item's line before the all-clear call.
    reward={delay:1.9,healed};
    say('code',2.02)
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
    toast={key:'code',ttl:1.68,info:reward.healed?'回血  +100':'集齐三件  +100'};
    reward=null;
    puff(startX(),player.h+25,24,'star')
  }
}
function hitObstacle(o){
  if(boost>0){
    points+=20;showGain(20);puff(o.x,20,10,'star');
    o.dead=true;
    return
  }
  if(hit>0)return;
  if(shield){
    shield=false;hit=.55;shake=.09;o.dead=true;
    notice('抵挡！',startX(),52);puff(o.x,24,14,'star');
    return
  }
  lives--;hit=1.5;shake=.24;
  say(lives%2?'ouchAlt':'ouch',.10);
  puff(startX(),18,11,'ouch');
  if(lives===0){
    fallTime=0;player.v=240;switchMode('fall')
  }else{
    player.v=205;player.jumps=1
  }
}
function collect(b){
  b.dead=true;rings++;points+=10;
  puff(b.x,b.h,5,'star');
  showGain(10);
  if(rings%10===0){
    boost=rushDuration;
    if(!toolAhead(2.0))say(toolAhead(4.1)?'chickTwice':rushLines[(rings/10-1)%rushLines.length],.18)
  }
}
function toolAhead(secondsAhead){
  const distance=(speed()+secondsAhead)*(secondsAhead+.18*min(boost,secondsAhead));
  return items.some(o=>kinds.includes(o.kind)&&!o.dead&&o.x>=startX()-20&&o.x-startX()<distance+25)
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
  if(mode==='fall'){
    fallTime+=dt;p.v-=910*dt;p.h+=p.v*dt;
    if(fallTime>.82)finish();
    return
  }
  seconds+=dt;let b=speed();
  let dx=b*dt*(boost>0?1.18:1);
  travel+=dx;nextX-=dx;
  points+=dt*5;
  gearStep(dt);
  p.v-=925*dt;
  if(glide>0&&p.h>0)p.v=max(p.v,held?-16:-158);
  p.h+=p.v*dt;
  p.squish*=Math.pow(.0004,dt);
  boost=max(0,boost-dt);hit=max(0,hit-dt);buffer=max(0,buffer-dt);
  if(p.h<=0){
    if(p.jumps){
      puff(startX()-4,2,5,'dust');p.squish=.15
    }
    p.h=p.v=p.jumps=0;
    if(buffer>0){jump();buffer=0}
  }
  if(boost>0&&Math.random()<dt*45)puff(startX()-14,p.h+13,1,'star');
  if(p.h===0&&Math.random()<dt*11)puff(startX()-15,3,1,'dust');
  for(let o of items){
    o.x-=dx;
    let diff=o.x-startX();
    if(o.kind==='bell'){
      let dy=p.h+16-o.h;
      if(magnet>0&&abs(diff)<128&&abs(dy)<156)o.pulled=true;
      if(o.pulled){
        // Chase the bird even as its height or scroll speed changes.
        o.x+=dx;
        const dist=Math.hypot(o.x-startX(),dy);
        const k=min(1,(b+420)*dt/max(1,dist));
        o.x+=(startX()-o.x)*k;o.h+=dy*k;
        diff=o.x-startX();dy=p.h+16-o.h
      }
      if((abs(diff)<21&&abs(dy)<25)||(boost>0&&abs(diff)<28&&abs(dy)<55))collect(o)
    }else if(kinds.includes(o.kind)){
      if(abs(diff)<25&&abs(p.h+18-o.h)<(boost?55:34))takeTool(o)
    }else{
      if(!o.warn&&diff<b*1.22){
        o.warn=true;
        if(o.kind==='dog'&&!boost&&!rushAhead(p.h>0)&&!toolAhead(.85))say(callIndex++%2?'dogAlt':'dog',.40)
      }
      const tall=o.kind==='guard';
      if(abs(diff)<(tall?25:24)&&p.h<(tall?36:21))hitObstacle(o);
      if(mode==='fall')break
    }
  }
  items=items.filter(o=>o.x>-36&&!o.dead);
  spawn();
  score=result();
  if(score>best){
    best=score;newBest=true;
    if(score%10===0)save('ddBest',best)
  }
  if(mode==='fall')save('ddBest',best)
}
function warning(str){
  const txt=label(str,ink,0,0,2),w=txt.width+9;
  return border(make(w,21,()=>{
    box(0,0,w,17,3,white);poly(white,w/2-4,16,w/2+4,16,w/2-3,21);
    center(txt,w/2,9)
  }),ink,1,1)
}
const bubble=warning('大狗叫!'),guardBubble=warning('大白!');
const emptyHeart=tint(heart,'#375272');
const heroShadow=make(34,7,()=>oval(16,3,16,3,'#52322275'));
const barrier=make(52,52,()=>{
  oval(26,26,25,25,'#0d9cf7');oval(26,26,24,24,'#c6fbff');
  c.globalCompositeOperation='destination-out';oval(26,26,22,22,'#fff');
  c.globalCompositeOperation='source-over';
  oval(26,26,22,22,'#2adbff30');r(9,12,3,6,white);r(11,10,4,3,white);
  r(14,8,6,3,white);r(42,34,2,5,white)
});
function drawRun(){
  const px=startX(),t=seconds,lift=clamp(H/288,1,1.42);
  for(const o of items){
    if(o.kind==='dog'||o.kind==='guard'){
      const tall=o.kind==='guard',row=floor(t*(tall?6:11))%4;
      center(heroShadow,o.x,Y+1,tall?1.3:1.15);
      if(tall){
        const pose=o.warn&&o.x>px-22?(row===1?guard.happy:guard.frames[row]):guard.frames[4+row];
        center(pose,o.x,Y-23-row%2,.80)
      }else center(dogs[o.style][row],o.x,Y-14-(row%2));
      if(o.warn&&!o.quiet&&o.x-px>speed()*.4&&!boost){
        center(tall?guardBubble:bubble,o.x,Y-(tall?57:46),tall?.80:1)
      }
    }else if(o.kind==='bell'){
      const v=sin(t*5+o.x*.05);
      if(o.pulled)center(twinkle,o.x+9,Y-o.h*lift,.62);
      center(bell,o.x,Y-o.h*lift+v*1.6);
      if(v>.45)center(twinkle,o.x-6,Y-o.h*lift-6,.47)
    }else pickupSprite(o,lift)
  }
  let p=player;
  center(heroShadow,px,Y+1,clamp(1-p.h/140,.42,1));
  let sprite=hit>1.15||mode==='fall'?bird.dizzy:bird.frames[(p.h>0?0:4)+floor(t*12)%4];
  if(hit===0||floor(hit*11)%2===0||mode==='fall'){
    const y=Y-p.h*lift-(p.h===0?floor(t*12)%2:0);
    if(boost>0){
      oval(px,round(y-18),26,25,'#fff34666');
      for(let i=0;i<5;i++)center(spark,px+cos(i*1.26+t*5)*26,y-18+sin(i*1.26+t*5)*26,.67)
    }
    if(shield)center(barrier,px,y-18,1+.025*sin(t*6));
    const flying=glide>0&&p.h>0&&mode!=='fall';
    if(flying){
      const top=y-47+sin(t*6);
      line(px+7,y-17,px,top,ink,3);line(px+8,y-17,px+1,top,gold,1);
      center(canopy,px,top-3,held?1.75:1.38)
    }
    c.save();c.translate(round(px),round(y-18));
    if(mode==='fall')c.rotate(-fallTime*6);
    stamp(sprite,-20*(1+p.squish),-18+36*p.squish,.60*(1+p.squish),.60*(1-p.squish));
    c.restore();
    if(magnet>0&&mode!=='fall'){
      center(mobileIcon,px+18,y-20,.59);
      for(let j=0;j<2;j++){
        const d=mod(t*26+j*9,18);
        c.globalAlpha=1-d/18;
        for(let i=-4;i<=4;i++)r(px+26+d-i*i*.15,y-21+i*1.5,2,2,'#fff');
      }
      c.globalAlpha=1
    }
  }
  for(let f of fx){
    const v=f.t/f.life;
    if(f.kind==='label'){
      c.globalAlpha=min(1,3*v);
      center(label(f.str,gold),f.x,Y-f.h*lift,.94);c.globalAlpha=1;
    }else if(f.kind==='star'){
      center(spark,f.x,Y-f.h*lift,.58*v)
    }else r(f.x,Y-f.h*lift,3*v,3*v,f.kind==='ouch'?'#fa4434':'#fffcdfae')
  }
}
function runHud(){
  let safe=document.querySelector('#safe').getBoundingClientRect();
  const x=safe.left+pad,y=safe.top+pad+size*.5,sc=min(size/20,sw/190);
  for(let i=0;i<3;i++)center(i<lives?heart:emptyHeart,x+sc*(7+i*16),y,sc);
  // Bright frames mark collected tools, bars below show the remaining power.
  const levels=[Number(shield),glide/glideDuration,magnet/magnetDuration];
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
  const text=label((rings%10)+'/10',gold);
  center(bell,mid-sc*13,y+sc*15,sc*.71);
  center(text,mid+sc*6,y+sc*15,sc);
  if(boost>0){
    const len=min(100*ui,sw*.36);
    r(mid-len/2,y+sc*25,len,sc*3.5,ink);
    r(mid-len/2+sc,y+sc*26,(len-2*sc)*boost/rushDuration,1.5*sc,gold)
  }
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
  let hint=seconds<7?'跳过大狗和大白  连按二段跳':'集齐三件道具  回血加分';
  if(glide>0)hint='按住滑翔  松开降落';
  else if(magnet>0)hint='手机自动吸铃铛';
  else if(floor(seconds/5)%2)hint='收集10个铃铛  无敌冲刺';
  if(boost>0)hint='无敌冲刺！';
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
