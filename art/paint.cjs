// Compile the hand-keyed animation drawings to independent, indexed pixel cels.
// Each sheet has its own native resolution. No bones or separate body parts
// are exported. All anchors are ground coordinates unless noted otherwise.
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const {PNG}=require('pngjs'),fs=require('node:fs');
const out=__dirname+'/cels/',manifest={},palette=new Map();
const {round,sin,cos,PI,max,min,abs,floor}=Math;
const ink='#442638',dark='#292038',brown='#86422b',rust='#bf5725',
  amber='#ef8a20',honey='#ffb927',yellow='#ffda37',lemon='#fff075',glint='#fff9bd',
  ivory='#fff6dc',cream='#ffe3b0',biscuit='#efb273',clay='#ce7754',
  sky='#8cc9eb',marine='#265690',teal='#138589',navy='#334161',
  cloud='#fffefd',milk='#f3f8ff',ice='#d4e8fc',mist='#acc7e4',storm='#7285af',
  cherry='#b02146',scarlet='#fb3740',salmon='#ff8880',rose='#eb5570';
let c;
function color(s){
 if(!palette.has(s))palette.set(s,[(parseInt(s.slice(1,3),16)),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]);
 return s
}
function P(col,d,edge,w=1.15){
 const p=new Path2D(d);
 c.fillStyle=color(col);c.fill(p);
 if(edge){c.strokeStyle=color(edge);c.lineWidth=w;c.stroke(p)}
}
function L(col,w,d){
 c.strokeStyle=color(col);c.lineWidth=w;c.stroke(new Path2D(d))
}
function E(col,x,y,w,h=w){
 c.fillStyle=color(col);c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fill()
}
function R(col,x,y,w=1,h=1){
 c.fillStyle=color(col);c.fillRect(x,y,w,h)
}
function at(x,y,fn,s=1){
 c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()
}
function nearest(r,g,b){
 let mind=1e6,v;
 for(const a of palette.values()){
  const d=(a[0]-r)**2+(a[1]-g)**2+(a[2]-b)**2;
  if(d<mind){mind=d;v=a}
 }
 return v
}
function sheet(key,w,h,x,y,frames,cols=frames.length){
 const atlas=new PNG({width:w*cols,height:h*Math.ceil(frames.length/cols)});
 const cache=new Map(),n=3;
 for(let f=0;f<frames.length;f++){
  const a=createCanvas(w*n,h*n);
  c=a.getContext('2d');c.scale(n,n);c.translate(x,y);
  c.lineJoin='round';c.lineCap='round';
  frames[f]();
  const d=c.getImageData(0,0,w*n,h*n).data;
  const set=new Uint8Array(w*h),xx=(f%cols)*w,yy=floor(f/cols)*h;
  for(let k=0;k<w*h;k++){
   const i=k%w,j=floor(k/w),m=4*((j*n+1)*w*n+i*n+1);
   if(d[m+3]<126)continue;
   const rgb=d[m]*65536+d[m+1]*256+d[m+2];
   if(!cache.has(rgb))cache.set(rgb,nearest(d[m],d[m+1],d[m+2]));
   set[k]=1;
   atlas.data.set([...cache.get(rgb),255],4*((yy+j)*atlas.width+xx+i))
  }
  // A single, common contour for all actors, with a cool light-side edge.
  for(let k=0;k<w*h;k++){
   if(set[k])continue;
   const i=k%w,j=floor(k/w);
   if(!(set[k+1]||set[k-1]||set[k-w]||set[k+w]))continue;
   const rgb=set[k-w]||set[k-1]?[63,37,52]:[78,49,60];
   atlas.data.set([...rgb,255],4*((yy+j)*atlas.width+xx+i))
  }
 }
 manifest[key]=[w,h,x,y,frames.length,cols];
 fs.writeFileSync(out+key+'.png',PNG.sync.write(atlas))
}
function finish(){fs.writeFileSync(out+'frames.json',JSON.stringify(manifest,null,1)+'\n')}
module.exports={sheet,finish,at,P,E,L,R,ink,dark,brown,rust,amber,honey,yellow,lemon,glint,ivory,cream,biscuit,clay,sky,marine,teal,navy,cloud,milk,ice,mist,storm,cherry,scarlet,salmon,rose};
