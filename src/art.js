// Drawing helpers. All source art uses integer pixels.
const main=document.querySelector('main'),view=document.querySelector('#view');
let c=view.getContext('2d',{alpha:false}), W,H,Y,dpr,zoom,sw,sh;
const outputView=c;
let scene;
const ink='#41202b', coffee='#703528', white='#fffdf1',gold='#ffda39',red='#ef3f2b';
const {round,ceil,floor,sin,cos,abs,max,min,sqrt,PI}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),mod=(v,m)=>((v%m)+m)%m;
function random(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
function make(w,h,fn){
  const a=document.createElement('canvas'),old=c;
  a.width=ceil(w);a.height=ceil(h);c=a.getContext('2d');c.imageSmoothingEnabled=false;
  fn();c=old;return a;
}
function r(x,y,w,h,col){
  c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function oval(x,y,w,h,col){
  for(let i=-h;i<=h;i++){
    let a=round(w*sqrt(1-i*i/(h+.22)**2));r(x-a,y+i,a*2+1,1,col)
  }
}
function line(x,y,X,T,col,n=1){
  const d=max(abs(X-x),abs(T-y),1);
  for(let i=0;i<=d;i++)r(x+(X-x)*i/d,y+(T-y)*i/d,n,n,col);
}
function poly(col,...p){
  let top=Infinity,bot=-Infinity;
  for(let i=1;i<p.length;i+=2){top=min(top,p[i]);bot=max(bot,p[i])}
  for(let y=top;y<bot;y++){
    const cuts=[];
    for(let i=0;i<p.length;i+=2){
      let j=(i+2)%p.length;
      if((p[i+1]>y)!=(p[j+1]>y))cuts.push(round(p[i]+(y+.5-p[i+1])/(p[j+1]-p[i+1])*(p[j]-p[i])));
    }
    cuts.sort((a,b)=>a-b);
    for(let i=0;i<cuts.length;i+=2)r(cuts[i],y,cuts[i+1]-cuts[i],1,col)
  }
}
function stamp(a,x,y,s=1,t=s){
  const x0=round(x),y0=round(y);
  c.drawImage(a,x0,y0,round(x+a.width*s)-x0,round(y+a.height*t)-y0)
}
function center(a,x,y,s=1){stamp(a,x-a.width*s/2,y-a.height*s/2,s)}
function tint(a,col){return make(a.width,a.height,()=>{stamp(a,0,0);c.globalCompositeOperation='source-in';r(0,0,a.width,a.height,col)})}
function border(a,col=ink,n=1,drop=0){
  let shadow=tint(a,col);
  return make(a.width+n*2,a.height+n*2+drop,()=>{
    for(let y=-n;y<=n+drop;y++)for(let x=-n;x<=n;x++){
      if(abs(x)+max(-y,y-drop)<=n*1.5+.5)stamp(shadow,n+x,n+y);
    }
    stamp(a,n,n);
  });
}
function box(x,y,w,h,n,col){
  r(x+n,y,w-2*n,h,col);r(x,y+n,w,h-2*n,col);
  for(let i=1;i<n;i++){r(x+i,y+n-i,w-2*i,i,col);r(x+i,y+h-n,w-2*i,i,col)}
}
function sprite(rows,palette){
  const lines=rows.trim().split('\n');
  return make(max(...lines.map(l=>l.length)),lines.length,()=>{
    lines.forEach((l,y)=>[...l].forEach((key,x)=>{if(palette[key])r(x,y,1,1,palette[key])}))
  })
}
const latin={
  0:'0e1b1b1b1b1b0e',1:'040c1c0c0c0c1e',2:'1e03030e18181f',3:'1e03030e03031e',4:'06161b1b1f0303',
  5:'1f18181e03031e',6:'0f18181e1b1b0e',7:'1f030306060c0c',8:'0e1b1b0e1b1b0e',9:'0e1b1b0f03031e',
  A:'0e1b1b1f1b1b1b',B:'1e1b1b1e1b1b1e',C:'0f18181818180f',D:'1e1b1b1b1b1b1e',E:'1f18181e18181f',
  F:'1f18181e181818',G:'0f18181b1b1b0f',H:'1b1b1b1f1b1b1b',I:'1e0c0c0c0c0c1e',J:'070303031b1b0e',
  K:'1b1b1e1c1e1b1b',L:'1818181818181f',M:'111b1f1f1b1b1b',N:'11191d1f171313',O:'0e1b1b1b1b1b0e',
  P:'1e1b1b1e181818',R:'1e1b1b1e1c1e1b',S:'0f18180e03031e',T:'1f0c0c0c0c0c0c',U:'1b1b1b1b1b1b0e',
  V:'1b1b1b1b1b0e04',Y:'1b1b1b0e040404','!':'0c0c0c0c0c000c','+':'0004041f040400','/':'010302060c0818',' ':'00000000000000'
};
const labels=new Map();
function label(str,col=white,n=1,drop=1,space=1,bold=false,edge=ink){
  let key=[str,col,n,drop,space,bold,edge].join(';');
  if(labels.has(key))return labels.get(key);
  let letters=[...str],han=letters.some(ch=>cn[ch]),width=letters.reduce((w,ch)=>w+(cn[ch]?11:5)+space,0)-space;
  let a=make(width+Number(bold),han?11:7,()=>{
    let x=0;
    for(const ch of letters){
      if(cn[ch]){
        cn[ch].forEach((row,j)=>{for(let i=0;i<11;i++)if(row&(1<<i))r(x+i,j,1+bold,1,col)});
        x+=11+space
      }else{
        if(!latin[ch])throw Error('Missing letter: '+ch);
        latin[ch].match(/../g).forEach((row,j)=>{for(let i=0;i<5;i++)if(parseInt(row,16)&(16>>i))r(x+i,j+(han?2:0),1+bold,1,col)});
        x+=5+space
      }
    }
  });
  if(n)a=border(a,edge,n,drop);
  if(labels.size>400)labels.clear();
  labels.set(key,a);return a
}
const spark=make(11,13,()=>{
  r(5,0,1,13,'#ffac16');r(0,6,11,1,'#ffac16');
  poly('#ffae14',5,1,6,1,8,4,11,6,8,9,6,12,5,12,3,9,0,6,3,4);
  r(4,3,3,7,'#fff545');r(2,5,7,3,'#fff545');r(5,4,1,4,white);r(4,6,3,1,white);
});
const twinkle=tint(spark,'#fff');
