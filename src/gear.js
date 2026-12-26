// Pickup art, also used in the checklist and by the runner.
const cardIcon=border(make(28,19,()=>{
  box(0,0,28,19,2,'#398bd7');box(0,0,28,17,2,'#84caff');
  r(2,1,24,1,'#c9f4ff');box(2,4,10,11,1,'#ecfcff');
  box(4,5,6,6,1,'#ffbe81');box(4,5,6,3,1,'#392638');r(3,6,2,3,ink);
  r(5,10,4,1,'#ec9762');box(3,12,8,3,1,'#3761a2');r(6,12,2,2,white);
  r(14,5,9,2,'#165690');r(14,9,12,1,white);r(14,11,9,1,white);
  r(14,14,5,1,'#2071ba');r(21,14,4,1,'#2071ba')
}),ink,1,1);
const canopy=border(make(31,16,()=>{
  const red='#ee374e',rose='#ff8091';
  r(15,0,2,4,'#d98a16');r(15,0,1,3,gold);
  oval(15,14,15,11,'#af203d');oval(15,13,14,10,red);
  poly(white,5,14,6,10,9,6,14,3,17,3,22,6,25,10,26,14);
  poly(rose,9,13,11,7,14,4,17,4,21,8,22,14);
  poly(red,11,13,14,5,17,5,20,13);
  r(7,7,2,2,white);r(9,6,2,1,white);
  for(let i=0;i<3;i++){
    let x=1+i*10;
    c.clearRect(x+1,14,7,2);c.clearRect(x+2,13,5,2);c.clearRect(x,15,9,1);
    r(x+2,12,5,1,'#b62141')
  }
}),ink,1);
const umbrellaIcon=make(33,29,()=>{
  r(15,11,4,15,ink);box(9,22,10,7,3,ink);c.clearRect(12,22,3,3);
  r(16,13,2,13,'#ffb826');r(11,25,6,2,'#ffb826');r(10,23,2,3,gold);
  stamp(canopy,0,0)
});
const mobileIcon=border(make(16,26,()=>{
  box(0,0,16,26,3,'#666782');box(0,0,16,24,3,'#35314b');
  r(2,4,12,16,'#288de7');r(2,4,12,11,'#51d2fc');
  poly('#acf5ff',2,4,10,4,2,12);line(3,14,12,5,'#8be9ff',1);
  r(6,2,4,1,'#dbf6ff');r(7,21,3,2,white);
  box(5,10,7,6,1,'#14bb93');line(6,12,8,14,white,1);line(8,14,11,11,white,1)
}),ink,1,1);
const codeIcon=border(make(22,22,()=>{
  box(0,0,22,22,3,'#168c68');box(0,0,22,20,3,'#31de8b');
  r(3,3,16,14,'#08ad74');
  line(5,9,9,13,white,3);line(9,13,15,6,white,3)
}),ink,1,1);
const kinds=['id','umbrella','phone'];
const gear={
  id:{name:'身份证',effect:'抵挡一次撞击',im:cardIcon,color:'#5dccff'},
  umbrella:{name:'雨伞',effect:'长按滑翔',im:umbrellaIcon,color:'#ff858e'},
  phone:{name:'手机',effect:'自动吸铃铛',im:mobileIcon,color:'#ba9bff'},
  code:{name:'健康码',effect:'集齐三件',im:codeIcon,color:'#4ff4a2'}
};
for(const v of Object.values(gear)){
  v.shiny=border(v.im,white,1);
  v.badge=label(v.name,white,1,1,1,false,'#32263f')
}
function pickupSprite(o,lift){
  const a=gear[o.kind],x=o.x,y=Y-o.h*lift+sin(seconds*4+o.x*.014)*2;
  const u=sin(seconds*6)*.05+1;
  // A gold glint and a white outline distinguish tools from bells.
  center(spark,x-17,y-7,.7+sin(seconds*7)*.2);
  center(twinkle,x+16,y+6,.7+cos(seconds*7)*.2);
  c.save();c.translate(round(x),round(y));c.rotate((o.kind==='phone'?.18:-.12)+sin(seconds*3)*.09);
  center(a.shiny,0,0,u);c.restore();
  center(a.badge,x,y-25,.86)
}
