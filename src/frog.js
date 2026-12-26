// The runner is drawn in a 72 by 80 cel. His head and belly share a continuous outline.
const butter='#ffdb39',ochre='#db8a18',footBrown='#87512a';
function frogCel(pose,phase){
  const side=pose==='run'||pose==='leap',panic=pose==='alarm'||pose==='held';
  const s=sin(phase*PI/4),cs=cos(phase*PI/4);
  return make(72,80,()=>{
    const torso=make(72,80,()=>{
      // The long webbed feet kick forward and fold behind the hip.
      for(const dir of [-1,1]){
        const x=36+dir*(side?4:8),y=54;
        let knee=x+dir*3,ky=65,ankle=x+dir*5,ay=74;
        if(side){
          const swing=dir*(pose==='leap'?.95:s),lift=pose==='leap'?1:max(0,-cs*dir);
          knee=x+round(4+7*swing);ky=63-round(lift*4+max(swing,0)*3);
          ankle=x+round(swing*9-lift*6);ay=73-round(9*lift+3*abs(swing))
        }else if(panic){
          knee+=dir*round(3+4*dir*s);ankle+=dir*round(5+4*dir*s);
          ay-=round(7*(1+dir*s));ky-=round(3*(1+dir*s))
        }
        const d=side?1:dir;
        line(x-4,y,knee-3,ky-4,dir<0?'#e99722':'#e99918',7);
        line(knee-3,ky-4,ankle-2,ay-3,'#e9a328',5);
        line(knee-1,ky-4,ankle-1,ay-3,'#ffd047',3);
        line(x-1,y,knee-1,ky-3,'#ffcc31',4);
        line(ankle-1,ay-2,ankle+7*d-1,ay+1,footBrown,4);
        line(ankle,ay-1,ankle+7*d,ay+1,'#cd9240',2);
        r(ankle+(d<0?-9:1),ay+1,9,2,'#b97b30')
      }
      const cx=side?41:36;
      const body=(dx,dy,col)=>{
        oval(cx+dx,13+dy,10,11,col);
        poly(col,cx-10+dx,12+dy,cx+10+dx,12+dy,52+dx,30+dy,20+dx,30+dy);
        oval(36+dx,40+dy,18,20,col);
        oval(36+dx,34+dy,17,15,col)
      };
      body(0,0,'#c7731f');body(0,-2,'#f8ad19');
      oval(35,35,16,20,'#ffca21');oval(35,29,14,13,butter);
      poly(butter,cx-9,11,cx+9,11,48,29,23,29);
      oval(cx,12,9,10,butter);oval(cx-1,8,7,6,'#ffea57');
      oval(cx-2,6,4,2,'#fff4a2');r(cx-8,11,2,4,'#fff080');
      // Cream patch wraps around the belly in the running view.
      const bx=side?43:36;
      oval(bx,39,side?11:15,11,'#f6d195');
      oval(bx,37,side?11:15,10,'#ffebc8');oval(bx-1,35,side?10:13,8,'#fff2d9');
      r(bx-7,30,6,2,'#fffbe8');
      if(!side){r(26,45,20,3,'#ffebc8');r(29,48,14,2,'#ffd99a')}
      // Round green eyes with black pupils and a little horizontal smile.
      for(const dir of [-1,1]){
        const ex=cx+(side?(dir===-1?-2:8):dir*6),ey=11;
        const radius=panic?5:3;
        if(pose==='blink'){
          line(ex-2,ey+1,ex+2,ey+1,ink,2);continue
        }
        oval(ex,ey,radius,radius+1,'#be8c21');
        oval(ex,ey-1,radius,radius,'#438446');
        oval(ex,ey-2,radius-1,radius-1,'#91d96a');
        const px=ex+(side?1:panic?-1:0);
        oval(px,ey-1,panic?2:1,2,'#211c24');
        r(px-1,ey-2,1,1,white)
      }
      const mouth=cx+(side?4:0);
      if(panic){
        oval(mouth,19,4,4,ink);oval(mouth,21,2,1,'#ff6b62');
        r(cx-11,16,4,2,'#ff8935');r(cx+8,16,4,2,'#ff8935')
      }else{
        r(mouth-4,17,8,1,'#824616');r(mouth-5,16,2,1,footBrown);r(mouth+4,16,1,1,footBrown);
        r(mouth-2,18,5,1,'#ffeb69')
      }
      // Long, hanging arms darken to brown at the fingers.
      for(const dir of [1,-1]){
        let ax=36+dir*15,ay=27,elbow=ax+dir*5,ey=38,hand=ax+dir*4,hy=48;
        if(side){
          const swing=(pose==='run'?s:.99)*dir;
          ax=dir<0?29:48;ay=28;
          elbow=ax+round(-9*swing);ey=38-round(abs(swing)*5);
          hand=elbow+round(5-6*swing);hy=ey+round(9-12*abs(swing));
          if(dir>0&&swing>0)continue
        }else if(panic){
          elbow+=dir*3;ey=29+round(3*dir*s);
          hand=36+dir*(27+round(2*dir*s));hy=ey-12
        }else hy+=round(1.6*s);
        const down=panic?-1:1;
        line(ax-3,ay-2,elbow-3,ey-3,ochre,7);line(elbow-3,ey-3,hand-2,hy-2,ochre,6);
        line(ax-2,ay-2,elbow-2,ey-3,'#ffcb2a',5);line(elbow-2,ey-3,hand-2,hy-2,'#ffb826',4);
        line(ax-1,ay-2,elbow-1,ey-3,'#ffe457',2);
        box(hand-2,hy-2,5,5,1,'#ad691e');
        line(hand-1,hy,hand-1+dir,hy+down*3,footBrown,3);
        line(hand-1,hy,hand-1-dir*3,hy+down*2,'#8b5122',2)
      }
    });
    stamp(border(torso,ink,1),-1,-1)
  })
}
const frog=Object.fromEntries(['idle','blink','alarm','held','run','leap'].map(pose=>
  [pose,Array.from({length:8},(_,f)=>frogCel(pose,f))]));
const sweat=border(make(7,11,()=>{
  poly('#009ae6',3,0,7,7,0,7);oval(3,7,3,3,'#008fce');
  oval(3,6,2,3,'#56ebff');r(2,5,2,3,white)
}),ink);
const alarm=border(border(make(9,23,()=>{
  box(0,0,9,15,2,'#ab1f36');box(1,0,7,13,2,'#ff4627');
  box(1,16,7,7,2,'#bd2239');box(1,16,7,5,2,'#ff4323');
  r(2,2,2,6,'#ffdc60');r(2,17,2,2,'#ffdc60')
}),ink,1),white,1);
function panicMarks(x,y,s,t,caught=false){
  c.save();c.translate(x,y);c.scale(s,s);
  c.save();c.translate(caught?21:-39,(caught?-49:-40)+sin(t*24)*2);c.rotate(caught?.29:-.31);center(alarm,0,0,.92);c.restore();
  for(let i=0;i<2;i++){
    const a=mod(t*2.6+i*.5,1);
    c.save();c.translate(15+a*19,-22-17*a+10*a*a+i*6);c.rotate(1.05);
    center(sweat,0,0,(1-a*.7));c.restore()
  }
  c.restore()
}
