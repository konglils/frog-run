// The announcement owns its own clock. The course does not exist until it ends.
let opening=null;
const openingLength=voiceRanges.intro.reduce((s,[from,to])=>s+to-from,0);
function beginOpening(){
  const voiced=say('intro');
  opening={last:performance.now(),wall:0,t:0,origin:voiced?voiceUntil-openingLength:null}
}
function advanceOpening(now){
  const a=opening;
  a.wall+=max(0,(now-a.last)/1000);a.last=now;
  // Follow Web Audio across a pause. A muted or unavailable audio device must
  // never leave the user waiting for an 'ended' event.
  if(a.origin!==null&&!muted&&audioCtx){
    a.t=max(a.t,audioCtx.currentTime-a.origin,a.wall-.3)
  }else a.t=max(a.t,a.wall);
  if(a.t>=openingLength){
    // A blocked audio device must not replay a queued call during the run.
    if(a.origin!==null&&audioCtx&&audioCtx.currentTime<voiceUntil)stopVoices();
    enterCourse()
  }
}
const openingHorn=border(make(38,32,()=>{
  poly('#342c48',6,16,14,16,16,29,12,32,8,31);
  r(10,21,3,7,'#54608c');r(13,22,3,3,'#ff6331');
  box(0,10,18,11,2,'#a82c2d');
  box(0,10,16,8,2,'#ff4729');r(2,11,10,2,'#ffae65');
  poly('#b6cce3',9,11,29,1,29,28,9,20);
  poly('#fff8dc',10,11,29,2,26,21,10,18);
  poly(white,11,11,27,3,26,8,11,14);
  r(7,10,3,11,'#eb3b20');r(7,11,2,4,'#ff8558');
  oval(29,14,8,14,'#b61e35');oval(29,13,8,13,'#ff4c2b');
  oval(30,14,5,11,'#632138');oval(31,15,4,8,'#941f31');
  oval(28,15,2,5,'#fa6438');r(28,12,2,3,'#ffbd50');
  r(26,2,4,1,'#ffeaba');r(24,4,2,3,'#ffb868');
  r(31,3,2,2,'#ff9464')
}),ink,1,1);
const shoutArt=make(480,480,()=>{
  const g=c.createRadialGradient(240,240,4,240,240,225);
  g.addColorStop(0,'#cffbf2');g.addColorStop(.36,'#43d6ff');g.addColorStop(.75,'#1599ee');g.addColorStop(1,'#2364cc');
  r(0,0,480,480,g);
  for(let i=0;i<24;i++){
    const a=i*PI/12;
    poly('#ffffff3b',240,240,240+345*cos(a),240+345*sin(a),
      240+345*cos(a+.12),240+345*sin(a+.12));
    if(i%3===0)poly('#ffffff3a',240,240,240+330*cos(a+.17),240+330*sin(a+.17),
      240+330*cos(a+.19),240+330*sin(a+.19))
  }
  for(let x=0;x<480;x+=7)for(let y=0;y<480;y+=7){
    if(Math.hypot(x-240,y-240)<115)continue;
    r(x+(y%2)*3,y,2,2,'#0c50bf32')
  }
});
function shoutType(str,bright){
  const face=label(str,white,0,0,3);
  const art=make(2*face.width,2*face.height,()=>{
    stamp(face,0,0,2);
    c.globalCompositeOperation='source-in';
    const g=c.createLinearGradient(0,0,0,22);
    g.addColorStop(0,bright?'#ffffb0':'#fffef5');
    g.addColorStop(.48,bright?'#ffed43':'#fffef5');
    g.addColorStop(.49,bright?'#ffcd17':'#e5f7fc');
    g.addColorStop(1,bright?'#ffad0f':'#bce7ff');
    r(0,0,face.width*2,22,g)
  });
  const raised=make(art.width,art.height+1,()=>{
    stamp(tint(art,bright?'#cd4122':'#5675ba'),0,1);stamp(art,0,0)
  });
  return border(border(raised,ink,2,2),white,1)
}
const upstairs=shoutType('楼上的',false),comeDown=shoutType('下来搞核酸!',true);
// Peaks of the eight syllables in the original call.
const openingBeats=[.26,.50,.71,.96,1.17,1.42,1.66,1.90];
function drawOpening(){
  const t=opening.t,mx=W/2,my=H/2;
  const ramp=(a,b)=>clamp((t-a)/(b-a),0,1);
  const smooth=v=>v*v*(3-2*v);
  const enter=1-(1-ramp(0,.34))**3,exit=smooth(ramp(1.89,openingLength));
  const flash=enter*(1-exit);
  const lift=sin(PI*exit);
  let pulse=0;
  for(const beat of openingBeats)pulse=max(pulse,1-abs(t-beat)/.115);
  const open=1-(1-ramp(0,.28))**2,close=smooth(ramp(1.90,2.33));
  const radius=Math.hypot(mx,my)*1.06*min(open,1-close);
  if(radius>1){
    c.save();c.beginPath();c.arc(mx,my,radius,0,PI*2);c.clip();
    c.save();c.translate(mx,my);c.rotate(.09*t);
    center(shoutArt,0,0,Math.hypot(W,H)/475*(1+.008*pulse));
    c.restore();
    // Sparks burst away from the call, above the moving rays.
    for(let i=0;i<26;i++){
      let a=(i+.25)*2.4,d=mod(i*.61+t*.32,1);
      const sx=mx+cos(a)*(.25+.37*d)*W,sy=my+sin(a)*(.22+.38*d)*H;
      center(i%3?twinkle:spark,sx,sy,(.55+.5*sin(d*PI))*(i%4===1?1.2:.72))
    }
    c.restore();
    if(radius<Math.hypot(mx,my)+1){
      for(const [extra,col,n] of [[5,'#ffac15',7],[2,'#fffde5',5]]){
        c.beginPath();c.arc(mx,my,radius+extra,0,PI*2);c.strokeStyle=col;c.lineWidth=n;c.stroke()
      }
    }
  }
  function beatText(art,on,cy,limit,tilt){
    const v=ramp(on,on+.19),shrink=1-smooth(ramp(1.93,2.18));
    if(!v||!shrink)return;
    const pop=1-(1-v)**3+.15*sin(v*PI);
    const z=min(limit,(W-38)/art.width)*pop*(1+.023*pulse);
    c.save();c.globalAlpha=shrink;
    c.translate(mx,cy-40*(1-shrink)+(1-v)*8);c.rotate(tilt);
    center(art,0,0,z);
    if(art===upstairs){
      for(let side of [-1,1]){
        c.save();c.scale(side,1);
        center(accent,-(art.width/2+11)*z,0,z*.91);c.restore()
      }
    }
    c.restore()
  }
  beatText(upstairs,.045,my-94,1.04,-.045);
  beatText(comeDown,.812,my-50,1.33,-.028);
  const unit=min(1,W/274),base=my+min(110,H*.38)*unit;
  const show=smooth(ramp(0,.25))*(1-smooth(ramp(1.84,2.14)));
  if(show>0){
    // The megaphone moves with the guard, well away from the runner.
    c.save();c.translate(mx-(80+96*(1-show))*unit,base);
    c.globalAlpha=show;c.scale(1.86*unit,1.86*unit);
    oval(0,0,25,4,'#17428977');
    c.translate(0,-29+round(pulse));
    center(guardRun[0],0,0);
    sleeve(-15,0,-19,9,-6,11);
    sleeve(12,1,20,10,25,4);
    c.save();c.translate(12,-7);c.rotate(-.10-.065*pulse);c.scale(1+.075*pulse,1+.055*pulse);
    stamp(openingHorn,0,-15);
    for(let j=-1;j<=1;j++){
      const from=43+2*pulse,to=from+(j?8:11)*(1+.4*pulse);
      line(from,j*8,to,j*13,'#ff8315',3);line(from,j*8-1,to,j*13-1,'#ffea32',2);
      line(from,j*8-1,from+2,j*9-1,white)
    }
    c.restore();c.restore()
  }
  // Look up, recoil twice, then scramble into the running pose.
  const flinch=smooth(ramp(.23,.37));
  const hop=(from,to)=>sin(PI*ramp(from,to));
  const recoil=hop(.24,.82)*16+hop(.83,1.49)*22+hop(1.48,1.91)*10;
  const flee=smooth(ramp(1.60,1.85));
  const x=mx+unit*(55+flinch*12+flee*14+sin(t*52)*flinch*1.8)*flash+(startX()-mx)*exit;
  const y=my+(base-my-51*unit-recoil*unit)*flash+(Y-20*liftScale()-my)*exit-lift*min(44,H*.145);
  const scale=(menuScale()/zoom*.93)*(1-enter)+1.27*unit*flash+.50*exit;
  const land=smooth(ramp(2.18,openingLength));
  if(land)center(heroShadow,startX(),Y+1,land);
  if(flash>.1){
    c.save();c.globalAlpha=flash;center(heroShadow,x,base,1.58*unit-recoil*.018);c.restore()
  }
  if(t>.23&&t<1.67)panicMarks(x,y,scale*min(1,flinch*2,(1.67-t)*6),t);
  c.save();c.translate(round(x),round(y));
  c.rotate((.13+sin(36*t)*.055)*flinch*flash-.21*lift);
  const pose=t<.215?'idle':t<1.67?'alarm':t>1.93&&t<2.34?'leap':'run';
  c.scale(1,1+(liftScale()-1)*exit);
  center(frog[pose][floor(t*17)%8],0,0,scale);
  c.restore()
}
