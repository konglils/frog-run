// The announcement owns its own clock. The course does not exist until it ends.
let opening=null;
const openingLength=voiceRanges.intro.reduce((s,[from,to])=>s+to-from,0);
function beginOpening(){
  const voiced=say('intro');
  opening={last:performance.now(),wall:0,t:0,progressAt:0,origin:voiced?voiceUntil-openingLength:null}
}
function advanceOpening(now){
  const a=opening;
  a.wall+=max(0,(now-a.last)/1000);a.last=now;
  // Follow Web Audio across a pause. A muted or unavailable audio device must
  // never leave the user waiting for an 'ended' event.
  if(a.origin!==null&&!muted&&audioCtx){
    const audioTime=audioCtx.currentTime-a.origin;
    if(audioTime>a.t)a.progressAt=a.wall;
    a.t=max(a.t,audioTime);
    if(a.wall-a.progressAt>.4)a.t=max(a.t,a.wall-.4)
  }else a.t=max(a.t,a.wall);
  if(a.t>=openingLength){
    // A blocked audio device must not replay a queued call during the run.
    if(a.origin!==null&&audioCtx&&audioCtx.currentTime<voiceUntil)stopVoices();
    enterCourse()
  }
}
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
  const base=my+110;
  const show=smooth(ramp(0,.25))*(1-smooth(ramp(1.84,2.14)));
  if(show>0){
    const gx=mx-min(86,W*.336)-96*(1-show);
    const mouth=gx+83,hy=base-53-6*pulse;
    c.save();c.globalAlpha=show;
    oval(round(gx),round(base),34,5,'#17428968');
    const frame=t<.23?floor(t*18):t>1.84?round(4*show):
      (t>1.20&&t<1.35?min(9,7+floor((t-1.2)*20)):round(3+pulse*3));
    drawCel('call',frame,gx,base);
    for(let j=-1;j<=1;j++){
      const from=5+2*pulse,to=from+(j?10:14)*(1+.45*pulse);
      line(mouth+from,hy+j*12,mouth+to,hy+j*19,'#ed6717',4);
      line(mouth+from,hy+j*12-2,mouth+to,hy+j*19-2,'#fff055',3);
      line(mouth+from,hy+j*12-2,mouth+from+3,hy+j*13-2,white,2)
    }
    c.restore()
  }
  const flinch=smooth(ramp(.23,.37));
  const hop=(from,to)=>sin(PI*ramp(from,to));
  const recoil=hop(.24,.82)*16+hop(.83,1.49)*22+hop(1.48,1.91)*10;
  const flee=smooth(ramp(1.60,1.85));
  const offset=min(W*.292,73)-10+flinch*10+flee*6;
  const x=mx+offset*flash+(startX()-mx)*exit;
  const y=(my+38)*(1-enter)+(base-recoil)*flash+Y*exit-lift*min(57,H*.18);
  if(flash>.1){
    c.save();c.globalAlpha=flash;center(heroShadow,x,base,1.58-recoil*.018);c.restore()
  }
  if(t>2.19)center(heroShadow,startX(),Y+1,smooth(ramp(2.19,openingLength)));
  if(t<.215)drawCel('idle',0,x,y);
  else if(t<1.67){
    const beat=floor((t-.215)*17);
    drawCel('alarm',beat<4?beat:4+(beat-4)%8,x,y);
    if(t>.29)panicMarks(x,y,t,true)
  }else if(t<1.89)drawCel('dash',(t-1.67)*23,x,y);
  else drawCel('launch',min(11,floor((t-1.89)*24)),x,y)
}
