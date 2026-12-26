// Tileable parallax scenery. The same field continues from the menu into a run.
let sky,clouds=[],layers=[],mill,land;
function cloud(seed,size){
  const rand=random(seed);
  let puffs=[[.48,.26,.195],[.27,.15,.116],[.14,.095,.085],[.68,.15,.15],[.83,.085,.088]];
  let shape=make(size,.46*size,()=>{
    let p=puffs.map(([x,y,d])=>[x*size,(.46-y*.68)*size,(d+rand()*.035)*size]);
    for(let i=0;i<13;i++)p.push([(.09+rand()*.82)*size,.42*size,(.04+rand()*.075)*size]);
    for(const [dy,col] of [[.035,'#afdfff'],[.002,'#d3eeff'],[-.05,'#fffef5']]){
      for(let [x,y,d] of p){
        if(d<size*.1&&dy<0)continue;
        if(d>size*.1&&dy<0)y+=d*.05;
        oval(round(x),round(y+dy*size),round(d),round(d*.87),col)
      }
    }
    for(let i=0;i<6;i++){
      let d=round((.04+rand()*.05)*size);
      oval(round((.12+rand()*.74)*size),round(size*.37),d,round(d*.8),'#dbf3ff')
    }
    let limit=round(size*.42);
    c.clearRect(0,limit,size,size);
    r(.07*size,limit-2,size*.86,2,'#b5e6ff');
    r(.02*size,limit-3,size*.91,1,'#e6f8ff');
    for(let i=0;i<14;i++)r(rand()*.97*size,limit-4+rand()*6,size*(.03+rand()*.1),1,rand()>.5?'#dff5ff':'#fffef5');
  });
  return shape
}
function range(w,h,seed,base,amp,cols){
  let rand=random(seed),peaks=[];
  for(let i=-1;i<w/55+2;i++)peaks.push([55*i+rand()*30,base+amp*(rand()-.4),.65+rand()*.7]);
  for(let x=0;x<w;x++){
    let height=0,slope=0;
    for(let [p,y,s] of peaks){
      let dx=x-p;
      if(abs(dx)>w/2)dx-=Math.sign(dx)*w;
      let v=y-abs(dx)*s+min(5,abs(dx)*.5);
      if(v>height){height=v;slope=dx}
    }
    let yy=round(h-height+sin(.35*x)+sin(.9*x)*.8+rand()*1.7);
    r(x,yy,1,h,cols[0]);
    let cut=round(yy+4+abs(slope)*.4+sin(.25*x)*3+rand()*4);
    if(slope>-5+sin(x*.3)*5)r(x,yy,1,cut-yy,cols[1]);
    else if(rand()<.6)r(x,yy,1,rand()*6,cols[1]);
    if(slope<-7&&rand()<.25)r(x,yy+rand()*8,1,rand()*4,cols[2]);
  }
}
const paleLeaves=['#369b81','#47b879','#72d869','#b1ea67'];
const leaves=['#196361','#228857','#46b447','#91d944','#d5f35c'];
function bush(x,y,d,colors,rand){
  let parts=[];
  for(let i=0;i<10;i++){
    let a=i*PI/9;
    parts.push([round(x+cos(a)*d*.74),round(y-sin(a)*d*.54),round(d*(.2+rand()*.22))])
  }
  oval(x,y,d,round(.6*d),colors[0]);
  for(const [u,v,s] of parts){
    oval(u,v,s,s,colors[0]);
    oval(u,v-1,s-1,s-1,colors[1]);
    oval(u-1,v-round(s*.25)-1,s-2,max(1,round(s*.7)),colors[2]);
    if(s>3){
      oval(u-2,v-round(s*.5)-1,s-3,max(1,round(s*.39)),colors[3]);
      for(let i=0;i<s/2;i++){
        let tx=u+round((rand()-.55)*s),ty=v-round(rand()*.8*s);
        r(tx,ty,2,1,colors[1+floor(rand()*(colors.length-1))]);
      }
    }
  }
}
function tree(x,y,k,rand){
  c.save();c.translate(x,y);c.scale(k,k);
  poly('#643941',-8,0,-4,-6,-6,-36,6,-36,4,-8,8,0);
  poly('#a55538',-5,-2,-3,-10,-4,-32,3,-31,2,-6,4,-2);
  r(-3,-24,2,17,'#d58043');r(0,-13,1,6,'#884235');
  for(let a of [-1,1]){
    line(0,-18,a*16,-35,'#6a3936',4);
    line(0,-18,a*16,-35,'#b15a3c',2)
  }
  for(let [dx,dy,s] of [[0,-34,25],[-18,-34,13],[17,-33,14],[-10,-47,18],[10,-44,17],[1,-55,16]]){
    oval(dx,dy,s-2,round(s*.65),leaves[0]);
    bush(dx,dy,s,leaves,rand);
  }
  for(let i=0;i<20;i++){
    let x=round(rand()*33-18),y=round(rand()*22-54);
    r(x,y,3,1,'#8fdb41');r(x-1,y+1,2,1,'#8fdb41')
  }
  c.restore();
}
function barn(x,y){
  c.save();c.translate(x,y);
  let trim='#fff3c5',shade='#cc6451',roof='#48608b';
  // Grain silo, pitched roof and striped siding
  oval(19,-24,7,6,roof);oval(18,-25,5,4,'#7385ac');r(18,-31,2,2,roof);
  r(12,-24,15,24,'#98a9c1');r(13,-24,10,24,'#d0e0d3');r(14,-24,3,23,trim);
  for(let i=0;i<5;i++)r(12,-23+i*5,15,1,'#839abe');
  r(-18,-15,36,15,'#ae4150');
  for(let i=-17;i<18;i+=3)r(i,-14,1,14,'#e1554d');
  poly('#f05340',-19,0,-19,-15,-16,-22,-7,-27,2,-22,5,-15,5,0);
  for(let i=-18;i<5;i+=3)r(i,-15,1,15,shade);
  poly('#395377',-7,-27,10,-27,18,-22,22,-15,5,-15,2,-22);
  poly('#6082a0',-7,-27,10,-27,18,-22,2,-22);
  for(let i=-19;i<=4;i+=21)r(i,-15,2,15,trim);
  r(-20,-15,25,2,trim);r(-19,-2,23,2,trim);
  r(-14,-13,14,13,trim);r(-12,-12,10,12,'#a33240');
  line(-12,-11,-3,-1,trim);line(-3,-11,-12,-1,trim);
  r(-10,-23,6,6,trim);r(-9,-22,4,4,'#704154');
  for(let i=0;i<2;i++){
    r(7+i*6,-12,5,5,trim);r(8+i*6,-11,3,3,'#563451')
  }
  for(let a of [1,-1]){
    line(-8,-28,-8+a*9,-23,roof,3);line(-8+a*9,-23,-8+a*13,-16,roof,3);
    line(-8,-27,-8+a*9,-22,trim,2);line(-8+a*9,-22,-8+a*13,-15,trim,2)
  }
  c.restore();
}
function windmill(x,y){
  c.save();c.translate(x,y);
  poly('#b8a5a1',-10,0,-6,-33,7,-33,11,0);
  poly('#fff0bc',-9,0,-6,-32,4,-32,5,0);
  r(-6,-30,14,3,'#d8966c');
  poly('#b44043',-10,-30,-7,-37,0,-43,7,-37,11,-30);
  poly('#f15a3d',-9,-31,-6,-37,0,-42,4,-31);
  r(-2,-20,4,5,'#76506a');r(-3,-8,6,8,'#8b4750');r(-1,-44,2,2,'#775272');
  for(let i=-9;i<12;i+=4)r(i,-15,1,5,'#985346');
  r(-10,-15,22,1,'#975646');r(-11,-11,24,2,'#8a4850');
  c.restore()
}
function sails(x,y,t){
  for(let i=0;i<4;i++){
    let a=t*.51+i*PI/2+.53,u=cos(a),v=sin(a);
    line(x,y,x+u*24,y+v*24,'#8f4c40',2);
    for(let j=6;j<=23;j++){
      line(x+u*j-v,y+v*j+u,x+u*j-v*5,y+v*j+u*5,(j-6)%5===0?'#dd9953':'#fff6d2',2)
    }
  }
  oval(x,y,3,3,'#874450');r(x-1,y-1,3,3,'#ffcc6a')
}
function fence(x,y,count){
  for(let h of [6,14]){
    r(x,y-h,19*count,5,'#984a2b');r(x,y-h,19*count,3,'#e88a42');r(x,y-h,19*count,1,'#ffca66');
  }
  for(let i=0;i<=count;i++){
    let a=x+i*19;
    box(a-3,y-18,7,21,2,'#9d5032');box(a-2,y-18,5,20,1,'#fba553');
    r(a-2,y-17,2,17,'#ffc46a');r(a+2,y-16,1,16,'#d4733e');r(a-1,y-18,3,1,'#ffe195');
    for(let h of [13,5])r(a-1,y-h,2,2,'#994839');
  }
}
function flower(x,y,col,k){
  r(x,y,1,k,'#22823f');r(x+1,y+3,2,1,'#388141');r(x-2,y+2,2,1,'#47a343');
  r(x-1,y-2,3,5,col);r(x-2,y-1,5,3,col);r(x-1,y-1,3,3,'#ffb319');r(x-1,y-1,2,2,'#fff26b')
}
function setupWorld(){
  let rand=random(123);
  sky=make(W,H,()=>{
    let g=c.createLinearGradient(0,0,0,Y);
    g.addColorStop(0,'#449efe');g.addColorStop(.36,'#68caff');g.addColorStop(.72,'#a1edff');g.addColorStop(1,'#fff5c2');
    r(0,0,W,H,g);
    for(let i=0;i<36;i++){
      let x=rand()*W,y=rand()*Y*.78;
      r(x,y,rand()*12+2,1,'#ffffff32');
      if(i%4==0)r(x+3,y+2,rand()*5,1,'#ffffff38');
    }
  });
  clouds=[];layers=[];
  let wide=W>330;
  let groups=wide?[[.065,.33,96],[.235,.155,43],[.87,.235,99],[1.03,.38,67],[.735,.44,45],[.19,.48,52],[-.01,.12,50],[.687,.09,26]]:[[.06,.39,71],[.92,.28,78],[.13,.105,32],[.8,.55,46],[.12,.54,35]];
  for(const [x,y,s] of groups)clouds.push({x:W*x,y:H*y,a:cloud(floor(rand()*1000),s),v:.55+rand()*.8});
  let L=max(W,500);
  function layer(k,h,fn,w=L){layers.push({k,a:make(w,h,()=>fn(h,w))})}
  layer(.045,127,(h,w)=>{
    for(let i=0;i<w;i+=18){
      let size=round(44+rand()*39);
      stamp(cloud(i,size),i-22,h-61-rand()*19);
    }
  });
  layer(.085,103,(h,w)=>range(w,h,34,61,43,['#78c4e6','#91d8ef','#adeaf6']));
  layer(.135,94,(h,w)=>range(w,h,43,46,32,['#43acc3','#5ecacb','#8cdec6']));
  layer(.185,72,(h,w)=>{
    for(let x=0;x<w;x++){
      let y=round(h-36-sin(x*PI*6/w)*9-cos(x*PI*12/w)*3);
      r(x,y,1,h,'#62c861');r(x,y,1,5,'#a5e85e');r(x,y+4+rand()*2,1,6,'#86dc57');
      if(rand()<.15)r(x,y+floor(rand()*14),3+rand()*4,1,'#b3ef60');
      if(rand()<.11){
        oval(x,y,2,4,'#36ab79');r(x,y-3,1,3,'#65cf65')
      }
    }
  });
  mill=round(W*(wide?.211:.105));
  layer(.24,97,(h,w)=>{
    for(let i=1;i<w;i+=10)bush(i,h-24,round(6+rand()*10),paleLeaves,rand);
    r(0,h-26,w,27,'#92d63c');r(0,h-26,w,2,'#cfef61');
    for(let i=0;i<w/3;i++)r(rand()*w,h-25+rand()*15,2+rand()*9,1,rand()<.5?'#ccec50':'#72bf3b');
    for(let i=0;i<w-80;i+=480){
      windmill(i+mill,h-26);
      barn(i+round(min(W,600)*(wide?.788:.87)),h-23);
    }
  });
  layer(.34,124,(h,w)=>{
    for(let x=0;x<w;x+=13)bush(x,h-9,round(rand()*11+6),leaves,rand);
    tree(3,h-7,wide?1.33:.84,random(790));
    tree(w+3,h-7,wide?1.33:.84,random(790));
    tree(W-1,h-7,wide?1.1:.64,rand);
    if(wide){tree(round(W*.895),h-9,.72,rand);tree(round(W*.104),h-8,.57,rand)}
    if(W<w-175)tree(W+91,h-7,.85,rand);
    r(0,h-10,w,10,'#49ac37');r(0,h-10,w,2,'#8dda36')
  },L+104);
  layer(.61,50,(h,w)=>{
    let length=floor(W*.23/19);
    fence(round(.043*W),h-2,length);
    fence(round(.957*W-19*length),h-2,length);
    if(W<w-115)fence(W+50,h,3);
    for(let x=0;x<w;x+=2){
      let y=round(h-rand()*4-2);
      r(x,y,3,h-y,'#6ac331');r(x,y,1,1,'#acdf32');
      if(rand()<.12)r(x,y-2,1,4,'#8ad233');
    }
    for(let [x,d] of [[0,23],[W*.09,12],[W*.3,8],[W*.68,10],[W*.95,17],[W,25]])bush(round(x),h+2,d,leaves,rand);
  });
  let depth=H-Y;
  land=make(L,depth+16,()=>{
    let h=16;
    for(let i=0;i<L*.045;i++){
      let x=round(i/(L*.045)*L+rand()*9);
      if(abs(x-W*.5)>W*.13||i%3===0)flower(x,h-round(rand()*5+5),[white,'#ff5349','#fff55f',white][i%4],8);
    }
    for(let x=3;x<L;x+=3){
      if(rand()>.78)line(x,h,x-2,h-4,'#b5eb33');
      if(rand()>.7)r(x,h-3,1,2,'#efff70');
    }
    r(0,h,L,depth,'#a45032');r(0,h+14,L,depth,'#ce6b38');
    for(let y=12;y<depth;y+=6){
      for(let x=-floor(rand()*7);x<L;){
        let d=round(6+rand()*9);
        box(x,y+h,d-1,6,1,['#db7539','#ed8a43','#bd5c33','#d4703b'][floor(rand()*4)]);
        if(rand()<.5)r(x+2,y+1+h,round(rand()*4)+1,2,'#f29a50');
        x+=d
      }
    }
    for(let i=0;i<depth*L/140;i++)r(rand()*L,h+14+rand()*(depth-14),rand()*3+1,1,'#ac512f');
    for(let i=0;i<L;i+=3){
      let d=10+round(rand()*4);
      r(i,h,3,d+2,'#863e2e');r(i,h,3,d,'#367835');r(i,h,3,d-2,'#56ae23');
      r(i,h,3,d-4,'#88d922');r(i,h,3,d-7,'#bbef36');
      if(rand()<.42)r(i+1,h+d-7,1,3,'#a2e928');
      if(rand()<.2)r(i+1,h-2,1,3,'#c0ed3d');
    }
    r(0,h,L,2,'#e4fa66');r(0,h+2,L,1,'#acf638');
    for(let i=0;i<L/5;i++){
      let x=round(rand()*L);r(x,h+3,1,rand()*4,'#caf442');
      if(i%2)r(x+1,h+1,2,2,'#e4fa66')
    }
  })
}
function background(t,distance){
  stamp(sky,0,0);
  for(let {x,y,a,v} of clouds){
    let pos=mod(x-distance*.055*v-t*v+68,W+136)-68;
    center(a,pos,y)
  }
  for(let {k,a} of layers){
    let delta=round(mod(k*distance,a.width));
    for(let i=-delta;i<W;i+=a.width){
      stamp(a,i,Y-a.height);
      if(k===.24)sails(i+mill,Y-57,t)
    }
  }
  if(mode!=='menu')r(0,0,W,Y,'#f8feff2f');
  for(let i=-round(mod(distance,land.width));i<W;i+=land.width)stamp(land,i,Y-16);
}
