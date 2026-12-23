import {Axis,Matrix,Part,Pen,Pt,Rnd,apply,at,heading,lerp,offset,part,place,random,range,times,toward} from './ink'

// ---- Plate specimens. Origin at the soil line, up is negative y. ----
type LeafOptions={bend?:number;tooth?:number;teeth?:number;veins?:number;shape?:number;hatch?:number;fold?:number}
function leaf(m:Matrix,base:Pt,deg:number,long:number,wide:number,o:LeafOptions,from:number,dur=.5):Part{
 const {bend=0,tooth=0,teeth=7,veins=6,shape=.8,hatch=9,fold=1}=o
 const axis:Axis=[base,toward(base,deg,long*.5),toward(toward(base,deg,long*.5),deg+bend,long*.5)]
 const width=(t:number)=>wide*Math.sin(Math.PI*Math.pow(t,shape))**.9
 const n=tooth?teeth*2:9,edge=(side:number)=>range(n+1).map(i=>{
  const t=i/n;return offset(axis,t,side*(width(t)*(tooth&&i%2?1-tooth:1)+(i===0||i===n?.15:0)))
 })
 const outline=new Pen(m),fine=new Pen(m)
 const all=[...edge(-1),...edge(1).reverse()]
 if(tooth)outline.poly(all,true);else outline.smooth(all,true)
 fine.smooth(range(6).map(i=>at(axis,i/5.2)))
 for(let i=1;i<=veins;i++)for(const s of [-1,1]){
  const t=.08+i/(veins+1)*.72,e=Math.min(.97,t+.13)
  fine.M(...at(axis,t)).Q(...offset(axis,t+.05,s*width(t)*.5),...offset(axis,e,s*width(e)*.86))
 }
 // Engraver's shading: short parallel cuts on the lower half of the blade.
 for(let i=0;i<hatch;i++){
  const t=.14+i/hatch*.68
  fine.M(...offset(axis,t,fold*width(t)*.95)).L(...offset(axis,t+.035,fold*width(t)*.45))
 }
 return part('grow',from,dur,[[outline,'ink'],[fine,'fine']],apply(m,base),-deg*.35)
}
function stem(m:Matrix,axis:Axis,w0:number,w1:number,from:number,dur:number,shade=true):Part{
 const outline=new Pen(m),fine=new Pen(m)
 const side=(s:number)=>range(7).map(i=>offset(axis,i/6,s*lerp(w0,w1,i/6)))
 outline.smooth(side(-1));outline.smooth(side(1))
 if(shade)for(let i=0;i<22;i++){const t=.03+i/23;fine.M(...offset(axis,t,lerp(w0,w1,t))).L(...offset(axis,t+.012,lerp(w0,w1,t)*.05))}
 return part('draw',from,dur,[[new Pen(m).poly([...side(-1),...side(1).reverse()],true),'white'],[outline,'ink'],[fine,'fine']])
}
function roots(m:Matrix,seed:number,n:number,long:number,spread:number,from:number,y=0):Part{
 const r=random(seed),main=new Pen(m),hair=new Pen(m)
 for(let i=0;i<n;i++){
  const a=180+lerp(-spread,spread,n>1?i/(n-1):.5)+r(-6,6),l=long*r(.6,1.05)
  const axis:Axis=[[r(-2,2),y],toward([0,y],a,l*.5),toward(toward([0,y],a,l*.5),a+r(-34,34),l*.5)]
  main.M(...axis[0]).Q(...axis[1],...axis[2])
  for(let j=0;j<4;j++){const p=at(axis,.3+j*.17),b=a+(j%2?1:-1)*r(24,60);hair.M(...p).Q(...toward(p,b,l*.12),...toward(p,b+r(-30,30),l*r(.16,.3)))}
 }
 return part('draw',from,.7,[[main,'ink',.8],[hair,'fine']])
}

export function lavender(m:Matrix,start=0,opts:{roots?:boolean;stems?:number}={}):Part[]{
 const r=random(4),out:Part[]=[],n=opts.stems??5
 if(opts.roots!==false)out.push(roots(m,3,7,34,62,start+.1))
 const list=range(n).map(i=>{
  const u=n>1?i/(n-1)*2-1:0,h=158-Math.abs(u)*26-(i%2?16:0)
  return {i,h,axis:[[u*4,0],[u*13,-h*.55],[u*42+r(-3,3),-h]] as Axis}
 }).sort((a,b)=>a.h-b.h)
 // Narrow grey foliage around the base.
 for(let i=0;i<14;i++){
  const u=(i%7)/6*2-1,b=toward([u*5,-3-(i>6?14:0)],u*24,3)
  out.push(leaf(m,b,u*52+r(-7,7),r(34,52),2.5,{bend:-u*28,veins:0,hatch:7},start+.35+i*.03))
 }
 list.forEach(({axis,h},k)=>{
  const t0=start+.25+k*.12
  out.push(stem(m,axis,1.25,.8,t0,.7))
  for(const [j,t] of [.24,.4].entries())for(const s of [-1,1])
   out.push(leaf(m,at(axis,t),heading(axis,t)+s*(34-j*5),27-j*6,2.1,{bend:-s*16,veins:0,hatch:5,fold:s},t0+.3+j*.1))
  // Whorls: a detached lower one, then a tight spike.
  const stops=[.66,...range(6).map(q=>.755+q*.046)]
  stops.forEach((t,q)=>{
   const ink=new Pen(times(m,place(...at(axis,t),q===0?.9:1-q*.045,heading(axis,t)))),fine=new Pen(ink.m),petals=new Pen(ink.m)
   for(const a of [-72,72,-36,36,0]){
    const c=toward([0,0],a,4.6),tip=toward([0,0],a,9.4)
    if((Math.abs(a)+q*13)%3!==0){
     const p=toward([0,0],a,10.6);petals.oval(p[0]-1.5,p[1],1.9,1.5,a-30);petals.oval(p[0]+1.5,p[1],1.9,1.5,a+30)
    }
    ink.oval(c[0],c[1],2.5,5.2,a)
    fine.M(...toward([0,0],a-7,3)).L(...toward(tip,a-90,.8)).M(...toward([0,0],a+7,3)).L(...toward(tip,a+90,.8))
   }
   out.push(part('grow',t0+.55+q*.055,.42,[[petals,'ink',.55],[ink,'ink',.65],[fine,'fine',.35]],apply(m,at(axis,t))))
  })
 })
 return out
}

function umbel(m:Matrix,c:Pt,radius:number,count:number,from:number):Part[]{
 const spokes=new Pen(m)
 for(const i of range(40)){const a=i*9;spokes.M(...toward(c,a,radius*.12)).L(...toward(c,a,radius*(.78+.12*(i%2))))}
 const flowers=range(count).map(i=>{
  const z=1-1.12*(i+.5)/count,s=Math.sqrt(Math.max(0,1-z*z)),a=i*137.508
  return {z,a,p:toward(c,a,s*radius)}
 }).reverse()
 const out=[part('draw',from,.4,[[spokes,'fine']])],batch=Math.ceil(count/9)
 for(let b=0;b<9;b++){
  const petals=new Pen(m),fine=new Pen(m)
  for(const {z,a,p} of flowers.slice(b*batch,(b+1)*batch)){
   const squash=Math.max(.42,z),size=radius*.3
   const local=times(m,times(place(p[0],p[1],size,a),[1,0,0,squash,0,0]))
   petals.m=fine.m=local
   for(const k of range(6)){
    const g=k*60+a*3,tip=toward([0,0],g,1)
    petals.M(0,0).Q(...toward([0,0],g-34,.62),...tip).Q(...toward([0,0],g+34,.62),0,0).Z()
    fine.M(...toward([0,0],g,.2)).L(...toward([0,0],g,.72))
   }
   fine.oval(0,0,.14)
  }
  out.push(part('grow',from+.2+b*.07,.5,[[petals,'ink',.55],[fine,'fine',.35]],apply(m,c),20))
 }
 return out
}
export function allium(m:Matrix,start=0,opts:{roots?:boolean}={}):Part[]{
 const out:Part[]=[],bulb=opts.roots!==false
 const main:Axis=[[0,0],[-3,-90],[3,-164]],side:Axis=[[3,-4],[20,-62],[34,-106]]
 if(bulb)out.push(roots(m,8,9,20,58,start+.05,20))
 for(const [i,[a,l,b]] of ([[-34,104,-62],[30,92,58],[-58,78,-48],[54,66,60],[-12,84,-40]] as Pt3[]).entries())
  out.push(leaf(m,[0,-1],a,l,5.4,{bend:b,shape:.55,veins:0,hatch:16,fold:a<0?-1:1},start+.35+i*.08,.7))
 out.push(stem(m,side,1.3,1,start+.5,.6),stem(m,main,2.1,1.5,start+.3,.8))
 if(bulb){
  const skin=new Pen(m),lines=new Pen(m)
  skin.M(-2,-5).C(-4,3,-14,4,-13,13).C(-12,20,-5,22,0,22).C(5,22,12,20,13,13).C(14,4,4,3,2,-5).Z()
  for(const x of [-9.5,-6,-2.5,1,4,6.5,8.5,10.5])lines.M(x*.18,-3).C(x*.4,5,x*1.1,5,x,13).Q(x*.8,19,x*.4,21)
  out.push(part('grow',start+.1,.5,[[skin,'ink'],[lines,'fine']],apply(m,[0,20])))
 }
 return [...out,...umbel(m,at(side,1),15,24,start+1),...umbel(m,at(main,1),33,52,start+.95)]
}
type Pt3=[number,number,number]

function daisyHead(m:Matrix,p:Pt,size:number,deg:number,squash:number,from:number):Part[]{
 const base=times(m,times(place(p[0],p[1],size,deg),[1,0,0,squash,0,0])),out:Part[]=[]
 for(const layer of [0,1]){
  const petals=new Pen(base),fine=new Pen(base)
  for(const i of range(13)){
   const a=i*360/13+layer*14,l=layer?1:1.04,q=(d:number,by:number)=>toward([0,0],a+d,by)
   petals.M(...q(0,.22)).C(...q(-17,.5),...q(-11,.98*l),...q(-3,l)).L(...q(0,l*.965)).L(...q(4,l)).C(...q(11,.98*l),...q(17,.5),...q(0,.22)).Z()
   fine.M(...q(-4,.36)).L(...q(-3.6,.86)).M(...q(4,.36)).L(...q(3.6,.8)).M(...q(8,.42)).L(...q(6.4,.62))
  }
  out.push(part('grow',from+layer*.12,.6,[[petals,'ink'],[fine,'fine']],apply(m,p),-40))
 }
 const disc=new Pen(base),dots=new Pen(base)
 disc.oval(0,0,.29)
 for(const i of range(38)){const q=toward([0,0],i*137.508,.265*Math.sqrt(i/38));dots.oval(...q,.021+.012*(i/38))}
 out.push(part('grow',from+.35,.35,[[disc,'ink'],[dots,'solid']],apply(m,p)))
 return out
}
export function daisy(m:Matrix,start=0,opts:{roots?:boolean}={}):Part[]{
 const out:Part[]=[]
 const main:Axis=[[0,0],[-9,-80],[-5,-140]],right:Axis=[[2,-14],[24,-62],[39,-93]],left:Axis=[[-2,-10],[-18,-55],[-42,-78]]
 if(opts.roots!==false)out.push(roots(m,12,8,34,66,start+.05))
 for(const [i,[a,l,b]] of ([[-72,46,26],[70,50,-24],[-40,54,-30],[38,50,34],[-92,34,20],[94,32,-22]] as Pt3[]).entries())
  out.push(leaf(m,[0,-1],a,l,7.6,{bend:b,shape:1.45,tooth:.24,teeth:8,veins:5,hatch:8,fold:a<0?-1:1},start+.35+i*.06,.6))
 out.push(stem(m,left,1.2,.9,start+.45,.6),stem(m,right,1.3,1,start+.4,.6),stem(m,main,1.6,1.2,start+.25,.7))
 for(const [i,t] of [.3,.46,.62].entries())out.push(leaf(m,at(main,t),heading(main,t)+(i%2?-46:46),24-i*4,3.8,{bend:i%2?-20:20,shape:1.2,tooth:.3,teeth:5,veins:3,hatch:4},start+.75+i*.08))
 // Side view with a scaled green cup.
 const cup=times(m,place(...at(right,1),1,heading(right,1)+12)),petals=new Pen(cup),fine=new Pen(cup),calyx=new Pen(cup),scales=new Pen(cup)
 for(const i of [-4,4,-3,3,-2,2,-1,1,0]){
  const a=i*19,b=[i*1.6,-7] as Pt,q=(d:number,l:number)=>toward(b,a+d,l*(1-Math.abs(i)*.03))
  petals.M(...b).C(...q(-20,9),...q(-12,19),...q(-3,21)).L(...q(3,21)).C(...q(12,19),...q(20,9),...b).Z()
  fine.M(...q(-4,6)).L(...q(-4,18)).M(...q(4,6)).L(...q(4,16))
 }
 calyx.M(0,1).C(-7,0,-10,-5,-8,-10).Q(0,-7,8,-10).C(10,-5,7,0,0,1).Z()
 for(const y of [-2,-5,-7.5])for(const x of [-6,-3,0,3,6])if(Math.abs(x)<9+y*.1+(y===-2?-5:0))scales.M(x-1.6,y-1.6).Q(x,y+1.6,x+1.6,y-1.6)
 out.push(part('grow',start+.95,.6,[[petals,'ink'],[fine,'fine'],[calyx,'ink'],[scales,'fine']],apply(m,at(right,1)),-20))
 // Unopened bud.
 const budAt=times(m,place(...at(left,1),1,heading(left,1)-6)),bud=new Pen(budAt),ribs=new Pen(budAt)
 for(const x of [-4,-1.4,1.4,4])bud.M(x-1.8,-7).Q(x-2,-14,x*.8,-15).Q(x+2,-14,x+1.8,-7).Z()
 bud.M(0,1).C(-8,0,-8,-7,-6,-9).Q(0,-7,6,-9).C(8,-7,8,0,0,1).Z()
 for(const x of [-4,-2,0,2,4])ribs.M(x*.3,0).Q(x,-3,x,-7.4)
 out.push(part('grow',start+1,.45,[[bud,'ink'],[ribs,'fine']],apply(m,at(left,1))))
 return [...out,...daisyHead(m,at(main,1),31,-8,.9,start+.85)]
}

function lipped(pen:Pen,fine:Pen,base:Matrix,a:number,s:number){
 // Two-lipped flower of the mint family, shared by catmint and salvia.
 const local=times(base,times(place(0,0,s,a),[1,0,0,1,0,0]))
 pen.m=fine.m=local
 pen.M(-1.2,0).C(-1.6,-4,-3.6,-6,-3.8,-8.6).C(-2,-11,.6,-10.8,1,-8.4).C(3.4,-8.8,4.8,-7.4,4,-5.6).C(2.8,-4.6,1.4,-3.4,1.2,0).Z()
 fine.M(-.6,-1).Q(-1,-5,-2.2,-8).M(.4,-1).Q(.6,-4,2.4,-6.4)
}
export function catmint(m:Matrix,start=0,opts:{roots?:boolean}={}):Part[]{
 const r=random(21),out:Part[]=[]
 if(opts.roots!==false)out.push(roots(m,17,9,32,68,start+.05))
 const stems=([[-58,-96],[56,-104],[-32,-126],[34,-132],[2,-142]] as Pt[]).map(([x,y],i)=>({i,axis:[[x*.06,0],[x*.12,y*.82],[x,y*.94]] as Axis}))
 stems.forEach(({axis,i})=>{
  const t0=start+.25+i*.13
  out.push(stem(m,axis,1.35,.8,t0,.7))
  for(const [j,t] of [.1,.24,.38,.51].entries())for(const s of [-1,1])
   out.push(leaf(m,at(axis,t),heading(axis,t)+s*(62-j*5),25-j*3.5,7.4-j,{bend:s*16,shape:.58,tooth:.2,teeth:6,veins:4,hatch:5,fold:s},t0+.2+j*.08))
  for(const [q,t] of [.56,.68,.79,.88,.95,1].entries()){
   const flowers=new Pen,fine=new Pen,base=times(m,place(...at(axis,t),1-q*.1,heading(axis,t)))
   for(const a of [-92,92,-52,52,0])if(a||q===5)lipped(flowers,fine,base,a+r(-9,9),a?1:.8)
   out.push(part('grow',t0+.5+q*.07,.42,[[flowers,'ink',.8],[fine,'fine']],apply(m,at(axis,t))))
  }
 })
 return out
}
export function salvia(m:Matrix,start=0,opts:{roots?:boolean}={}):Part[]{
 const out:Part[]=[]
 if(opts.roots!==false)out.push(roots(m,29,8,34,60,start+.05))
 for(const [i,[a,l,b]] of ([[-66,56,34],[64,58,-34],[-38,60,-22],[40,56,24]] as Pt3[]).entries())
  out.push(leaf(m,[0,-1],a,l,10,{bend:b,shape:.72,tooth:.12,teeth:11,veins:8,hatch:12,fold:a<0?-1:1},start+.35+i*.07,.6))
 for(const [i,axis] of ([[[-2,0],[-13,-64],[-32,-124]],[[2,0],[14,-60],[34,-116]],[[0,0],[2,-80],[-1,-150]]] as Axis[]).entries()){
  const t0=start+.3+i*.15
  out.push(stem(m,axis,1.7,1,t0,.7))
  for(const [j,t] of [.2,.35].entries())for(const s of [-1,1])
   out.push(leaf(m,at(axis,t),heading(axis,t)+s*(50-j*6),30-j*8,6.4-j*1.4,{bend:s*12,shape:.72,tooth:.12,teeth:8,veins:5,hatch:6,fold:s},t0+.3+j*.1))
  // Tight upright spike with dark bracts between the flowers.
  for(let q=0;q<11;q++){
   const t=.47+q*.05,k=1.02-q*.062,base=times(m,place(...at(axis,t),k,heading(axis,t)))
   const flowers=new Pen,fine=new Pen,bracts=new Pen(base)
   for(const s of [-1,1])bracts.M(0,1).C(s*3,2,s*7,0,s*7.4,-4.4).C(s*4,-3.4,s*1.4,-2.4,0,-1).Z()
   if(q<9)for(const a of [-60,60,-28,28])lipped(flowers,fine,base,a,.92)
   out.push(part('grow',t0+.45+q*.05,.4,[[flowers,'ink',.8],[fine,'fine'],[bracts,'solid']],apply(m,at(axis,t))))
  }
  const tip=new Pen(times(m,place(...at(axis,1),1,heading(axis,1))))
  tip.M(0,2).Q(-4,-2,0,-9).Q(4,-2,0,2).Z()
  out.push(part('grow',t0+1,.3,[[tip,'solid']],apply(m,at(axis,1))))
 }
 return out
}

// ---- Border plants. Drawn at 30–110 units, one or two parts each. ----
export type Border=(m:Matrix,r:Rnd,from:number,far:boolean)=>Part[]
// Flowers of one plant are separated by "|". On the tablet they share a path to
// keep the page light; enlarged in a note, each one covers what is behind it.
let layered=false
export const enlarge=(draw:()=>Part[])=>{layered=true;const parts=draw();layered=false;return parts}
const next=(...pens:Pen[])=>pens.forEach(p=>{p.d+='|'})
const settle=(m:Matrix,from:number,stems:Pen,ink:Pen,fine:Pen,far:boolean,solid?:Pen):Part[]=>{
 // Line weight follows distance, so back rows do not clog.
 const k=Math.min(1,Math.max(.62,Math.hypot(m[0],m[1])))
 const pens:[Pen|undefined,Part['strokes'][0]['tone'],number|undefined,boolean][]=[[ink,far?'soft':'ink',far?.55:.85*k,false],[fine,far?'soft':'fine',far?.4:.45*k,true],[solid,'solid',undefined,false]]
 const cut=pens.map(([p])=>(p?.d??'').split('|'))
 const strokes:[string,Part['strokes'][0]['tone'],number?,boolean?][]=layered
  ?cut[0].flatMap((_,i)=>pens.map(([,tone,w,open],j)=>[cut[j][i]??'',tone,w,open] as [string,Part['strokes'][0]['tone'],number?,boolean?]))
  :pens.map(([,tone,w,open],j)=>[cut[j].join(''),tone,w,open])
 return [part('draw',from,.45,[[stems,far?'soft':'ink',far?.55:.7*k,true]]),part('grow',from+.18,.55,strokes,apply(m,[0,0]))]
}
// Flower spike as one lobed silhouette with a few inner cuts.
const spike=(ink:Pen,fine:Pen,axis:Axis,from:number,w:number,lobes:number)=>{
 const pt=(t:number,by:number)=>offset(axis,t,by),step=(1-from)/lobes
 for(const s of [-1,1]){
  ink.M(...pt(from,0))
  for(let q=0;q<lobes;q++){const t=from+q*step,k=w*(1-q/lobes*.6);ink.Q(...pt(t-step*.1,s*k*1.5),...pt(t+step*.75,s*k));ink.Q(...pt(t+step*1.05,s*k*.9),...pt(t+step,s*k*.25))}
  ink.L(...at(axis,1.04)).Z()
 }
 for(let q=0;q<lobes;q++)for(const s of [-1,1])fine.M(...at(axis,from+q*step+step*.2)).L(...pt(from+q*step+step*.7,s*w*.62*(1-q/lobes*.6)))
}
const blade=(pen:Pen,b:Pt,deg:number,l:number,w:number,bend:number)=>{
 const axis:Axis=[b,toward(b,deg,l*.55),toward(toward(b,deg,l*.55),deg+bend,l*.45)]
 pen.M(...b).Q(...offset(axis,.5,-w*2),...axis[2]).Q(...offset(axis,.5,w*2),...b).Z()
 return axis
}
const rosette=(ink:Pen,fine:Pen,r:Rnd,n:number,l:number,w:number)=>{
 for(const i of range(n)){
  const u=n>1?i/(n-1)*2-1:0,s=i%2?1:-1,a=(1-Math.abs(u))*8*s+u*74
  next(ink,fine)
  const axis=blade(ink,[u*3,0],a,l*r(.8,1.1),w,u*24)
  fine.M(...axis[0]).Q(...at(axis,.5),...at(axis,.92))
  for(const t of [.35,.5,.65])fine.M(...at(axis,t)).L(...offset(axis,t+.1,w*.7)).M(...at(axis,t)).L(...offset(axis,t+.1,-w*.7))
 }
}
// 1 unit of height equals 1; callers scale through the matrix (100 = full height).
export const bistort:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m)
 rosette(ink,fine,r,far?4:7,40,6.5)
 for(const i of range(far?3:5)){
  const u=i-(far?1:2),h=r(72,100),axis:Axis=[[u*2,-6],[u*7,-h*.5],[u*(far?13:12)+r(-3,3),-h+24]]
  stems.M(...axis[0]).Q(...axis[1],...axis[2])
  const q=times(m,place(...axis[2],1,heading(axis,1))),a=new Pen(q),b=new Pen(q)
  a.M(-3,2).C(-6.4,-4,-5.6,-20,0,-27).C(5.6,-20,6.4,-4,3,2).Z()
  for(let y=0;y>-23;y-=far?5:2.9){const w=5.2*Math.sqrt(Math.max(.05,1+y/26));b.M(-w,y-1).Q(-w*.4,y+1.4,0,y-.6).Q(w*.4,y+1.4,w,y-1)}
  next(ink,fine);ink.d+=a.d;fine.d+=b.d
 }
 return settle(m,from,stems,ink,fine,far)
}
export const phlomis:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m)
 rosette(ink,fine,r,far?3:5,36,9)
 for(const i of range(2)){
  const u=i-.5,h=r(98,126),axis:Axis=[[u*4,-4],[u*14,-h*.5],[u*30+r(-3,3),-h]]
  stems.smooth(range(5).map(k=>offset(axis,k/4,-.8))).smooth(range(5).map(k=>offset(axis,k/4,.8)))
  // Tiers of hooded flowers on a collar of leaves.
  for(const [q,t] of [.46,.7,.94].entries()){
   const c=times(m,place(...at(axis,t),1.24-q*.16,heading(axis,t))),a=new Pen(c),b=new Pen(c)
   for(const s of [-1,1])a.M(0,3).Q(s*9,8,s*17,5).Q(s*9,1,0,3).Z()
   for(const x of [-8.5,8.5,0])a.M(x*.6,2.4).C(x-5,-2,x*1.25-5,-10,x*1.25,-10.4).C(x*1.25+5,-10,x+5,-2,x*.6,2.4).Z()
   if(!far)for(const x of [-8.5,0,8.5])b.M(x*.75,0).L(x*1.15,-6.6)
   next(ink,fine);ink.d+=a.d;fine.d+=b.d
  }
 }
 return settle(m,from,stems,ink,fine,far)
}
export const seaHolly:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m)
 for(const i of range(far?2:4)){
  const u=far?i*2-1:i-1.5,h=r(48,88),e:Pt=[u*20+r(-4,4),-h]
  stems.M(u*1.5,0).Q(u*5,-h*.6,...e)
  const c=times(m,place(...e,r(1.05,1.35),u*8)),a=new Pen(c),z=new Pen(c),k=new Pen(c),lines=new Pen(c)
  for(const j of range(7)){const g=j*51.4+r(-6,6),l=r(12,16);a.M(...toward([0,0],g-30,4)).L(...toward([0,0],g-11,l*.6)).L(...toward([0,0],g,l)).L(...toward([0,0],g+11,l*.6)).L(...toward([0,0],g+30,4)).Z();z.M(...toward([0,0],g,4)).L(...toward([0,0],g,l*.8))}
  k.M(-4.6,2).C(-5.4,-5,-3,-10,0,-11).C(3,-10,5.4,-5,4.6,2).Q(0,4,-4.6,2).Z()
  for(const y of [-7,-4,-1])lines.M(-3.4,y).L(3.4,y+2).M(3.4,y).L(-3.4,y+2)
  next(ink,fine);ink.d+=a.d;fine.d+=z.d;next(ink,fine);ink.d+=k.d;fine.d+=lines.d
 }
 return settle(m,from,stems,ink,fine,far)
}
export const gaura:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m)
 for(const i of range(5)){const a=lerp(-58,58,i/4);blade(ink,[0,0],a,r(20,30),2.8,a*.3)}
 for(const i of range(far?3:4)){
  const u=(far?i/2:i/3)*2-1,h=r(92,132),axis:Axis=[[0,0],[u*12,-h*.62],[u*40+r(-6,6),-h]]
  stems.M(...axis[0]).Q(...axis[1],...axis[2])
  for(const [j,t] of [.56,.74,.9,1].entries()){
   const s=(j+i)%2?1:-1,p=at(axis,t),e=j===3?p:toward(p,heading(axis,t)+s*56,10)
   stems.M(...p).L(...e)
   if(j===3){ink.oval(...e,1.7,3.8,heading(axis,1));continue}
   next(ink,fine)
   const size=r(8,10)*(far?.9:1),g=r(-25,25)
   for(const a of [-70,-24,24,70])ink.oval(...toward(e,g+a,size*.6),size*.3,size*.5,g+a)
   for(const a of [145,180,215])fine.M(...e).L(...toward(e,g+a,size*.8))
  }
 }
 return settle(m,from,stems,ink,fine,far)
}
export const pompon:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m)
 for(const i of range(far?4:6)){const u=(far?i/3:i/5)*2-1;blade(ink,[u*3,0],u*62,r(44,60),3,u*50)}
 for(const i of range(far?2:3)){
  const u=far?i*2-1:i-1,h=r(76,104),e:Pt=[u*20+r(-4,4),-h],R=far?13:r(15,18)
  stems.M(u*2-.7,0).Q(u*4-.7,-h*.5,e[0]-.7,e[1]).M(u*2+.7,0).Q(u*4+.7,-h*.5,e[0]+.7,e[1])
  next(ink,fine)
  // Ring of petals, then a lighter centre: reads as a sphere at tablet size.
  for(const k of range(far?9:12)){const a=k*360/(far?9:12);ink.oval(...toward(e,a,R*.84),R*.23,R*.28,a)}
  next(ink,fine);ink.oval(...e,R*.82)
  if(!far)for(const k of range(16)){const q=toward(e,k*137.5,R*.74*Math.sqrt((k+.5)/16));for(const g of [0,120,240])fine.M(...q).L(...toward(q,g+k*31,R*.13))}
 }
 return settle(m,from,stems,ink,fine,far)
}
export const drumstick:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m)
 for(const i of range(far?1:2)){
  const u=far?0:i*2-1,h=r(100,136),e:Pt=[u*10+r(-5,5),-h],R=far?9:r(13,16)
  stems.M(u*2-.6,0).Q(u*6-.6,-h*.5,e[0]-.6,e[1]).M(u*2+.6,0).Q(u*6+.6,-h*.5,e[0]+.6,e[1])
  ink.oval(...e,R*.9)
  for(const k of range(far?14:26)){
   const s=Math.sqrt((k+.5)/(far?14:26)),q=toward(e,k*137.5,R*s)
   for(const g of [0,72,144,216,288])fine.M(...q).L(...toward(q,g+k*17,R*.2))
  }
 }
 return settle(m,from,stems,ink,fine,far)
}
export const lavenderBush:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m),n=far?5:8
 for(const i of range(far?4:7)){const a=lerp(-74,74,i/(far?3:6));blade(ink,[0,0],a,r(24,34),2,a*.2)}
 for(const i of range(n)){
  const j=(i*3)%n,u=j/(n-1)*2-1,h=(86-Math.abs(u)*24)*r(.8,1.12),axis:Axis=[[u*4,0],[u*18,-h*.5],[u*46+r(-3,3),-h]]
  stems.M(...axis[0]).Q(...axis[1],...at(axis,.62))
  next(ink,fine);spike(ink,fine,axis,.6,4.6,far?3:5)
 }
 return settle(m,from,stems,ink,fine,far)
}
export const daisies:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m),solid=new Pen(m),n=far?3:5
 for(const i of range(far?4:6)){const a=lerp(-76,76,i/(far?3:5));blade(ink,[0,0],a,r(18,30),3.6,a*.2)}
 for(const i of range(n)){
  const u=i/(n-1)*2-1,h=(i%2?1:.62)*r(56,70),e:Pt=[u*36+r(-4,4),-h],R=r(12.5,15.5),sq=r(.68,.92)
  stems.M(u*3,0).Q(u*18,-h*.45,...e)
  const c=times(m,times(place(...e,1,r(-16,16)),[1,0,0,sq,0,0])),a=new Pen(c),k=new Pen(c)
  for(const j of range(far?8:11)){const g=j*360/(far?8:11);a.oval(...toward([0,0],g,R*.62),R*.2,R*.4,g)}
  k.oval(0,0,R*.27);ink.d+=a.d;solid.d+=k.d
 }
 return settle(m,from,stems,ink,fine,far,solid)
}
export const catmintMound:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m),n=far?5:8
 for(const i of range(n)){
  const j=(i*3)%n,u=j/(n-1)*2-1,h=(66-Math.abs(u)*26)*r(.85,1.15),axis:Axis=[[u*6,0],[u*22,-h*.86],[u*58+r(-4,4),-h]]
  stems.M(...axis[0]).Q(...axis[1],...axis[2])
  for(const s of [-1,1])blade(ink,at(axis,.3),heading(axis,.3)+s*60,13,3.2,s*20)
  // Loose whorls: pairs of rounded flowers with air between them.
  for(const [q,t] of (far?[.62,.95]:[.56,.76,.94]).entries()){
   const p=at(axis,t),g=heading(axis,t),k=1.25-q*.16
   for(const a of [-72,72,0])ink.oval(...toward(p,g+a,4.2*k),2.2*k,3.8*k,g+a)
   if(!far)for(const a of [-72,72])fine.M(...p).L(...toward(p,g+a,6*k))
  }
 }
 return settle(m,from,stems,ink,fine,far)
}
export const fountain:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m),n=far?8:15
 for(const i of range(n)){
  const u=i/(n-1)*2-1,h=r(56,88)*(1-Math.abs(u)*.2)
  if(i%2)blade(ink,[u*4,0],u*38,h,1.7,u*96+r(-8,8))
  else stems.M(u*5,0).Q(u*24,-h*.9,u*66+r(-6,6),-h*.5+Math.abs(u)*20)
 }
 for(const i of range(far?3:5)){
  const u=(far?i/2:i/4)*2-1,h=r(96,126)*(1-Math.abs(u)*.16),axis:Axis=[[u*3,0],[u*11,-h*.72],[u*48+r(-4,4),-h]]
  stems.M(...axis[0]).Q(...axis[1],...at(axis,1))
  // Bottlebrush plume with separate bristles.
  next(ink,fine)
  const edge=(s:number)=>range(6).map(k=>offset(axis,.66+k*.068,s*5*Math.sin(Math.PI*(.12+k/5*.86))))
  ink.smooth([...edge(-1),...edge(1).reverse()],true)
  for(const k of range(far?6:12))for(const s of [-1,1]){const t=.68+k/(far?6:12)*.31,p=at(axis,t);fine.M(...p).L(...toward(p,heading(axis,t)+s*34,far?7:10.5))}
 }
 return settle(m,from,stems,ink,fine,far)
}
export const foliage:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m),n=far?6:11
 for(const i of range(n)){
  const u=i/(n-1)*2-1,a=((i*5)%n/(n-1)*2-1)*78,l=r(26,40),w=l*.27
  const axis:Axis=[[u*3,0],toward([u*3,0],a*.8,l*.6),toward(toward([u*3,0],a*.8,l*.6),a*1.25,l*.6)]
  next(ink,fine)
  const side=(s:number)=>range(7).map(k=>offset(axis,.22+k*.13,s*w*Math.sin(Math.PI*Math.pow(k/6,.7))))
  ink.smooth([...side(-1),...side(1).reverse()],true)
  stems.M(...axis[0]).L(...at(axis,.25))
  if(!far)for(const s of [-.5,0,.5])fine.smooth(range(5).map(k=>offset(axis,.27+k*.16,s*w*Math.sin(Math.PI*Math.pow(.12+k/4*.8,.7)))))
 }
 return settle(m,from,stems,ink,fine,far)
}
export const fern:Border=(m,r,from,far)=>{
 const stems=new Pen(m),ink=new Pen(m),fine=new Pen(m),n=far?3:5
 for(const i of range(n)){
  const u=i/(n-1)*2-1,h=r(56,74)*(1-Math.abs(u)*.3),axis:Axis=[[0,0],[u*18,-h],[u*58,-h*.72]]
  stems.M(...axis[0]).Q(...axis[1],...axis[2])
  for(const k of range(far?5:8))for(const s of [-1,1]){const t=.2+k*(far?.15:.1),l=15*Math.sin(Math.PI*(.2+t*.75));blade(ink,at(axis,t),heading(axis,t)+s*62,l,2.1,-s*18)}
 }
 return settle(m,from,stems,ink,fine,far)
}
