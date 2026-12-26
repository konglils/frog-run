// Synthesized arcade effects. Unlock audio on the first user action.
let audioCtx,output;
function initAudio(){
  if(muted)return;
  try{
    if(!audioCtx){
      audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      output=audioCtx.createGain();output.gain.value=.65;output.connect(audioCtx.destination);
    }
    if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  }catch{}
}
function chirp(hz,end,duration,gain,wave='sine',delay=0){
  if(!audioCtx||!output||muted)return;
  const start=audioCtx.currentTime+delay;
  const osc=audioCtx.createOscillator(),mag=audioCtx.createGain();
  osc.type=wave;osc.frequency.setValueAtTime(hz,start);osc.frequency.exponentialRampToValueAtTime(end,start+duration);
  mag.gain.setValueAtTime(.0001,start);mag.gain.exponentialRampToValueAtTime(gain,start+.009);
  mag.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(mag);mag.connect(output);osc.start(start);osc.stop(start+duration+.01)
}
function ding(first){
  const hz=first?1170:870;
  chirp(hz,hz,.47,.21);chirp(hz*2.5,hz*2.5,.17,.048)
}
function bark(){
  for(let i of [0,.17]){
    chirp(220,80,.15,.12,'sawtooth',i);chirp(395,130,.15,.095,'triangle',i+.015);
    chirp(92,70,.17,.14,'square',i+.015)
  }
}
function updateSpeaker(){
  let el=buttons.audio;
  el.replaceChildren(smallButton(muted?'mute':'sound'));
  el.title=muted?'开启音效':'关闭音效';
  el.setAttribute('aria-label',el.title);
}
function toggleSound(){
  muted=!muted;save('ddMute',Number(muted));initAudio();
  if(output)output.gain.value=muted?0:.65;
  if(!muted)ding(true);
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
const startX=()=>round(min(W*.215,124));
const speed=()=>clamp(W*.39,136,193)+min(115,seconds*1.65)*clamp(W/410,.67,1);
const result=()=>floor(points);
function switchMode(m){
  mode=m;layout();
  document.querySelector('#status').textContent={
    menu:'点击开始游戏',run:'跳过大狗，收集铃铛。空中再点一次可二段跳。',pause:'游戏暂停',
    over:'游戏结束，本局得分'+score
  }[mode]
}
function start(){
  player={h:0,v:0,jumps:0,squish:0};
  items=[];fx=[];lives=3;
  seconds=travel=score=rings=boost=hit=points=buffer=shake=fallTime=0;
  newBest=false;
  nextX=startX()+speed()*2.65;wave=0;
  for(let i=0;i<3;i++)items.push({kind:'bell',x:startX()+speed()*(1.02+i*.21),h:17});
  spawn();switchMode('run');
  chirp(365,1150,.27,.18,'triangle')
}
function pause(){
  if(mode!=='run')return;
  switchMode('pause');chirp(470,270,.16,.1)
}
function resume(){
  if(mode!=='pause')return;
  last=performance.now();switchMode('run');chirp(270,470,.16,.1)
}
function home(){
  save('ddBest',best);switchMode('menu');chirp(400,260,.13,.12)
}
function finish(){
  switchMode('over');
  chirp(375,68,.65,.25,'triangle')
}
function spawn(){
  while(nextX<W+200){
    let b=speed(),a=nextX;
    let pattern=wave%7;
    let pair=wave>=8&&(pattern===1||pattern===5);
    let height=pattern===2||pattern===5?140:87;
    items.push({kind:'dog',x:a-(pair?22:0),warn:false,style:wave%3});
    if(pair)items.push({kind:'dog',x:a+22,warn:true,style:(wave+1)%3,quiet:true});
    for(let i=-1;i<=1;i++)items.push({kind:'bell',x:a+i*b*.193,h:height-abs(i)*15});
    if(pattern===4||pattern===6){
      for(let j=0;j<3;j++)items.push({kind:'bell',x:a+b*(.88+j*.17),h:16});
      nextX+=b*2.17
    }else{
      nextX+=b*(max(pair?1.52:1.21,1.65-seconds*.006)+Math.random()*.28)
    }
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
  chirp(again?580:370,again?1450:1000,.21,.18,'triangle');
  puff(startX()-5,p.h+4,again?9:6,again?'star':'dust')
}
function hitDog(o){
  if(boost>0){
    points+=20;notice('+20',o.x,34);puff(o.x,20,10,'star');
    chirp(115,700,.18,.15,'square');o.dead=true;
    return
  }
  if(hit>0)return;
  lives--;hit=1.5;shake=.24;
  chirp(181,54,.34,.22,'sawtooth');puff(startX(),18,11,'ouch');
  if(lives===0){
    fallTime=0;player.v=240;switchMode('fall')
  }else{
    player.v=205;player.jumps=1
  }
}
function collect(b){
  b.dead=true;rings++;points+=10;
  ding(rings%2===1);
  puff(b.x,b.h,5,'star');
  notice('+10',b.x,b.h+15);
  if(rings%10===0){
    boost=3.6;
    chirp(535,2000,.5,.19,'triangle')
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
  if(mode==='fall'){
    fallTime+=dt;p.v-=910*dt;p.h+=p.v*dt;
    if(fallTime>.82)finish();
    return
  }
  seconds+=dt;let b=speed();
  let dx=b*dt*(boost>0?1.18:1);
  travel+=dx;nextX-=dx;
  points+=dt*5;
  p.v-=925*dt;p.h+=p.v*dt;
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
      if((abs(diff)<21&&abs(p.h+14-o.h)<25)||(boost>0&&abs(diff)<28&&abs(p.h+14-o.h)<55))collect(o);
    }else{
      if(!o.warn&&diff<b*.85){o.warn=true;if(!boost)bark()}
      if(abs(diff)<24&&p.h<21)hitDog(o);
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
const bubble=border(make(50,21,()=>{
  box(0,0,50,17,3,white);
  poly(white,21,16,29,16,22,21);
  center(label('大狗叫!',ink,0,0,2),25,9,1)
}),ink,1,1);
const emptyHeart=tint(heart,'#375272');
const heroShadow=make(34,7,()=>oval(16,3,16,3,'#52322275'));
function drawRun(){
  const px=startX(),t=seconds,lift=clamp(H/288,1,1.42);
  for(let o of items){
    if(o.kind==='dog'){
      center(heroShadow,o.x,Y+1,1.15);
      let row=floor(t*11)%4;
      center(dogs[o.style][row],o.x,Y-14-(row%2),1);
      if(o.warn&&!o.quiet&&o.x-px>speed()*.40&&!boost)center(bubble,o.x,Y-46)
    }else{
      let v=sin(t*5+o.x*.05);
      center(bell,o.x,Y-o.h*lift+v*1.6);
      if(v>.45)center(twinkle,o.x-6,Y-o.h*lift-6,.47)
    }
  }
  let p=player;
  center(heroShadow,px,Y+1,clamp(1-p.h/140,.42,1));
  let sprite=hit>1.15||mode==='fall'?dizzy:birds[(p.h>0?0:4)+floor(t*12)%4];
  if(hit===0||floor(hit*11)%2===0||mode==='fall'){
    let scale=.60;
    let y=Y-p.h*lift-(p.h===0?floor(t*12)%2:0);
    if(boost>0){
      oval(px,round(y-15),22,22,'#fff34666');
      for(let i=0;i<5;i++)center(spark,px+cos(i*1.26+t*5)*22,y-15+sin(i*1.26+t*5)*22,.57)
    }
    c.save();c.translate(round(px),round(y-15));
    if(mode==='fall')c.rotate(-fallTime*6);
    stamp(sprite,-21*(1+p.squish),-19+33*p.squish,scale*(1+p.squish),scale*(1-p.squish));c.restore()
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
  let x=safe.left+pad,y=safe.top+pad+size*.5,sc=min(size/20,sw/180);
  for(let i=0;i<3;i++)center(i<lives?heart:emptyHeart,x+sc*(7+i*15),y,sc);
  let mid=sw/2;
  center(label(String(score).padStart(4,'0'),white,1,1),mid,y,sc*1.57);
  let text=label((rings%10)+'/10',gold);
  center(bell,mid-sc*13,y+sc*15,sc*.71);
  center(text,mid+sc*6,y+sc*15,sc);
  if(boost>0){
    let len=min(140*ui,sw*.6);
    center(label('叮咚鸡！ 无敌冲刺',gold),mid,y+sc*34,sc*.9);
    r(mid-len/2,y+sc*45,len,sc*4,ink);r(mid-len/2+sc,y+sc*46,(len-2*sc)*boost/3.6,2*sc,gold)
  }
  const bottomY=(sh+(Y+12)*zoom)/2;
  let hint=seconds<6?'跳过大狗  连按两次可二段跳':'收集10个铃铛  无敌冲刺';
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
