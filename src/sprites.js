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
const sweat=border(make(7,11,()=>{
  poly('#009ae6',3,0,7,7,0,7);oval(3,7,3,3,'#008fce');
  oval(3,6,2,3,'#56ebff');r(2,5,2,3,white)
}),ink);
const alarm=border(border(make(9,23,()=>{
  box(0,0,9,15,2,'#ab1f36');box(1,0,7,13,2,'#ff4627');
  box(1,16,7,7,2,'#bd2239');box(1,16,7,5,2,'#ff4323');
  r(2,2,2,6,'#ffdc60');r(2,17,2,2,'#ffdc60')
}),ink,1),white,1);

function panicMarks(x,y,t,big=false){
  const dx=big?-28:1;
  center(alarm,x+dx,y-(big?98:55)+sin(t*23)*2,big?1:.65);
  for(let i=0;i<2;i++){
    const a=mod(t*2.6+i*.5,1),d=big?1:.64;
    center(sweat,x+(17+a*15)*d,y+(-79-19*a+9*a*a+i*7)*d,d)
  }
}
