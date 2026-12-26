const yellow='#ffe234',mid='#ffbd13',dark='#f6930e',shine='#fff58a',orange='#ff8a11';
function comb(){
  return border(make(17,9,()=>{
    oval(4,5,4,3,'#cd2031');oval(9,4,3,4,'#cf2232');oval(14,5,2,3,'#d03131');
    oval(4,4,3,2,'#ff3935');oval(8,3,3,3,'#ff3935');oval(14,4,2,2,'#ff3935');
    r(6,1,3,1,'#ff9f7e');r(2,3,2,1,'#ff9f7e')
  }),ink,2)
}
const crest=comb();
function chick(phase,blink,hurt=false){
  return make(66,56,()=>{
    const frame=phase%4,up=phase<4,step=frame%2===0;
    // Tiny orange feet, one kicking forward
    const foot=border(make(9,7,()=>{
      r(0,0,4,6,'#ee510e');box(0,2,9,5,1,'#ef5414');r(1,1,3,3,orange);r(1,3,7,2,orange)
    }),ink,2);
    c.save();
    if(up||frame===0){
      c.translate(32,46);c.scale(-1,1);stamp(foot,0,-3)
    }else stamp(foot,24,45);
    c.restore();
    if(up||frame===2)stamp(foot,39,43);
    else stamp(foot,37,45);
    // Scarf tails, fluttering behind the chick
    stamp(border(make(24,14,()=>{
      poly('#da2532',24,4,14,3,6,0,0,1,4,5,1,9,9,9,16,12,24,10);
      poly('#ff4542',24,4,14,3,6,0,0,1,4,5,11,5,18,8,23,7);
      r(5,1,4,1,'#ff9781')
    }),ink,2),0,step?29:30);
    stamp(border(make(37,20,()=>{
      oval(18,8,17,11,mid);oval(20,6,16,10,yellow);
      oval(23,9,11,7,shine);r(17,15,12,2,'#fff085')
    }),ink,2),17,27);
    stamp(border(make(12,11,()=>{
      oval(5,5,6,5,mid);oval(6,4,6,3,yellow);r(8,2,3,1,shine)
    }),ink,2),48,up&&step?24:29);
    stamp(border(make(37,10,()=>{
      oval(18,4,18,5,'#b51e2e');oval(18,3,18,4,'#ff3c2e');
      r(22,5,9,1,'#ff7757');r(16,6,5,1,'#ff7757')
    }),ink,1),17,29);
    // Round face with egg-yellow shading
    const head=make(43,31,()=>{
      oval(21,16,21,15,mid);oval(21,14,19,14,yellow);
      box(2,12,40,17,6,mid);box(4,10,38,18,7,yellow);
      r(8,27,30,2,yellow);r(14,29,20,1,yellow);
      r(5,22,4,3,yellow);r(38,12,2,6,'#ffe844');
      poly('#fff46b',5,18,6,11,11,5,17,2,29,2,33,4,18,5,11,9);
      r(10,7,5,2,'#fffbc5');r(14,5,4,2,'#fffbc5');r(8,10,2,2,'#fffbc5');
      for(let x of [16,34]){
        if(hurt){
          line(x-1,13,x+3,17,ink,2);line(x+3,13,x-1,17,ink,2)
        }else if(blink){
          r(x-1,16,6,2,ink);r(x,15,4,1,ink);
        }else{
          box(x-1,12,6,9,2,ink);r(x,13,2,2,'#fff');r(x+2,18,2,1,'#9e4d30')
        }
      }
      box(9,20,7,4,1,'#ff8961');box(36,20,6,4,1,'#ff8961');
      r(10,21,3,1,'#ffb07f');r(37,21,2,1,'#ffb07f');
      box(22,18,12,6,2,ink);box(23,20,10,7,2,ink);r(25,23,6,2,'#ff553a');
      r(26,25,4,1,'#ff8a39');box(24,19,8,3,1,'#ff8b17');r(25,19,5,1,'#ffce43');
    });
    stamp(border(head,ink,2),13,5);
    stamp(crest,24,0);
    r(29,10,12,2,yellow);r(29,9,8,1,yellow);
    r(25,37,25,3,'#bc1e32');r(27,37,22,2,'#ff3330');r(40,37,7,1,'#ff9264');r(27,40,21,1,ink);
    // Wing with three rounded feathers
    const wing=border(make(17,14,()=>{
      oval(10,7,7,6,mid);oval(4,3,4,3,mid);oval(5,7,4,3,mid);oval(8,10,4,3,mid);
      oval(9,6,7,5,yellow);oval(4,2,4,2,yellow);oval(4,6,3,2,yellow);
      r(2,1,4,1,shine);r(6,2,3,1,shine)
    }),ink,2);
    if(up&&step)stamp(wing,7,22);
    else if(!step)stamp(wing,8,26);
    else {c.save();c.translate(11,46);c.scale(1,-1);stamp(wing,0,0);c.restore()}
  })
}
const birds=Array.from({length:8},(_,i)=>chick(i,false));
const closed=chick(0,true),dizzy=chick(0,false,true);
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
const heart=border(sprite(`
.rrr..rrr.
rwwrrrrrrr
rwrrrrrrrr
rrrrrrrrrd
.rrrrrrrd.
..rrrrrd..
...rrrd...
....dd....`,{w:'#ffdabf',r:'#ff4346',d:'#ca233c'}),ink,1,1);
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
