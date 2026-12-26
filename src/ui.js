// Bespoke stacked lettering, shaded from the top edges of each stroke
function logo(){
  let mask=make(146,41,()=>{
    function mouth(x){
      r(x,4,17,31,white);c.clearRect(x+6,11,5,16)
    }
    mouth(0);r(18,3,25,7,white);r(27,8,8,29,white);r(20,33,14,7,white);
    mouth(48);
    // 冬
    r(74,0,8,6,white);r(74,3,19,6,white);
    poly(white,76,3,83,5,70,17,66,12);
    poly(white,85,8,94,7,88,16,78,23,69,27,66,21,76,17,83,12);
    poly(white,74,13,78,9,87,16,97,20,95,27,83,22);
    poly(white,77,23,90,27,88,33,75,29);
    poly(white,74,32,92,36,90,41,72,37);
    // 又 + 鸟
    r(101,5,18,7,white);
    poly(white,112,10,119,10,117,22,111,33,105,39,100,34,106,26,111,17);
    poly(white,101,16,106,13,122,31,117,36);
    r(121,4,6,22,white);r(127,0,8,6,white);r(122,4,21,6,white);
    r(137,9,6,10,white);r(134,15,6,4,white);
    poly(white,128,12,132,10,136,15,132,18);
    r(121,20,25,6,white);r(140,25,6,12,white);
    r(133,34,11,6,white);r(121,29,16,4,white);
  });
  const raw=mask;
  mask=make(157,41,()=>{
    let cuts=[0,18,48,66,98,121,146],gaps=[0,2,4,6,9,11];
    for(let i=0;i<6;i++){
      let n=cuts[i+1]-cuts[i];
      c.drawImage(raw,cuts[i],0,n,41,cuts[i]+gaps[i],0,n,41)
    }
  })
  let data=mask.getContext('2d').getImageData(0,0,mask.width,mask.height).data;
  let filled=(x,y)=>data[(y*mask.width+x)*4+3]>0;
  let face=make(mask.width,mask.height,()=>{
    for(let x=0;x<mask.width;x++)for(let y=0;y<mask.height;y++){
      if(!filled(x,y))continue;
      let color=y<11?'#fff076':y<22?'#ffdd36':y<31?'#ffcd1b':'#ffb416';
      if(!filled(x,y+1))color='#ff8d0a';
      if(!filled(x,y-2))color='#fff794';
      if(!filled(x,y-1))color='#fffde0';
      r(x,y,1,1,color)
    }
  });
  let base=make(mask.width,44,()=>{stamp(tint(mask,'#e66513'),0,2);stamp(face,0,0)});
  let shadow=border(base,ink,3,2);
  let united=make(shadow.width+4,shadow.height+9,()=>{
    stamp(shadow,0,9);stamp(crest,shadow.width-23,0);
    r(shadow.width-19,10,14,2,ink)
  });
  return border(united,'#fffefa',1,1)
}
const title=logo();
const tag=label('DING DONG JI',white,1,1,2,false,'#30314b');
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
  return make(212,68,()=>{
    stamp(base,0,0,2);
    let txt=label(text,ink,0,0,3,false);
    for(let i=0;i<2;i++)center(txt,(secondary?106:122)+i,29,2.16);
  })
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
  Object.assign(el.style,{left:x+'px',top:y+'px',width:round(w)+'px',height:round(w*im.height/im.width)+'px'});
}
function layout(){
  for(let button of Object.values(buttons))button.hidden=true;
  const safe=document.querySelector('#safe').getBoundingClientRect();
  let right=safe.right-pad-size/2,top=safe.top+pad+size/2;
  if(mode==='fall')return;
  place('audio',right-((canFull||mode==='run')?size*1.27:0),top,size);
  if(mode==='run'||canFull)place(mode==='run'?'pause':'screen',right,top,size);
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
const introTip=label('点击屏幕 或 按空格键跳跃',white,1,1,2,false,'#5c2a25');
const touchTip=label('轻点跳跃  再点二段跳',white,1,1,2,false,'#5c2a25');
function menuScale(){
  return min(sh/288*1.06,sw/142,(sh*.29-min(ui*1.05,sw/220)*40)/38)
}
function menuArt(time){
  const u=ui,mx=sw/2,cy=sh*.495,ty=sh*.205,runner=bird;
  const hero=runner.frames[floor(time*(previewVoice?10:5))%4];
  let level=voiceLevel(),y=cy+round(sin(time*3.5)*3+(previewVoice?4-level*4:0))*u;
  let ts=min(u*1.05,sw/220),subY=ty+ts*40;
  center(title,mx,ty,ts);
  stamp(accent,mx-ts*102,ty-ts*7,ts);
  c.save();c.translate(2*mx,0);c.scale(-1,1);stamp(accent,mx-ts*102,ty-ts*7,ts);c.restore();
  center(tag,mx,subY,ts*1.02);
  for(let k of [-1,1]){
    let a=mx+k*ts*51;
    r(a-5*ts,subY-ts,10*ts,2*ts,white)
  }
  let scale=menuScale();
  center(time%3.5>3.36?runner.happy:hero,mx,y,scale);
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
  let tip=mobile?touchTip:introTip;
  center(tip,mx,(sh+(Y+12)*zoom)*.5,min(u*.80,sw/(tip.width+18)));
}
function bestHud(){
  let safe=document.querySelector('#safe').getBoundingClientRect();
  let x=pad+safe.left,y=pad+safe.top+size*.5,scale=min(size/22,(sw-size*2.4-pad*2)/91);
  center(trophy,x+scale*8,y,scale);
  let txt=label('最高分',white,1,1,2,false);
  stamp(txt,x+scale*20,y-5.3*scale,scale*.76);
  let score=label(String(best).padStart(4,'0'),gold,1,1);
  stamp(score,x+scale*52,y-5.5*scale,scale*1.08)
}
