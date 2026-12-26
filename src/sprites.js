const snow='#fffefa',creamShade='#f9ede4',lilac='#d7d2e0',slate='#9d9ab3',blueTape='#2280d8';
function eyes(xs,y,expression){
  for(let x of xs){
    if(expression==='hurt'){
      line(x-2,y-2,x+2,y+2,ink,2);line(x+2,y-2,x-2,y+2,ink,2)
    }else if(expression==='happy'){
      r(x-2,y-1,5,2,ink);r(x-3,y,2,2,ink);r(x+2,y,2,2,ink)
    }else{
      box(x-2,y-2,4,5,1,'#231f2c');r(x-1,y-1,1,1,white)
    }
  }
}
function chick(phase,expression){
  const air=phase<4,f=phase%4,swing=[0,1,0,-1][f],tilt=air?1:swing;
  return make(66,60,()=>{
    // Feet swing in opposite directions.
    for(const side of [-1,1]){
      const x=side<0?27:39,x2=x+tilt*side*6,y=53-(side*tilt<0?3:0);
      const foot=make(19,12,()=>{
        line(x-x2+8,0,8,y-48,'#ff9417',3);
        box(side*tilt<0?3:7,y-48,9,4,2,'#ed671a');r(side*tilt<0?4:8,y-48,6,2,'#ffb22e')
      });
      stamp(border(foot,ink,2),x2-10,46)
    }
    // Single sweeping silhouette, from the tail through the long neck.
    const shape=make(56,52,()=>{
      const plumage=(dx,dy,col)=>{
        oval(24+dx,36+dy,19,13,col);
        poly(col,5+dx,36+dy,5+dx,28+dy,7+dx,21+dy,9+dx,21+dy,15+dx,28+dy,26+dx,28+dy,35+dx,32+dy);
        oval(33+dx,18+dy,11,10,col);
        box(22+dx,17+dy,23,22,4,col);
        oval(31+dx,35+dy,12,12,col)
      };
      plumage(0,0,lilac);
      plumage(0,-2,creamShade);
      oval(25,35,17,10,snow);
      poly(snow,6,32,7,21,10,25,15,28,26,28,33,37,15,40);
      oval(33,17,11,11,snow);box(23,17,21,19,3,snow);
      oval(34,31,9,10,snow);
      r(22,18,2,10,creamShade);r(23,28,2,4,creamShade);
      r(41,26,2,6,'#ffefdc');
      // Dark dot eyes and short amber beak.
      eyes([29,40],17,expression);
      box(30,23,10,5,2,'#da7615');
      box(30,21,10,5,2,'#f79900');box(32,19,6,6,2,'#ffb600');
      r(33,20,3,2,'#ffdc46');r(31,24,7,1,'#ffaf13');
      if(air&&f%2){r(32,26,6,2,'#852c20');r(33,27,4,1,'#f57736')}
    });
    stamp(border(shape,ink,2),5,1);
    // Oval red comb with a bright curved highlight.
    oval(41,7,6,7,ink);oval(41,7,4,6,'#ad1728');oval(40,6,3,5,'#ed1632');
    r(39,3,3,2,'#ff7580');r(38,5,1,2,'#ff7880');
    // Thin black arms like the ones holding the phone in the video.
    const reach=air?[-6,-11,-7,-3][f]:swing*6;
    line(33,36,25,37+round(reach*.4),ink,2);
    line(25,37+round(reach*.4),20,39+reach,ink,2);
    line(50,36,55,36+round(reach*.4),ink,2);
    line(55,36+round(reach*.4),60,34+reach,ink,2)
  })
}
function suit(phase,expression,arms=true){
  const air=phase<4,f=phase%4,swing=[0,1,0,-1][f],stride=air?1:swing;
  return make(66,60,()=>{
    for(const side of [-1,1]){
      const x=33+side*(8+stride*4),y=53-(side*stride<0?3:0);
      line(x,45,x,y,ink,10);line(x+1,46,x+1,y,snow,8);
      box(x-3,y-2,13,8,3,ink);box(x-1,y,9,4,2,lilac);box(x,y,8,3,1,snow);
      r(x,y-2,9,2,blueTape)
    }
    const body=make(44,52,()=>{
      oval(21,34,18,16,lilac);
      oval(21,31,18,16,creamShade);oval(23,30,16,15,snow);
      oval(22,17,15,16,lilac);oval(23,16,14,15,snow);
      r(9,18,27,13,snow);
      line(6,37,24,41,blueTape,2);line(24,41,37,38,blueTape,2);
      line(8,19,25,23,blueTape,2);line(25,23,36,20,blueTape,2);
      line(24,21,25,41,blueTape,2);r(24,42,2,8,'#226eb2');
      r(22,1,3,6,blueTape);r(24,2,1,4,'#75ceff');
      box(11,6,25,14,5,slate);box(12,7,23,11,4,'#5f4a47');
      box(13,8,21,9,4,'#ffdbac');eyes([18,29],12,expression);
      poly('#225d91',13,15,23,12,34,15,30,20,25,23,19,22,15,19);
      poly('#49aff9',14,16,23,13,33,16,30,19,25,22,17,19);
      line(17,15,23,13,'#b9efff',1);line(23,13,31,15,'#b9efff',1);
      r(23,16,6,1,'#7cd4ff');r(21,18,5,1,'#7cd4ff')
    });
    stamp(border(body,ink,2),9,1);
    if(!arms)return;
    for(const side of [-1,1]){
      const x=33+side*15,tx=33+side*26;
      const y=air?[18,13,16,20][f]:33+side*swing*6;
      line(x-4,21,tx-4,y-3,ink,10);oval(tx,y,5,6,ink);
      line(x-2,23,tx-2,y-1,lilac,7);
      line(x-2,22,tx-2,y-2,snow,6);
      line(tx-side*4-1,y-3,tx-side*4+1,y+3,blueTape,2);
      oval(tx,y,3,4,creamShade);oval(tx,y-1,3,3,snow)
    }
  })
}
const guardRun=Array.from({length:4},(_,i)=>suit(i+4,'awake',false));
const wings=Array.from({length:4},(_,i)=>border(make(24,27,()=>{
  const h=[1,9,22,12][i];
  for(let j=0;j<3;j++){
    const end=h+round((13-h)*j*.25)+j*2;
    line(16,12,j*3,end,lilac,5);line(16,12,j*3,end,snow,4)
  }
  oval(16,14,6,4,snow)
})));
const flyingBird=Array.from({length:4},(_,i)=>make(72,64,()=>{
  stamp(chick(i,'awake'),3,1);stamp(wings[i],4,22);
  c.save();c.translate(71,19);c.scale(-.77,.9);stamp(wings[i],0,0);c.restore()
}));
// The guard's hands are separate so they can wrap around the frog on contact.
function sleeve(x,y,ex,ey,hx,hy){
  for(const [w,col] of [[12,ink],[9,lilac],[7,snow]]){
    const h=w/2;
    line(x-h,y-h,ex-h,ey-h,col,w);line(ex-h,ey-h,hx-h,hy-h,col,w);
    oval(round(ex),round(ey),floor(h),floor(h),col)
  }
  const dx=hx-ex,dy=hy-ey,d=max(1,Math.hypot(dx,dy));
  const mx=hx-dx/d*5,my=hy-dy/d*5;
  line(mx-4*dy/d-1,my+4*dx/d-1,mx+4*dy/d-1,my-4*dx/d-1,blueTape,3);
  oval(round(hx),round(hy),6,6,ink);oval(round(hx),round(hy),4,4,'#d2f1ff');
  oval(round(hx)-1,round(hy)-1,3,3,white)
}
function pup(frame,style){
  let fur='#b86436',light='#e99542',cream='#fff1bf',shade='#813f2c';
  if(style===1){fur='#6a4a4d';light='#856362';shade='#583c44'}
  if(style===2){fur='#f1a848';light='#ffcf77';cream='#fffae6';shade='#a35b38'}
  return border(make(38,27,()=>{
    // Tail
    line(28,17,35,11,shade,3);line(34,11,34,8,fur,3);r(33,7,3,3,cream);
    for(let i=0;i<4;i++){
      let x=8+i*6+(frame%2?0:(i%2===0?-3:3)),y=(i+frame)%2===0?21:19;
      r(x,y,4,5,shade);box(x-2,y+3,6,3,1,cream)
    }
    let dy=frame%2;
    oval(20,15+dy,12,7,fur);oval(21,14+dy,11,5,light);r(13,20+dy,12,2,cream);
    r(13,11+dy,5,11,'#c52c38');r(14,12+dy,2,9,'#ff474a');r(15,20+dy,3,3,gold);
    poly(fur,3,8,4,0,10,5,16,1,19,1,19,11);
    poly('#693035',14,6,18,2,18,7);
    box(2,5+dy,18,14,4,fur);box(2,5+dy,15,10,3,light);
    box(0,12+dy,14,9,3,cream);box(9,10+dy,9,7,3,cream);
    r(5,8+dy,3,4,ink);r(6,8+dy,1,1,white);r(6,6+dy,4,1,shade);
    box(0,12+dy,5,3,1,ink);r(2,12+dy,2,1,'#aa6e53');
    r(2,16+dy,9,2,ink);r(10,15+dy,2,2,ink);r(4,18+dy,4,4,'#ff5965');
    r(4,18+dy,1,3,'#da364e');r(11,13+dy,3,1,'#f99a68')
  }),ink,1)
}
const dogs=[0,1,2].map(style=>[0,1,2,3].map(frame=>pup(frame,style)));
const bell=border(sprite(`
.....oo.....
....oyyo....
....oyyo....
...oooooo...
..oyywwyyo..
..oywyyyao..
..oywyyyao..
..oyyyyaao..
.oyyyyyaaao.
.oyyyyaaaao.
oyyyyyyyyyyo
owwwyyyyyyyo
.oooooooooo.
....oyyo....
.....oo.....`,{y:gold,w:white,a:'#ff9514',o:'#aa4c15'}),'#74351c');
const trophy=border(sprite(`
...aaaaaaaa...
aaayyyyyyyyaaa
ayayywwyyyayay
a.ayywyyyyaa.a
aaayywyyyaayaa
.aayyyyyyaaaa.
...ayyyyaa....
....ayyaa.....
.....aya......
.....aya......
...ayyyyya....
..aaaaaaaaa...
..abbwybbba...
..aaaaaaaaa...`,{a:'#e87d16',y:'#ffda24',w:'#fffac8',b:'#8c4336'}),ink,1,1);
