// Decode once, even when the whole game is opened offline. All animation
// frames are complete drawings with a shared ground anchor for their strip.
const sheets={};
for(const [name,[w,h,ox,oy,count,columns,runs]] of Object.entries(celData)){
  const bitmap=make(w*columns,h*ceil(count/columns),()=>{
    const data=c.createImageData(c.canvas.width,c.canvas.height);
    const bytes=atob(runs);
    let dest=0;
    for(let i=0;i<bytes.length;i+=2){
      const n=bytes.charCodeAt(i),color=celPalette[bytes.charCodeAt(i+1)];
      for(let stop=dest+4*n;dest<stop;dest+=4)data.data.set(color,dest)
    }
    c.putImageData(data,0,0)
  });
  sheets[name]={w,h,ox,oy,count,columns,bitmap}
}
function drawCel(name,frame,x,feet){
  const {w,h,ox,oy,count,columns,bitmap}=sheets[name];
  const n=mod(floor(frame),count);
  c.drawImage(bitmap,n%columns*w,floor(n/columns)*h,w,h,round(x)-ox,round(feet)-oy,w,h)
}
