// Four hand-lettered, forty-pixel glyphs. The raised edges and the gold
// bands use the same palette and lighting as the original arcade marquee.
function frogLogo(){
  const mask=make(185,41,()=>{
    const block=(x,y,w,h)=>r(x,y,w,h,white);
    const stroke=(...xy)=>poly(white,...xy);
    const cut=(x,y,w,h)=>c.clearRect(x,y,w,h);
    // 奶
    block(0,10,20,6);
    stroke(7,0,13,0,8,21,20,30,16,35,2,23);
    stroke(15,11,21,11,17,23,12,33,4,41,0,36,7,29,11,21);
    block(22,2,19,6);
    stroke(35,7,41,7,38,18,32,18);
    block(32,15,11,6);
    stroke(37,20,43,20,42,35,39,40,29,40,28,34,36,34);
    stroke(24,7,30,7,30,19,28,30,22,41,17,38,22,27,24,17);
    c.translate(47,0);
    // 蛙
    block(0,7,18,20);cut(5,12,8,10);block(7,0,5,35);
    stroke(0,34,15,31,16,37,0,40);stroke(12,29,16,28,20,39,15,40);
    block(21,5,20,5);block(28,0,6,18);block(20,14,22,5);
    block(28,21,6,17);block(21,24,20,5);block(20,34,23,6);
    c.translate(47,0);
    // 快
    stroke(1,9,6,9,5,24,0,22);
    block(7,0,6,41);stroke(14,9,17,7,21,16,17,19);
    block(20,6,20,6);block(34,11,6,10);block(17,19,26,6);
    stroke(24,0,30,0,30,20,28,29,24,35,18,41,14,36,20,30,23,24,24,19);
    stroke(31,24,37,23,39,29,44,35,40,41,34,35);
    c.translate(48,0);
    // 跑
    block(0,2,17,17);cut(5,7,7,7);
    block(7,16,5,19);block(12,22,5,5);block(0,22,5,14);
    stroke(0,34,17,31,17,37,0,40);
    stroke(23,0,29,1,26,10,21,17,17,13,21,7);
    block(25,5,17,5);block(36,9,6,17);block(34,25,7,5);
    block(20,13,13,5);block(28,17,5,9);block(22,22,11,5);
    block(19,17,5,20);block(21,34,20,6);block(37,31,6,7)
  });
  const data=mask.getContext('2d').getImageData(0,0,mask.width,mask.height).data;
  const filled=(x,y)=>data[(y*mask.width+x)*4+3]>0;
  const face=make(mask.width,mask.height,()=>{
    for(let x=0;x<mask.width;x++)for(let y=0;y<mask.height;y++){
      if(!filled(x,y))continue;
      let color=y<11?'#fff076':y<22?'#ffdd36':y<31?'#ffcd1b':'#ffb416';
      if(!filled(x,y+1))color='#ff8d0a';
      if(!filled(x,y-2))color='#fff794';
      if(!filled(x,y-1))color='#fffde0';
      r(x,y,1,1,color)
    }
  });
  const base=make(mask.width,44,()=>{stamp(tint(mask,'#e66513'),0,2);stamp(face,0,0)});
  return border(border(base,ink,3,2),'#fffefa',1,1)
}
const title=frogLogo();
