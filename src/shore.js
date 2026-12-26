// A second, seaside course for a completed set. Its layers are cached at resize.
let coast,coastMix=0;
function palm(x,y,h,lean){
  const top=x+lean,w=h/14;
  for(let i=0;i<h;i++){
    const v=i/h,cx=round(x+lean*v*v),size=round(w*(1-.35*v));
    r(cx-size-1,y-i,size*2+3,1,'#a96345');
    r(cx-size,y-i,size*2-1,1,i%8===0?'#c68043':'#eca34b');
    r(cx-size+1,y-i,size,1,i%8===0?'#e79439':'#ffd67a')
  }
  for(let [end,dy,bend,width] of [[-26,-16,11,4],[26,-19,12,5],[6,-29,5,4],[-36,1,13,5],[35,3,14,5],[-22,23,11,6],[20,17,9,6]]){
    for(let i=0;i<=abs(end);i++){
      const v=i/abs(end),cx=round(top+end*v),cy=round(y-h+dy*v-sin(PI*v)*bend);
      const sz=ceil((.18+sin(PI*v)*.86)*width);
      r(cx,cy-sz,1,2*sz+1,'#076d5d');
      r(cx,cy-sz,1,sz+2,'#149d61');r(cx,cy-sz,1,2,'#9bda43');
      if(i%6<4)r(cx,cy+1,1,sz,'#199453')
    }
  }
  for(const [dx,dy] of [[-4,4],[4,5],[0,0]]){
    oval(top+dx,y-h+dy,4,4,'#794337');oval(top+dx-1,y-h+dy-1,3,3,'#bd6d31')
  }
}
function makeCoast(){
  const rand=random(890),w=max(512,W),level=round(min(129,Y*.39));
  const backdrop=make(W,H,()=>{
    const g=c.createLinearGradient(0,0,0,Y-level);
    g.addColorStop(0,'#2089f5');g.addColorStop(.62,'#61d9ff');g.addColorStop(1,'#cffcff');
    r(0,0,W,H,g);
    const sx=round(W*.78),sy=round((Y-level)*.53);
    for(const [s,col] of [[38,'#fffde129'],[30,'#ffffcb55'],[23,'#ffffcc89'],[19,'#fffbb4'],[16,'#fffedd']])oval(sx,sy,s,s,col);
    const water=c.createLinearGradient(0,Y-level,0,Y-13);
    water.addColorStop(0,'#008ccc');water.addColorStop(.36,'#0ac4ea');water.addColorStop(.82,'#44e7ee');water.addColorStop(1,'#bbf6eb');
    r(0,Y-level,W,level,water);
    for(let i=0;i<80;i++){
      const z=rand(),x=sx+(rand()-.5)*(34+64*z);
      r(x,Y-level+z*(level-15),rand()*13+1,1,'#fffcc450')
    }
  });
  const islands=make(w,78,()=>{
    for(let j=0;j<w;j+=280){
      const x=j+85;
      for(let i=0;i<8;i++){
        let cx=x+i*14,h=round(10+rand()*17+sin(i*.5)*16);
        oval(cx,74,24,h,'#45aeb7');oval(cx,74,21,h-4,'#218d98');
        oval(cx,74,22,round(h*.72),'#4ab599')
      }
      for(let i=0;i<42;i++){
        let xx=x+rand()*133-20;
        oval(xx,73,9,rand()*11+2,'#239b81');oval(xx-2,72,6,rand()*8+2,'#74cf76')
      }
      r(x-29,73,165,6,'#ffdf94');r(x-33,76,174,2,'#fffde7')
    }
  });
  const boat=make(59,32,()=>{
    poly('#ff633e',9,20,22,1,22,20);poly(white,25,1,44,20,25,20);
    r(23,1,1,22,'#37748e');r(24,1,6,2,'#ffbf35');r(16,23,27,1,white);
    poly('#2876b6',4,22,52,22,44,29,12,29);r(8,24,39,2,white);r(0,29,57,1,'#b6fbff')
  });
  const beach=make(w,146,()=>{
    // A soft strip of white surf and palms behind the running lane.
    for(let x=0;x<w;x++){
      let dy=round(sin(8*PI*x/w)*3+sin(24*PI*x/w)*2);
      r(x,112+dy,1,35,'#d8ffff');r(x,116+dy,1,31,'#fff2af');
      r(x,119+dy,1,28,'#ffdb80')
    }
    for(let x=56;x<w-15;x+=307){
      oval(x+10,130,31,3,'#eab963');
      palm(x,129,86,-16);palm(x+10,132,60,21);
      for(let i=0;i<6;i++){
        const xx=x-20+rand()*51;
        oval(xx,130,9,4,'#079675');oval(xx,128,6,4,'#9ad748')
      }
    }
    for(let i=0;i<w*.38;i++)r(rand()*w,124+rand()*20,1+rand()*5,1,rand()<.5?'#ffeba8':'#f3b365')
  });
  const road=make(w,H-Y,()=>{
    const d=H-Y;
    r(0,0,w,d,'#dc874a');r(0,6,w,d,'#f3a94b');
    for(let i=0;i<d*w/40;i++){
      const x=rand()*w,y=rand()*d;
      r(x,y,2+rand()*5,1+rand()*2,rand()<.55?'#e99445':'#ffc368')
    }
    for(let i=0;i<w;i+=3){
      const h=round(rand()*4+8);
      r(i,0,3,h+2,'#ba6636');r(i,0,3,h,'#f9c35c');r(i,0,3,h-4,'#ffe580')
    }
    r(0,0,w,2,'#fff9b5');r(0,2,w,1,'#fff297')
  });
  return {w,level,boat,beach,backdrop,islands,road}
}
function drawCoast(t,d){
  const {w,level,boat,beach,backdrop,islands,road}=coast;
  function scroll(im,k,y){
    for(let x=-round(mod(d*k,w));x<W;x+=w)stamp(im,x,y)
  }
  stamp(backdrop,0,0);
  for(const {x,y,a,v} of clouds)center(a,mod(x-d*.055*v-t*v+68,W+136)-68,y*.79);
  scroll(islands,.09,Y-level-66);
  const bx=mod(w*.60-d*.11-t*4,w+60)-30;
  center(boat,bx,Y-level+19+sin(t*3)*1.2,.88);
  for(let n=0;n<w*.30;n++){
    let x=mod((n*127.2-d*.18+t*4),w),z=mod(n*18.36,level-40);
    r(x,Y-level+14+z,4+sin(t*3+n)*3,1,n%3?'#b6ffff99':'#effffe')
  }
  scroll(beach,.39,Y-146);
  r(0,0,W,Y,'#f8feff22');
  scroll(road,1,Y)
}
