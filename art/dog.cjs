const {sheet,at,P,E,L,R,ink,dark,brown,rust,amber,cream,biscuit,clay,cloud,ivory,glint,cherry,scarlet,salmon,rose}=require('./paint.cjs');
// Left-facing gallop. Frames start in extended suspension, land forepaws
// first, gather all four paws under the rib cage, then push off the hind toes.
// Withers, croup, spine bow, nose pitch, ear tip, flag, tongue, fore / rear contours.
const gallop=[
//    back hips arch head ear tail       tongue   far fore   near fore     far hind     near hind
 [-39,-38,-4,-2,-5,[42,-49], 4,[-9,-16,-20,-9],[-17,-20,-33,-12],[29,-17,35,-10],[26,-19,40,-14]],
 [-38,-37,-4,-2,-6,[43,-47], 5,[-9,-15,-25,-6],[-20,-18,-34,-9],[29,-18,35,-10],[27,-18,39,-12]],
 [-36,-36,-3, 0,-7,[44,-45], 7,[-13,-13,-24,-2],[-21,-15,-31,-6],[26,-17,31,-9],[26,-16,37,-10]],
 [-34,-36,-1, 2,-5,[44,-43], 8,[-11,-10,-18,0],[-19,-12,-26,-2],[23,-16,24,-9],[24,-16,33,-9]],
 [-32,-37, 0, 3,-3,[42,-42], 8,[-6,-10,-10,0],[-13,-10,-19,0],[19,-17,16,-10],[21,-15,26,-9]],
 [-32,-38, 0, 3,-1,[40,-43], 7,[-4,-11,-1,-2],[-7,-10,-12,0],[14,-17,9,-9],[17,-14,19,-10]],
 [-33,-39,-2, 2, 1,[37,-46], 6,[-4,-12,1,-6],[-6,-10,-5,0],[10,-14,4,-6],[12,-15,11,-10]],
 [-35,-39,-4, 0, 2,[35,-49], 5,[-5,-13,-1,-10],[-5,-10,3,-3],[9,-11,0,-2],[9,-14,4,-8]],
 [-36,-38,-5,-1, 1,[33,-51], 4,[-5,-14,-6,-12],[-6,-12,4,-8],[10,-10,1,0],[8,-11,1,-4]],
 [-37,-36,-5,-2, 0,[32,-52], 4,[-6,-15,-11,-12],[-7,-12,1,-10],[14,-10,9,0],[9,-10,2,0]],
 [-37,-34,-4,-3,-1,[31,-53], 3,[-7,-15,-15,-12],[-9,-12,-4,-11],[18,-9,16,0],[12,-9,9,0]],
 [-38,-33,-2,-4,-2,[32,-52], 3,[-9,-15,-18,-13],[-11,-13,-11,-10],[23,-10,23,0],[17,-9,16,0]],
 [-39,-33, 0,-4,-3,[34,-52], 4,[-11,-16,-21,-12],[-13,-14,-18,-9],[26,-11,30,-2],[21,-11,24,0]],
 [-39,-34, 0,-4,-3,[36,-52], 4,[-11,-16,-23,-10],[-15,-16,-24,-9],[28,-12,33,-4],[24,-12,31,-2]],
 [-40,-36,-2,-3,-4,[39,-51], 4,[-10,-16,-22,-9],[-16,-19,-29,-10],[29,-15,34,-6],[25,-15,37,-6]],
 [-40,-38,-3,-3,-4,[41,-50], 4,[-9,-16,-21,-9],[-17,-20,-32,-11],[29,-16,35,-8],[26,-18,39,-11]]
];
function drawDog(row,giant){
 const [w,h,arch,n,ear,[tx,ty],tongue,ff,nf,fh,nh]=row;
 const coat=giant?'#ae5e44':'#e78230',shade=giant?'#773d39':'#b44a24',
       sun=giant?'#dd8855':'#ffb345',warm=giant?'#ffb96b':'#ffd47b';
 // Underpainting: feet on the far side are in cool shadow.
 const [a,b,d,e]=ff,[i,j,k,l]=fh;
 P('#77393a',`M-16 ${w+15} Q-12 ${b-3} ${a-3} ${b-2} L${d-2} ${e-5} q-6 1 -3 5 h8 L${a+4} ${b} L-3 ${w+14}Z`,ink);
 P('#77393a',`M14 ${h+11} L${i-4} ${j-3} L${k-2} ${l-5} q-6 1 -4 5 h9 L${i+5} ${j} Q28 ${h+18} 23 ${h+6}Z`,ink);
 for(const [x,y] of [[d,e],[k,l]])P('#dea175',`M${x-6} ${y-1}q0 -5 6 -4l3 4z`);
 // Tail curls back above the loin. White end and a jagged band of guard hairs.
 P(shade,`M20 ${h+5}Q${tx} ${h-1} ${tx-8} ${ty+4} Q${tx-12} ${ty-3} ${tx-17} ${ty+3} Q${tx-20} ${ty+7} ${tx-14} ${ty+7} Q${tx-17} ${ty+11} ${tx-22} ${ty+6} C${tx-29} ${ty-4} ${tx-13} ${ty-11} ${tx-6} ${ty-6} C${tx+5} ${ty} ${tx+2} ${h+10} 21 ${h+13}Z`,brown);
 P(coat,`M25 ${h+5} Q${tx+3} ${h-2} ${tx-7} ${ty+1} L${tx-12} ${ty-4} Q${tx+6} ${ty-4} ${tx-4} ${h+4}Z`);
 P(ivory,`M${tx-8} ${ty-6}q-14 -5 -15 7q0 7 8 7q-8 -3 -2 -7l4 1 -1 -3 5 3 -1 -5 4 1Z`);
 L(sun,1.6,`M${tx-6} ${ty-3}q6 4 4 10`);
 // A single continuous line describes the back, both weight-bearing legs,
 // paws, belly, brisket and ruff. Its shape changes throughout the stride.
 const [x,y,p,q]=nf,[u,v,g,z]=nh;
 P(coat,`M-24 ${w+5} Q-15 ${w-3} -8 ${w} Q5 ${w+arch} 16 ${h}
 C27 ${h-1} 30 ${h+6} 28 ${h+14}
 L${u+4} ${v-3} L${g+3} ${z-4} Q${g+5} ${z} ${g+1} ${z} h-7 q-2 -4 3 -5
 L${u-5} ${v} Q12 ${h+24} 9 ${h+19}
 Q0 ${w+22} -5 ${w+20}
 L${x+3} ${y+2} L${p+4} ${q-2} Q${p+4} ${q} ${p+1} ${q}h-8 q-2 -4 3 -6
 L${x-4} ${y-3} Q-22 ${w+20} -24 ${w+11}Z`,ink,1);
 P(shade,`M-18 ${w+12} Q-10 ${w+19} 13 ${h+16} Q15 ${h+23} ${u-1} ${v-2} L${g} ${z-4} L${g-3} ${z-4} L${u-5} ${v} L9 ${h+19} Q2 ${w+22} -5 ${w+19} L${x+2} ${y+1} L${p+1} ${q-2} L${x-1} ${y-2} L-16 ${w+17}Z`);
 P(sun,`M-18 ${w+1} Q-11 ${w-1} -6 ${w+1} Q6 ${w+arch+1} 17 ${h+1} Q28 ${h+1} 27 ${h+12} L23 ${h+8} L24 ${h+12} Q18 ${h+6} 9 ${h+8} L12 ${h+5} Q-2 ${w+9} -8 ${w+7}Z`);
 L(warm,1.5,`M-8 ${w+2}Q4 ${w+arch+2} 11 ${h+2}M17 ${h+2}l4 1`);
 P(cream,`M-15 ${w+10} Q-1 ${w+18} 9 ${h+16} L8 ${h+19} Q-1 ${w+22} -8 ${w+17}L-14 ${w+18}Z`);
 P(ivory,`M-21 ${w+9}L-11 ${w+10}L-14 ${w+13}L-8 ${w+12}L-13 ${w+17}L-9 ${w+16}L-15 ${w+21}Q-22 ${w+17} -21 ${w+9}`);
 for(const [X,Y] of [[p-1,q],[g,z]]){
   P(cream,`M${X-6} ${Y}q-1 -5 5 -5l3 1 1 4Z`);
   P(ivory,`M${X-6} ${Y-1}q0 -4 4 -4h3l-1 3Z`);
   R(clay,X-4,Y-2,1,2)
 }
 // Red collar peeks through the neck fluff.
 P(cherry,`M-17 ${w-2}L-11 ${w-3}Q-4 ${w+6} -10 ${w+17} L-18 ${w+22}L-20 ${w+18}Q-8 ${w+10} -17 ${w-2}`,ink);
 L(scarlet,2.5,`M-13 ${w-1}Q-8 ${w+9} -17 ${w+17}`);
 E(ink,-18,w+20,3.5);E('#ffa833',-18,w+20,2.5);R(glint,-19,w+18,2,2);
 // Strong cheek silhouette, white muzzle, ear flick, moving jaw and tongue.
 at(-27+n*.4,w+n+5,()=>{
   P(shade,`M-9 -5Q-12 -17 -8 -21L4 -10Z`,ink);
   P(rose,'M-8 -9L-8 -17L-3 -10Z');
   P(coat,`M-12 0Q-11 -13 -1 -13L6 -12 Q${12-ear} -20 ${15-ear} -21 Q${19-ear} -15 16 -6 Q18 -2 19 3 L16 2 L18 6 L15 5 Q10 14 -1 15 L-13 10Z`,ink);
   P(sun,'M-11 -1Q-10 -14 3 -12L9 -9L5 -8L9 -6Q0 -8 -4 -2L-5 -4Z');
   P(warm,'M-10 -5Q-6 -13 1 -11L-3 -9L-1 -9L-6 -6Z');
   P(brown,`M7 -9L${14-ear} -18Q${17-ear} -11 14 -6Z`);
   P(salmon,`M10 -9L${14-ear} -15L13 -8Z`);
   P(cream,'M-17 2Q-15 -1 -11 0Q-7 1 -5 3Q0 -1 5 1Q12 4 15 -1L14 4L17 4Q13 11 6 13L7 10Q2 16 -10 14Q-17 13 -17 2');
   P(ivory,'M-17 2Q-12 -1 -5 4Q0 0 6 2L13 3Q6 10 -4 8L-12 10Z');
   P(ink,`M-15 6Q-3 9 6 4Q1 ${10+tongue*.27} -9 ${11+tongue*.34}Q-15 12 -15 6`);
   P(cherry,`M-12 9L-4 9Q-4 ${10+tongue} -10 ${11+tongue}Q-14 ${10+tongue} -12 9`,ink,.8);
   P(rose,`M-12 10L-6 9Q-6 ${11+tongue} -11 ${10+tongue}Q-14 ${8+tongue} -12 10`);
   R(salmon,-11,10,2,2);
   P(dark,'M-18 2Q-16 0 -11 2L-10 4L-15 7Q-19 6 -18 2');R('#ad7b79',-16,2,3,1);
   E(dark,-5,-2,2.3,3.2);R(cloud,-6,-4,1.5,1.5);
   L(ink,1.5,'M-8 -6Q-6 -4 -1 -6');
   P(ivory,'M-6 -8L-1 -9L-2 -7L-5 -7Z');
   R('#fa8462',1,2,4,1);R('#fa8462',2,3,2,1)
 })
}
for(const [key,w,h,s] of [['hound',98,68,.92],['dire',130,90,1.30]]){
 sheet(key,w,h,w/2,h-2,gallop.map(row=>()=>at(0,0,()=>drawDog(row,s>1),s)),4)
}
