let ui,pad,size,panelScale,btnWidth,btnY,mobile;
let mode='menu',best=read('ddBest')||0,muted=!!read('ddMute'),elapsed=0;
function read(key){try{return +localStorage.getItem(key)}catch{return 0}}
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
// Wallet survives a restart. Never derive money from the score or the run tally.
const bellKey='ddBells';
let balance=0,unsaved=0;
function syncBells(){
  try{
    const stored=Number(localStorage.getItem(bellKey));
    balance=(Number.isSafeInteger(stored)&&stored>=0?stored:0)+unsaved;
    if(unsaved){
      localStorage.setItem(bellKey,String(balance));
      unsaved=0
    }
  }catch{
    // Keep earned bells in memory if the browser blocks storage.
  }
}
function earnBell(){
  balance++;unsaved++;
  syncBells()
}
syncBells();
window.addEventListener('storage',e=>{if(e.key===bellKey||e.key===null)syncBells()});
window.addEventListener('pageshow',syncBells);
window.addEventListener('pagehide',()=>{if(unsaved)syncBells()});
function resize(){
  let before=startX(),oldSpeed=mode!=='menu'?speed():1;
  sw=main.clientWidth;sh=main.clientHeight;
  dpr=window.devicePixelRatio||1;
  view.width=round(sw*dpr);view.height=round(sh*dpr);
  outputView.imageSmoothingEnabled=false;
  zoom=min(sw/222,sh/288);
  W=round(sw/zoom);H=round(sh/zoom);Y=round(H*.85);
  scene=document.createElement('canvas');scene.width=W;scene.height=H;
  c=scene.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
  mobile=matchMedia('(pointer:coarse)').matches||sw<600;
  ui=min(sh/288,sw/207);
  size=round(clamp(min(sh*.075,sw*.12),38,78));
  pad=round(min(sw*.038,sh*.036));
  panelScale=min(sh/202,sw/188);
  if(sw<sh*1.26)panelScale=min(panelScale,(sh-2*(pad+size))/186);
  btnWidth=min(sh*.37,sw*.59);
  btnY=sh*.712;
  if(mode!=='menu'){
    let shift=startX()-before;
    // Preserve time to the next group when rotating a phone.
    const scale=speed()/oldSpeed;
    for(let item of items)item.x=startX()+(item.x-before)*scale;
    for(let item of fx)item.x+=shift;
    if(player.impact)player.impact.x+=shift;
    nextX=startX()+(nextX-before)*scale;
  }
  setupWorld();coast=makeCoast();layout()
}
button('start','开始游戏',bigButton('开始游戏'),()=>start());
button('listen','点奶蛙试听完整原声',make(66,60,()=>{}),listen);
setPreview(null);
button('audio','音效',smallButton(muted?'mute':'sound'),()=>toggleSound());
button('screen','全屏',smallButton('full'),()=>fullscreen());
button('pause','暂停游戏',smallButton('pause'),()=>pause());
button('resume','继续游戏',bigButton('继续游戏'),()=>resume());
button('retry','再来一次',bigButton('再来一次'),()=>start());
button('home','返回首页',bigButton('返回首页',true),()=>home());
let last=0,acc=0;
function frame(now){
  const dt=last?clamp((now-last)/1000,0,.074):0;
  last=now;
  if(mode==='intro')advanceOpening(now);
  else if(mode==='run'||mode==='caught'){
    acc+=dt;
    while(acc>=1/120){
      step(1/120);acc-=1/120;
      if(mode==='over'){acc=0;break}
    }
  }
  if(mode!=='pause'&&mode!=='over')elapsed+=dt;
  c.setTransform(1,0,0,1,0,0);
  let active=mode!=='menu'&&!opening;

  if(!active||coastMix<1)background(elapsed,active?travel:0);
  if(active&&coastMix>0){
    c.globalAlpha=coastMix;drawCoast(elapsed,travel);c.globalAlpha=1
  }
  if(active)drawRun();
  if(opening)drawOpening();
  if(mode==='menu')menuFrog(elapsed);
  // Magnify the finished scene once. Even the capture close-up uses one
  // camera for the meadow, the two actors and the ground shadows.
  const close=mode==='caught'||mode==='over';
  const k=close?cameraZoom():0;
  const crop=W/(1+k*min(1.52,W/94-1,H/119-1)),v=crop*H/W;
  const targetX=startX()+6;
  const left=clamp(targetX-crop/2,0,W-crop);
  const top=clamp(Y-v*(.85-.082*k),0,H-v);
  const dx=active&&shake>0?round(sin(shake*116)*shake*8):0;
  const m=abs(dx);
  if(k>0||m>0){
    c.drawImage(scene,round(left)+m-dx,round(top),round(crop)-2*m,round(v),0,0,W,H)
  }
  // The actor cels and scenery share a pixel grid. Type is drawn only
  // after this final blit, so glyphs never go through the sprite scaler.
  outputView.drawImage(scene,0,0,view.width,view.height);
  const pixels=c;c=outputView;
  c.save();c.setTransform(view.width/sw,0,0,view.height/sh,0,0);
  if(opening)openingText();
  else if(mode==='run'||mode==='pause')worldText();
  if(mode==='menu'){bestHud();menuArt(elapsed)}
  else if(mode==='pause'||mode==='over')drawPanel();
  else if(mode==='run')runHud();
  c.restore();c=pixels;
  requestAnimationFrame(frame)
}
view.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  e.preventDefault();
  if(mode==='run'){initAudio();held=true;jump()}
});
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,()=>{held=false});
const jumpKeys=['Space','ArrowUp','KeyW','Enter'];
document.addEventListener('keyup',e=>{if(jumpKeys.includes(e.code))held=false});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){
    if(mode==='run'||mode==='intro')pause();else if(mode==='pause')resume();
    return
  }
  if(e.target instanceof HTMLButtonElement&&(e.code==='Space'||e.code==='Enter'))return;
  if(jumpKeys.includes(e.code)){
    e.preventDefault();initAudio();
    if(mode==='run'){held=true;jump()}
    else if(mode==='pause')resume();
    else if(mode==='menu'||mode==='over')start()
  }else if(e.code==='KeyM')toggleSound()
});
function away(){
  if(mode!=='menu')save('ddBest',best);
  if(mode==='run'||mode==='intro')pause();
  else if(mode!=='pause'){stopVoices();clearEffects()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});
window.addEventListener('blur',away);
window.addEventListener('pagehide',away);
window.addEventListener('resize',resize);
updateSpeaker();resize();requestAnimationFrame(frame);
