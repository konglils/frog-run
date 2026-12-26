const {sheet,at,P,E,L,R,ink,dark,brown,amber,honey,yellow,lemon,glint,ivory,cream,biscuit,clay,sky,marine,teal,navy,cloud,milk,ice,mist,storm,cherry,scarlet,salmon,rose}=require('./paint.cjs');
const {front,surprise}=require('./frog.cjs');
const blue='#2479d7',frost='#72d4ff',denim='#485c87',violet='#7782aa';
// Weight shifts from one boot to the other. Hood height and lean are keyed
// separately from the folds in the coveralls and the two lines of blue tape.
const chase=[
 [6,-69,-18, 11,0,-13,-5, 18,-40,-21,-33],
 [6,-67,-16,  6,0,-15,-9, 20,-38,-23,-29],
 [7,-66,-16,  0,0,-11,-11,23,-36,-21,-24],
 [7,-67,-16, -6,0, -5,-10,23,-35,-14,-20],
 [7,-69,-18,-13,0,  6,-7,22,-39, -5,-18],
 [6,-71,-20,-17,-4,12,-5,21,-40,  6,-22],
 [6,-70,-18,-16,-7,13,0,16,-32, 16,-28],
 [7,-68,-16,-11,-11,8,0,13,-29,20,-32],
 [7,-66,-15, -6,-10,2,0,15,-33,22,-35],
 [7,-67,-16,  4,-8,-6,0,18,-37,14,-28],
 [7,-69,-18, 12,-6,-12,0,20,-40,4,-22],
 [6,-71,-20, 15,-4,-16,-2,19,-42,-10,-23]
];
function suit(row,style){
 const [x,y,b,n,ny,f,fy]=row;
 const nx=n+5,fx=f+6;
 P(ice,`M0 ${b-11}Q17 ${b-12} ${f+6} ${fy-9}l1 3Q${f+15} ${fy-4} ${f+10} ${fy}h-16l-1 -8Q${f-7} ${fy-18} -3 ${b-10}Z`,navy,1.3);
 L(marine,2.3,`M${f-5} ${fy-9}l11 1`);
 L(ice,3,`M${f+1} ${fy-5}l7 2`);
 L(denim,1.5,`M${f-5} ${fy}l14 0`);
 const seam=x+2;
 // Main contour follows hood, back, weighted boot and the rounded chest.
 P(mist,`M${x-15} ${y+23}C${x-23} ${y+8} ${x-12} ${y} ${x} ${y}
 C${x+16} ${y} ${x+20} ${y+12} ${x+16} ${y+24}
 L${x+12} ${y+30}Q22 ${b-18} 18 ${b-6}L19 ${b-4}Q13 ${b+3} 4 ${b+2}
 Q${n+6} ${ny-10} ${n+6} ${ny-6} Q${n+13} ${ny-5} ${n+11} ${ny}L${n-5} ${ny}
 L${n-6} ${ny-7}L${n-5} ${ny-9} Q${n-6} ${b} -10 ${b-3} Q-17 ${b-5} -18 ${b-10}
 Q-21 ${y+34} ${x-15} ${y+23}Z`,ink,1.2);
 P(ice,`M${x-15} ${y+20}Q${x-14} ${y+3} ${x} ${y+2}Q${x+21} ${y+5} ${x+12} ${y+30}Q21 ${b-18} 17 ${b-6}Q9 ${b} -6 ${b}L${n+4} ${ny-7} L${n-4} ${ny-9}Q-19 ${b-5} -16 ${b-18}Z`);
 P(cloud,`M${x-16} ${y+16}Q${x-15} ${y} ${x+3} ${y+1}Q${x+16} ${y+2} ${x+16} ${y+18}L${x+10} ${y+28}
 Q-8 ${y+35} ${x-16} ${y+16}`);
 P(milk,`M-10 ${y+27} Q2 ${y+31} ${x+10} ${y+27} Q22 ${b-10} 7 ${b-6} L-3 ${b-5}L1 ${b-9}L-12 ${b-8}L-9 ${b-14}L-14 ${b-12}Z`);
 P(cloud,`M-10 ${b-18}L${x+8} ${y+30}Q19 ${b-18} 12 ${b-12}L0 ${b-10}L2 ${b-13}L-9 ${b-12}Z`);
 L(blue,2.8,`M${seam} ${y+1}L${seam} ${y+13}M${seam} ${y+26}L${seam-1} ${b-4}L${seam-4} ${b+1} M-14 ${b-14}Q2 ${b-6} 17 ${b-13}`);
 L(frost,.95,`M${seam-1} ${y+3}v6 M${seam-2} ${y+32}v9`);
 P(cloud,`M${n-4} ${ny-9}l9 1 2 3 3 1 0 2 -14 0Z`);
 L(blue,2.7,`M${n-5} ${ny-8}l10 1`);L(denim,2,`M${n-5} ${ny}h15`);
 L(storm,1.1,`M${n-3} ${ny-11}l6 -1M${n} ${ny-4}l4 1`);
 // Rounded visor, two glints and pleats on the mask.
 at(x+3,y+17,()=>{
   P(storm,'M-15 -3Q-14 -10 -3 -10Q11 -11 13 -6Q17 3 8 10L0 14Q-14 10 -15 -3Z');
   P(dark,'M-13 -4Q-13 -9 -2 -9Q13 -10 13 -3L12 4Q4 11 -6 8Q-13 6 -13 -4');
   P('#ed9765','M-11 -3Q-12 -7 3 -7Q12 -7 11 -1L10 4L-6 6Q-11 6 -11 -3');
   P('#ffd897','M-10 -3Q-6 -7 10 -4L11 2Q-8 7 -10 2Z');
   for(const ex of [-4,7]){
     if(style==='blink')L(ink,1.4,`M${ex-2} -1l3 1`);
     else{E(dark,ex,-1,1.7,2.35);R(cloud,ex-1,-3,1.3,1.2)}
   }
   P(marine,'M-11 1L2 -1L12 1L10 7L2 12L-8 8Z',navy);
   P('#349bdf','M-10 2L2 0L11 2L8 7L2 10L-7 7Z');
   L(frost,1.3,'M-9 3L2 1L10 3M-5 5H7M-2 7H6');
   L(ice,1.2,'M-12 -3L-9 -6M-9 -4L-7 -6');
   L(blue,2.3,'M-19 1L-10 5M11 4L14 2')
 })
}
function glove(x,y,r=5){
 E(navy,x,y,r+1);E(mist,x,y,r);E(ice,x-.5,y-1,r-.7);E(cloud,x-1,y-1.5,r-1.5);
 E(mist,x+3,y+1,2,2.6);E(milk,x+3,y,1.5,2)
}
function reach(x,y,ex,ey,hx,hy){
 // Full fabric fold from shoulder to cuff, with the stripe following the seam.
 const d=`M${x} ${y}Q${ex} ${ey} ${hx} ${hy}`;
 L(navy,14,d);L(mist,12,d);
 L(ice,10,`M${x} ${y-1}Q${ex-1} ${ey-1} ${hx} ${hy-1}`);
 L(cloud,7,`M${x} ${y-2}Q${ex-1} ${ey-3} ${hx} ${hy-2}`);
 // Continue the shoulder highlight into the hood without a hinge line.
 E(milk,x+1,y-3,4.8,4.5);
 L(cloud,2,`M${x-3} ${y-3}l3 -2`);
 const a=hx-ex,b=hy-ey,len=Math.hypot(a,b)||1;
 const X=hx-6*a/len,Y=hy-6*b/len;
 L(blue,3,`M${X-5*b/len} ${Y+5*a/len}L${X+5*b/len} ${Y-5*a/len}`);
 glove(hx,hy)
}
function chasePose(row){
 const [x,y,b,n,ny,f,fy,hx,hy,lx,ly]=row;
 reach(11,y+34,17,b-5,hx,hy);
 suit(row);
 reach(-9,y+34,lx*.64-8,b,lx,ly)
}
sheet('chase',72,78,36,75,chase.map(row=>()=>chasePose(row)),6);
function shout([lean,y,h,tilt,k]){
 const row=[lean,y,-17,-9,0,9,0];
 reach(11,-34,23,-21,27,h+6);
 suit(row,k);
 at(17,h,()=>{
   P(navy,'M6 1L13 1L15 15L8 15Z',ink);
   L(blue,2,'M10 6L11 12');
   P(cherry,`M-3 -4L9 -6L${26+tilt} ${-14+tilt}L27 ${13+tilt}L8 5L-3 4Z`,ink);
   P(scarlet,'M-3 -3L9 -4L8 2L-3 2Z');R(salmon,-1,-3,7,1);
   P(ice,`M9 -5L25 ${-13+tilt}L24 ${12+tilt}L9 4Z`);
   P(cloud,`M9 -4L25 ${-12+tilt}L24 ${4+tilt}L9 2Z`);
   L(ivory,2,`M10 -2L21 ${-7+tilt}`);
   E(ink,27,tilt,9,16);E(cherry,27,tilt,8,15);
   E(scarlet,27,tilt-1,8,13);E(ink,28,tilt,5,11);
   E('#9b2237',29,tilt,4,9);E(scarlet,26,tilt,2.7,5);E(honey,27,tilt-1,1.5,3);
   L(salmon,1.6,`M21 ${tilt-9}q2 -5 7 -4`)
 });
 reach(-12,y+35,-8,-8,4,-18);glove(28,h+10,4.5)
}
const calls=[[0,-65,-30,4],[1,-65,-32,3],[2,-66,-34,2],[2,-68,-36,0],[3,-70,-37,-1],[4,-70,-38,-2],[5,-69,-36,-1],[4,-67,-34,1,'blink'],[3,-66,-34,1],[2,-66,-35,0]];
sheet('call',128,118,40,114,calls.map(row=>()=>at(0,0,()=>shout(row),1.52)),5);
// The interaction is one shared sheet. Frame zero is the instant the glove
// closes on the frog. The front arm then slides around its waist as it rises.
const grab=[
 // hood lean, height, hip, boots, centre of frog, lift, kicking pose
 [8,-65,-16, 2,0,-13,-4,32,0,1],
 [9,-63,-15, 3,0,-12,-2,32,0,2],
 [10,-62,-14,4,0,-11,0,31,0,3],
 [10,-61,-14,4,0,-10,0,30,1,4],
 [9,-62,-15,4,0,-10,0,29,2,5],
 [8,-64,-16,5,0,-10,0,29,5,6],
 [6,-66,-17,5,0,-10,0,30,9,7],
 [5,-68,-18,6,0,-11,0,31,13,8],
 [3,-70,-19,7,0,-11,0,32,17,9],
 [2,-71,-19,7,0,-11,0,32,20,10],
 [1,-71,-19,7,0,-11,0,32,21,11],
 [1,-70,-18,7,0,-11,0,33,20,4],
 [2,-69,-17,7,0,-11,0,33,18,5],
 [3,-68,-17,7,0,-11,0,32,16,6],
 [3,-67,-17,7,0,-11,0,32,15,7],
 [3,-68,-17,7,0,-11,0,31,16,8],
 [2,-69,-18,7,0,-11,0,31,17,9],
 [2,-69,-18,7,0,-11,0,32,17,10],
 [2,-69,-18,7,0,-11,0,32,18,11],
 [2,-68,-17,7,0,-11,0,32,17,4],
 [3,-68,-17,7,0,-11,0,32,16,5],
 [2,-68,-17,7,0,-11,0,33,16,6],
 [3,-68,-17,7,0,-11,0,32,16,7],
 [3,-68,-17,7,0,-11,0,32,16,8]
];
sheet('grip',92,82,28,79,grab.map((row,i)=>()=>{
 const [x,y,b,n,ny,f,fy,a,l,k]=row;
 reach(13,y+35,30,-11-l,a+10,-19-l);
 suit(row,i===3?'blink':'open');
 at(a,-l,()=>front(surprise[k],true,true),.55);
 reach(-11,y+35,-4+Math.min(i*2,13),-7-l*.75,a-10+Math.min(i,4),-17-l);
}),6);
