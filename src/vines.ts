import {head,type Head,type Kind} from './flora'
import {Pen,Pt,flatten,lerp,place,random,range,toward} from './ink'

// Climbing stems for the headings. The curves and anchor points come from the
// approved Figma drawings; leaves, buds and flowers are engraved like the
// specimens on the tablet.
export type Tone='line'|'fine'|'leaf'|'shade'|'petal'|'vein'|'core'|'seed'|'solid'
// step: when shading along a stem appears, as a share of its drawing time.
export type Mark={d:string;tone:Tone;w?:number;step?:number}
// draw: the line runs from its base. grow: unfolds from x,y.
export type Piece={mode:'draw'|'grow';at:number;for:number;x:number;y:number;turn?:number;marks:Mark[]}
// Everything in a sprig moves together in the breeze, hinged at x,y.
export type Sprig={x:number;y:number;sway:number;pieces:Piece[]}
export type Vine={w:number;h:number;sprigs:Sprig[];heads?:(Head&{at:number})[]}

// 1 for the large vines; less leaves out marks that would clog in the tariffs.
let fine=1
// A solid stem carries the ink of the full stop it grows from.
let solid=false
export function sketch<T>(detail:number,ink:boolean,make:()=>T){fine=detail;solid=ink;return make()}
const angle=(a:Pt,b:Pt)=>Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI
const mix=(a:Pt,b:Pt,t:number):Pt=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]

// A curve measured by length, so details sit at even distances.
export class Spine{
 pts:Pt[];run:number[]=[0]
 constructor(public d:string){
  this.pts=flatten(d,28).filter((p,i,all)=>!i||Math.hypot(p[0]-all[i-1][0],p[1]-all[i-1][1])>.01)
  this.pts.slice(1).forEach((p,i)=>this.run.push(this.run[i]+Math.hypot(p[0]-this.pts[i][0],p[1]-this.pts[i][1])))
 }
 get length(){return this.run[this.run.length-1]}
 at(t:number):Pt{
  const l=Math.min(1,Math.max(0,t))*this.length
  let i=1;while(i<this.run.length-1&&this.run[i]<l)i++
  return mix(this.pts[i-1],this.pts[i],(l-this.run[i-1])/(this.run[i]-this.run[i-1]))
 }
 dir(t:number){return angle(this.at(Math.max(0,t-.012)),this.at(Math.min(1,t+.012)))}
 off(t:number,by:number){return toward(this.at(t),this.dir(t)+90,by)}
 nearest([x,y]:Pt){
  let best=0,far=Infinity
  this.pts.forEach((p,i)=>{const l=Math.hypot(p[0]-x,p[1]-y);if(l<far){far=l;best=this.run[i]/this.length}})
  return best
 }
}

// Large stems are two tapering contours with a few cuts on the shaded side.
// Small ones are a single swelling pen line, which stays crisp at that size.
export function stem(s:Spine,w0:number,w1:number,at:number,time:number):Piece{
 const n=Math.max(8,Math.round(s.length/14)),half=(t:number)=>lerp(w0,w1,t),[x,y]=s.at(0)
 if(fine<1)return {mode:'draw',at,for:time,x,y,marks:[{d:s.d,tone:'line',w:w0*1.15}]}
 const edge=(k:number)=>range(n+1).map(i=>s.off(i/n,k*half(i/n)))
 const body=new Pen(),left=new Pen(),right=new Pen(),cuts=range(10).map(()=>new Pen()),r=random(Math.round(s.length))
 body.smooth([...edge(-1),...edge(1).reverse()],true);left.smooth(edge(-1));right.smooth(edge(1))
 // Long strokes that lean along the stem, in loose groups.
 for(let l=6;l<s.length-16;l+=r(5,9)){
  if(Math.sin(l/23)<-.45)continue
  const t=l/s.length,h=half(t);cuts[Math.floor(t*10)].M(...s.off(t,h*.9)).L(...s.off(t+r(6,9)/s.length,h*.1))
 }
 if(solid)return {mode:'draw',at,for:time,x,y,marks:[{d:body.d,tone:'solid'},{d:s.d,tone:'line',w:w1*2+.6},{d:left.d,tone:'line',w:.75},{d:right.d,tone:'line',w:.75}]}
 return {mode:'draw',at,for:time,x,y,marks:[{d:body.d,tone:'leaf'},{d:left.d,tone:'line',w:.75},{d:right.d,tone:'line',w:1.15},...cuts.map((c,i):Mark=>({d:c.d,tone:'fine',step:.2+i*.085}))]}
}
export const twig=(s:Spine,at:number,w=1.45):Piece=>({mode:'draw',at,for:.75,x:s.at(0)[0],y:s.at(0)[1],marks:[{d:s.d,tone:'line',w}]})

export function leaf(base:Pt,tip:Pt,wide:number,bend:number,at:number,teeth=8):Piece{
 const deg=angle(base,tip),long=Math.hypot(tip[0]-base[0],tip[1]-base[1])
 const mid=toward(mix(base,tip,.5),deg+90,bend)
 const s=new Spine(`M${base[0]} ${base[1]}Q${mid[0]} ${mid[1]} ${tip[0]} ${tip[1]}`)
 const width=(t:number)=>wide*Math.pow(Math.sin(Math.PI*Math.pow(t,.72)),.92)
 // Forward-pointing teeth: a soft bulge, then a short notch.
 const contour=(k:number)=>{
  const out:{c:Pt;p:Pt;n:Pt}[]=[]
  for(let i=0;i<teeth;i++){
   const t=i/teeth,e=(i+1)/teeth
   out.push({c:s.off(lerp(t,e,.5),k*width(lerp(t,e,.5))*1.13),p:s.off(e,k*width(e)*1.02),n:s.off(Math.min(1,e-.004),k*width(e)*.89)})
  }
  return out
 }
 const right=contour(1),left=contour(-1),outline=new Pen(),shade=new Pen(),rib=new Pen(),veins=new Pen(),hatch=new Pen()
 outline.M(...base);for(const {c,p,n} of right)outline.Q(...c,...p).L(...n)
 outline.M(...base);for(const {c,p,n} of left)outline.Q(...c,...p).L(...n)
 const body=new Pen();body.M(...base);for(const {c,p,n} of right)body.Q(...c,...p).L(...n)
 const back=range(teeth+1).map(i=>s.off(1-i/teeth,-width(1-i/teeth)));for(const p of back)body.L(...p);body.Z()
 shade.M(...base);for(const {c,p,n} of right)shade.Q(...c,...p).L(...n)
 for(const i of range(11))shade.L(...s.at(1-i/10));shade.Z()
 rib.smooth(range(9).map(i=>s.at(i/8.3)))
 for(let i=1;i<teeth;i++)for(const k of [-1,1]){
  const e=(i+.86)/teeth,t=Math.max(.02,e-.2)
  if(e>.95)continue
  veins.M(...s.at(t)).Q(...s.off(lerp(t,e,.42),k*width(e)*.34),...s.off(e,k*width(e)*.93))
 }
 // Shading follows the veins: dense on one half, a few cuts on the other.
 const n=Math.round(long/(fine<1?4.6:3))
 for(let i=1;i<n;i++){
  const t=.07+i/n*.74,a=i%3===0?.72:i%3===1?.5:.36
  hatch.M(...s.off(t,width(t)*.05)).Q(...s.off(t+.04,width(t)*a*.45),...s.off(t+.1,width(t+.1)*a))
  if(i%2)hatch.M(...s.off(t+.1,-width(t+.1)*.94)).L(...s.off(t+.065,-width(t+.07)*(i%4===1?.6:.74)))
 }
 return {mode:'grow',at,for:1.15,x:base[0],y:base[1],turn:bend<0?26:-26,marks:[{d:body.d,tone:'leaf'},{d:shade.d,tone:'shade'},{d:hatch.d,tone:'fine'},{d:veins.d,tone:'fine',w:.62},{d:outline.d,tone:'line',w:.95},{d:rib.d,tone:'line',w:1.05}]}
}

// Closed bud: folded petals above a cup of pointed sepals.
export function bud(p:Pt,deg:number,size:number,at:number,open=0):Piece{
 const m=place(p[0],p[1],size/26,deg),pen=()=>new Pen(m)
 const petals=pen(),veins=pen(),cup=pen(),cuts=pen(),side=pen()
 for(const x of [-1,1]){
  const o=x*(1+open*.55)
  petals.M(x*1.5,-6).C(o*8.4,-9,o*8.2,-18,o*(3.6+open*3.6),-23.4+open*1.6).C(o*2.2,-20,x*1.2,-14,x*1.5,-6).Z()
  veins.M(x*3.4,-9).Q(o*6,-14,o*(3.9+open*2.6),-20.6).M(x*2.5,-9).Q(o*4,-15,o*(3.2+open*2),-19)
 }
 petals.M(-3.6,-6).C(-6.2,-13,-3.8,-21,-.6,-25.6).Q(0,-24.8,.8,-25.4).C(4,-21,6.2,-13,3.6,-6).Z()
 veins.M(0,-7).Q(-.5,-15,0,-22.6).M(-1.4,-9).Q(-2.7,-15,-1.3,-20.8).M(1.5,-9).Q(2.7,-15,1.5,-20).M(2.6,-9).Q(4.1,-14,2.9,-18)
 cup.M(0,.8).C(-6.4,0,-8.4,-5,-6.9,-12.4).C(-5.6,-9.6,-4.6,-8.6,-3.6,-8).C(-2.6,-9.6,-1,-12,0,-14.4).C(1,-12,2.6,-9.6,3.6,-8).C(4.6,-8.6,5.6,-9.6,6.9,-12.4).C(8.4,-5,6.4,0,0,.8).Z()
 cuts.M(0,0).Q(-.4,-6,0,-12).M(-1.4,-.4).Q(-4.6,-4,-3.6,-8).M(1.4,-.4).Q(4.6,-4,3.6,-8)
 if(fine===1)for(const i of range(7))side.M(6.9-i*.42,-9.2+i*1.32).L(3.9-i*.3,-7.5+i*1.1)
 if(fine===1)for(const i of range(4))side.M(-6.6+i*.5,-7.4+i*1.6).L(-5+i*.4,-6.4+i*1.4)
 return {mode:'grow',at,for:1,x:p[0],y:p[1],turn:-14,marks:[{d:petals.d,tone:'petal',w:.85},{d:veins.d,tone:'vein'},{d:cup.d,tone:'leaf'},{d:cup.d,tone:'line',w:.9},{d:side.d,tone:'fine'},{d:cuts.d,tone:'fine',w:.6}]}
}

// Open flower: two rows of notched petals, each unfolding on its own.
function bloom(c:Pt,R:number,deg:number,at:number,seed=1):Piece[]{
 const r=random(seed),tilt=place(c[0],c[1],1,deg),m=[tilt[0],tilt[1],tilt[2]*.93,tilt[3]*.93,tilt[4],tilt[5]] as typeof tilt
 const out:Piece[]=[]
 for(const row of [0,1]){
  const n=(row?12:14)-(fine<1?2:0)
  for(const i of range(n)){
   const a=i*360/n+row*13+r(-2.5,2.5),l=R*(row?.86:1)*r(.94,1.04),w=(row?12.5:11.5)*(fine<1?1.17:1)*r(.94,1.08),q=(d:number,k:number)=>toward([0,0],a+d,l*k)
   const petal=new Pen(m),veins=new Pen(m)
   petal.M(...q(0,.16)).C(...q(-w*1.15,.42),...q(-w*1.1,.86),...q(-w*.5,.965)).Q(...q(-w*.3,1.01),...q(-w*.14,.955)).Q(...q(w*.06,1.045),...q(w*.24,.962)).Q(...q(w*.46,1),...q(w*.6,.94)).C(...q(w*1.12,.84),...q(w*1.15,.42),...q(0,.16)).Z()
   for(const [d,b,e] of fine<1?[[-.4,.36,.82],[.35,.36,.86]]:[[-.62,.42,.84],[-.3,.3,.9],[0,.28,.8],[.32,.3,.9],[.62,.4,.8]])veins.M(...q(w*d*.7,b)).Q(...q(w*d*1.08,(b+e)/2),...q(w*d*.86,e*r(.93,1.03)))
   // Cuts near the disc give the petals their hollow.
   if(fine===1)for(const d of [-.75,-.48,-.16,.15,.46,.74])veins.M(...q(w*d,.3)).L(...q(w*d,r(.42,.56)))
   out.push({mode:'grow',at:at+row*.22+((i*5)%n)*.035,for:1.5,x:c[0],y:c[1],turn:row?-46:-34,marks:[{d:petal.d,tone:'petal',w:.8},{d:veins.d,tone:'vein'}]})
  }
 }
 const disc=new Pen(m),seeds=new Pen(m),rim=new Pen(m)
 disc.oval(0,0,R*.25)
 for(const i of range(46)){const p=toward([0,0],i*137.508,R*.225*Math.sqrt((i+.5)/46));seeds.oval(...p,R*(.011+.011*i/46))}
 for(const i of range(22)){const a=i*360/22+r(-4,4),k=R*r(.27,.33);rim.M(...toward([0,0],a,R*.24)).L(...toward([0,0],a,k)).oval(...toward([0,0],a,k+R*.018),R*.02)}
 out.push({mode:'grow',at:at+.45,for:.9,x:c[0],y:c[1],marks:[{d:rim.d,tone:'core',w:.55},{d:disc.d,tone:'core',w:.8},{d:seeds.d,tone:'seed'}]})
 return out
}

// Thin tendril that ends in a loose curl.
function tendril(p:Pt,deg:number,size:number,flip:number,at:number):Piece{
 const m=place(p[0],p[1],size,deg,flip),d=new Pen(m)
 d.M(0,0).C(3,-10,-4,-19,4,-27).C(9,-32,17,-29,16,-22).C(15,-16,7,-17,8.5,-22).C(9.5,-24.8,12.6,-24.4,12.2,-22)
 return {mode:'draw',at,for:1.1,x:p[0],y:p[1],marks:[{d:d.d,tone:'line',w:.75}]}
}
export const bract=(p:Pt,deg:number,l:number,at:number):Piece=>{
 const m=place(p[0],p[1],l/10,deg),a=new Pen(m),b=new Pen(m)
 a.M(0,0).C(-2.6,-3,-2,-7.4,.8,-10).C(2.6,-7,2.4,-3,0,0).Z();b.M(0,-.6).Q(-.2,-5,.6,-8.6)
 return {mode:'grow',at,for:.7,x:p[0],y:p[1],turn:24,marks:[{d:a.d,tone:'leaf'},{d:a.d,tone:'line',w:.7},{d:b.d,tone:'fine'}]}
}

type LeafTip=[x:number,y:number,wide:number,bend:number]
type Twig={d:string;leaf?:LeafTip;bud?:number;open?:number;on:number;bract?:number}
type Main={d:string;w:[number,number];at:number;for:number}
type Flower={on:number;c:Pt;r:number;deg:number}
type Curl=[on:number,t:number,side:number,size:number]
function compose(w:number,h:number,mains:Main[],twigs:Twig[],flowers:Flower[],curls:Curl[]=[],detail=1,ink=false):Vine{
 fine=detail;solid=ink
 const spines=mains.map(m=>new Spine(m.d)),reach=(i:number,t:number)=>mains[i].at+mains[i].for*(.12+.7*t)
 const sprigs:Sprig[]=[]
 for(const [on,t,side,size] of curls){
  const p=spines[on].at(t);sprigs.push({x:p[0],y:p[1],sway:side*1.6,pieces:[tendril(p,spines[on].dir(t)+side*38,size,side,reach(on,t)+.35)]})
 }
 twigs.forEach((k,i)=>{
  const s=new Spine(k.d),root=s.at(0),end=s.at(1),start=reach(k.on,spines[k.on].nearest(root)),pieces=[twig(s,start,k.leaf?1.5:1.35)]
  if(k.bract)pieces.push(bract(root,s.dir(0)+k.bract*42,fine<1?8:15,start+.2))
  if(k.leaf)pieces.push(leaf(end,[k.leaf[0],k.leaf[1]],k.leaf[2],k.leaf[3],start+.42))
  if(k.bud)pieces.push(bud(end,s.dir(.97),k.bud,start+.5,k.open))
  sprigs.push({x:root[0],y:root[1],sway:(i%2?1:-1)*(k.leaf?1.3:1.8),pieces})
 })
 sprigs.push({x:0,y:0,sway:0,pieces:mains.map((m,i)=>stem(spines[i],m.w[0],m.w[1],m.at,m.for)).reverse()})
 flowers.forEach((f,i)=>{
  const p=spines[f.on].at(1);sprigs.push({x:p[0],y:p[1],sway:(i%2?-1:1)*2.2,pieces:bloom(f.c,f.r,f.deg,reach(f.on,1)+.1,i+3)})
 })
 return {w,h,sprigs}
}

export const discovery=()=>compose(1272,727,[
 {d:'M396.9 709.8C463 618.2 468.1 521.5 396.9 424.8C310.4 306.6 246.8 320.5 230.2 217.5C213.7 128.5 343.5 73 330.5 49.5',w:[2.1,1],at:0,for:1.5},
 {d:'M398.3 426.8C304 255.7 519 160.3 628.4 133.6C692 115.8 747.1 112.8 793.7 124.7C887.9 147.6 922.2 95.4 928.6 70',w:[1.9,1],at:.45,for:1.5},
 {d:'M793.7 124.7C865 142.5 887.9 167.9 998.5 127.2C1022.3 116.2 1037.1 97.1 1043 70',w:[1.3,.7],at:1.25,for:.9}
],[
 {d:'M1035 91C1040 82 1042 76 1043 68',bud:29,on:2},
 {d:'M996.3 128C1030 103.7 1057 85.6 1077.4 73.8',bud:33,open:.3,on:2,bract:1},
 {d:'M1016.1 114C1029.8 105.8 1042.2 102.6 1053.2 104.3',bud:28,on:2},
 {d:'M965.9 138.1C975.8 135.9 985 136.5 993.4 139.9',bud:28,on:2},
 {d:'M791.4 124.1C805.7 122.8 817.5 118.3 826.8 110.7',bud:33,open:.3,on:1,bract:-1},
 {d:'M628.4 133.6C636.8 131 644.5 125.9 651.3 118.3',leaf:[718,35,17,-9],on:1},
 {d:'M693.2 120.2C708.5 118.1 723.3 121.3 737.8 129.7',leaf:[803,183,16,9],on:1},
 {d:'M231.1 222.6C226.3 202.2 219.6 186.1 211.2 174.3',leaf:[143,138,15,-7],on:0},
 {d:'M240.5 157C256.9 131.8 272.2 119.6 290 119.6',bud:27,on:0},
 {d:'M260 129C270 114.5 268.8 101.8 269.7 91.6',bud:31,open:.3,on:0,bract:-1},
 {d:'M401.2 265.3C430.5 207.1 449 173.4 456.6 164.1',bud:35,open:.3,on:1},
 {d:'M424.7 219.5C430.7 195.3 427.8 171.7 415.9 148.8',bud:32,on:1,bract:-1},
 {d:'M348.7 368.5C337.6 355.2 333.3 344.7 335.8 337.1',leaf:[337,253,15,7],on:0},
 {d:'M285 313.5C260.4 291.9 234 276.4 206.1 267.1',bud:30,on:0},
 {d:'M277.3 306.8C262 293.9 245.9 289.2 229 292.6',bud:28,on:0},
 {d:'M407.6 440.3C390.3 424.1 374 413.4 358.7 408.3',leaf:[267,419,16,8],on:0,bract:1}
],[{on:0,c:[332,42],r:37,deg:12},{on:1,c:[928,41],r:37,deg:-10}],
 [[1,.27,-1,.95],[0,.17,1,1],[1,.63,1,.7]])

export const questions=():Vine=>{
 const vine=compose(821,662,[
 {d:'M448 7C598 124.5 489.8 192 423.8 273.6C357.8 355.2 296.6 370.8 272.6 456C260.6 497.6 237.4 525.6 203 540',w:[1.8,.9],at:0,for:1.9},
 {d:'M423.8 273.6C360.2 390 438.2 496.8 569 519.6C699.8 542.4 665 565.2 675.8 585.6',w:[1.5,.8],at:.65,for:1.5}
],[
 {d:'M428.3 267.5C410.9 288.4 392.2 298 372.2 296.4',leaf:[298,311,15,8],on:0,bract:-1},
 {d:'M365.4 334C360.3 357.7 362.2 377.2 371 392.4',leaf:[395,459,14,-7],on:0},
 {d:'M316.7 379C311.3 381.5 304.2 381.2 295.4 378',on:0},
 {d:'M292 410.9C284.7 421 269.8 428 247.4 432',on:0,bract:1},
 {d:'M286.6 505.4C290.9 534.9 304.2 554.4 326.6 564',on:0},
 {d:'M274.1 451C271.5 483.1 281.4 506.8 303.8 522',bud:31,open:.3,on:0},
 {d:'M409.1 402C413.3 438.8 407.4 468 391.4 489.6',bud:32,open:.3,on:1},
 {d:'M428.2 438.7C433.3 467.8 433.8 490.4 429.8 506.4',on:1,bract:-1},
 {d:'M518.6 505.7C532.2 521.4 541 534.8 545 546',leaf:[583,602,14,8],on:1},
 {d:'M569 519.6C600.2 522.8 621.8 515.2 633.8 496.8',leaf:[684,447,15,-8],on:1,bract:-1},
 {d:'M635 534C655.8 534 673.4 528.8 687.8 518.4',on:1},
 {d:'M668 553C684 562 706 562 726 552',bud:27,on:1}
],[],[[0,.2,-1,1]],1,true)
 // One flower for each question, in the order of the list.
 const flowers:[Kind,number,number,number,number,number][]=[
  ['daisy',201,541,43,-113,1.6],['cosmos',676,587,46,152,1.9],['peony',246.5,432,29,-100,1.3],['cosmos',688.5,518,31,54,1.8],
  ['daisy',429.8,507,29,184,1.6],['cup',327,564,33,113,1.5],['peony',294.5,377.7,25,-108,1.1]
 ]
 vine.heads=flowers.map(([kind,x,y,r,deg,at],i)=>({...head(kind,[x,y],r,deg,i+2),at}))
 return vine
}

export const guest=()=>compose(448,96,[
 {d:'M2 83C30 71 58 58 90 58C142 58 164 91 216 91C262 91 280 77 322 78C356 78 376 62 390 37',w:[1.4,.8],at:0,for:1.6}
],[
 {d:'M112 61C121 64 127 66 131 63',leaf:[196,22,12,-6],on:0},
 {d:'M252 85.5C260 84 267 82 272 77',leaf:[339,36,12,-6],on:0},
 {d:'M377 57C392 52 405 58 419 47',bud:20,on:0},
 {d:'M383 48C387 43 389 39 391 34',bud:35,open:.3,on:0}
],[],[[0,.42,-1,.6]],.5)

export const garden=()=>compose(409,132,[
 {d:'M3 128.5C45 130 70 121 101 110C135 98 152 91 181 91C236 91 302 98 352 62',w:[1.4,.9],at:0,for:1.6}
],[
 {d:'M88 114C95 112 99 110 103 106',leaf:[157,53,13,-7],on:0},
 {d:'M172 91C183 91 190 93 197 97',leaf:[267,127,12,7],on:0},
 {d:'M186 91C228 93 254 82 264 56',bud:33,open:.3,on:0,bract:-1}
],[{on:0,c:[370,39],r:37,deg:10}],[[0,.36,-1,.55]],.5)
