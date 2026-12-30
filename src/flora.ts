import {Pen,Pt,place,random,range,toward} from './ink'
import {Spine,bract,bud,leaf,sketch,stem,twig,type Mark,type Piece,type Sprig} from './vines'

// Flower heads that open from a green bud. Every petal is drawn pointing up and
// turned into place by CSS, so a closed head is the same drawing, folded.
export type Kind='daisy'|'cosmos'|'peony'|'cup'|'umbel'
export type Petal={turn:number;row:number;marks:Mark[]}
export type Head={x:number;y:number;deg:number;squash:number;kind:Kind;petals:Petal[];core:Mark[];sepals:Mark[]}

const q=(l:number)=>(d:number,k:number):Pt=>toward([0,0],d,l*k)
function daisyPetal(l:number,w:number,r:ReturnType<typeof random>):Mark[]{
 const p=q(l),a=new Pen(),v=new Pen()
 a.M(...p(0,.12)).C(...p(-w*1.15,.42),...p(-w*1.1,.86),...p(-w*.5,.965)).Q(...p(-w*.3,1.01),...p(-w*.14,.955)).Q(...p(w*.06,1.045),...p(w*.24,.962)).Q(...p(w*.46,1),...p(w*.6,.94)).C(...p(w*1.12,.84),...p(w*1.15,.42),...p(0,.12)).Z()
 for(const [d,b,e] of [[-.45,.36,.84],[0,.3,.72],[.42,.34,.88]])v.M(...p(w*d*.7,b)).Q(...p(w*d*1.08,(b+e)/2),...p(w*d*.86,e*r(.93,1.03)))
 return [{d:a.d,tone:'petal',w:.8},{d:v.d,tone:'vein'}]
}
function cosmosPetal(l:number,w:number,r:ReturnType<typeof random>):Mark[]{
 const p=q(l),a=new Pen(),v=new Pen()
 a.M(...p(0,.08)).C(...p(-w*.5,.3),...p(-w*1.2,.56),...p(-w*.98,.84)).Q(...p(-w*.86,.98),...p(-w*.6,.93)).Q(...p(-w*.42,1.05),...p(-w*.18,.96)).Q(...p(w*.02,1.07),...p(w*.22,.965)).Q(...p(w*.46,1.04),...p(w*.63,.93)).Q(...p(w*.87,.97),...p(w*.98,.83)).C(...p(w*1.18,.55),...p(w*.5,.3),...p(0,.08)).Z()
 const n=l>30?9:6
 for(const i of range(n)){
  const d=(i/(n-1)*2-1)*.8,e=(i%2?.74:.9)*r(.93,1.03)-Math.abs(d)*.06
  v.M(...p(w*d*.6,.24+(i%2)*.08)).Q(...p(w*d*1.12,.55),...p(w*d*.98,e))
 }
 return [{d:a.d,tone:'petal',w:.8},{d:v.d,tone:'vein'}]
}
function peonyPetal(l:number,w:number,r:ReturnType<typeof random>):Mark[]{
 const p=q(l),a=new Pen(),v=new Pen()
 a.M(...p(0,.04)).C(...p(-w*.9,.3),...p(-w*1.3,.74),...p(-w*.78,.92)).C(...p(-w*.45,1.03),...p(-w*.14,1.02),...p(w*.04,.965)).C(...p(w*.2,1.03),...p(w*.5,1.02),...p(w*.8,.91)).C(...p(w*1.3,.72),...p(w*.9,.3),...p(0,.04)).Z()
 for(const i of range(7)){const d=(i/6*2-1)*.86;v.M(...p(w*d,.9-Math.abs(d)*.05)).Q(...p(w*d*1.02,.78),...p(w*d*.9,r(.58,.72)))}
 return [{d:a.d,tone:'petal',w:.85},{d:v.d,tone:'vein'}]
}
function seeds(R:number,n:number):Mark[]{
 const disc=new Pen(),dots=new Pen()
 disc.oval(0,0,R)
 for(const i of range(n))dots.oval(...toward([0,0],i*137.508,R*.88*Math.sqrt((i+.5)/n)),Math.max(.42,R*.075))
 return [{d:disc.d,tone:'core',w:.8},{d:dots.d,tone:'seed'}]
}
function stamens(R:number,r:ReturnType<typeof random>):Mark[]{
 const lines=new Pen(),tips=new Pen()
 for(const i of range(17)){const a=i*360/17+r(-6,6),k=R*r(.75,1.35);lines.M(...toward([0,0],a,R*.2)).L(...toward([0,0],a,k));tips.oval(...toward([0,0],a,k),Math.max(.5,R*.12))}
 return [...seeds(R*.62,14),{d:lines.d,tone:'vein'},{d:tips.d,tone:'seed'}]
}
function sepals(s:number):Mark[]{
 const m=place(0,s*.06,s/26,0),a=new Pen(m),b=new Pen(m)
 a.M(0,.8).C(-6.4,0,-8.4,-5,-6.9,-12.4).C(-5.6,-9.6,-4.6,-8.6,-3.6,-8).C(-2.6,-9.6,-1,-12,0,-14.4).C(1,-12,2.6,-9.6,3.6,-8).C(4.6,-8.6,5.6,-9.6,6.9,-12.4).C(8.4,-5,6.4,0,0,.8).Z()
 b.M(0,0).Q(-.4,-6,0,-12).M(-1.4,-.4).Q(-4.6,-4,-3.6,-8).M(1.4,-.4).Q(4.6,-4,3.6,-8)
 return [{d:a.d,tone:'leaf'},{d:a.d,tone:'line',w:.9},{d:b.d,tone:'fine',w:.6}]
}
export function head(kind:Kind,[x,y]:Pt,R:number,deg:number,seed=1):Head{
 const r=random(seed+40),petals:Petal[]=[]
 // Turns stay within half a circle either way, so the fan opens evenly.
 const ring=(n:number,row:number,l:number,shift:number,make:(l:number)=>Mark[])=>{
  const list=range(n).map(i=>({turn:(i+.5)*360/n-180+shift+r(-2.5,2.5),row,marks:make(l*r(.95,1.04))}))
  petals.push(...list.sort((a,b)=>Math.abs(b.turn)-Math.abs(a.turn)))
 }
 let core:Mark[]=[]
 if(kind==='daisy'){
  ring(13,0,R,0,l=>daisyPetal(l,12.5,r));ring(11,1,R*.88,9,l=>daisyPetal(l,12.5,r));core=seeds(R*.25,R>32?40:22)
 }else if(kind==='cosmos'){
  ring(8,0,R,0,l=>cosmosPetal(l,19.5,r));core=stamens(R*.22,r)
 }else if(kind==='peony'){
  ;[1,.82,.64,.46].forEach((k,row)=>ring([8,7,6,5][row],row,R*k,row*17,l=>peonyPetal(l,[30,33,36,42][row],r)))
  const a=new Pen();a.oval(0,0,R*.15);const b=new Pen()
  for(const i of range(5))b.M(...toward([0,0],i*72,R*.14)).Q(...toward([0,0],i*72+40,R*.13),...toward([0,0],i*72+62,R*.03))
  core=[{d:a.d,tone:'core',w:.8},{d:b.d,tone:'vein'}]
 }else if(kind==='cup'){
  for(const [turn,row] of [[-64,0],[64,0],[-36,1],[36,1],[0,2]])petals.push({turn:turn+r(-3,3),row,marks:cosmosPetal(R*(1-row*.05),21,r)})
 }else{
  const n=9
  for(const i of range(n)){
   const turn=(i/(n-1)*2-1)*62,l=R*(1.08-Math.abs(turn)/62*.12)*r(.92,1.04),ray=new Pen(),heads=new Pen(),eyes=new Pen()
   ray.M(0,0).Q(0,-l*.5,0,-l*.86)
   for(const [cx,cy] of [[-.13,-.9],[.13,-.92],[0,-1.03]])for(const k of range(5)){
    const p=toward([cx*R,cy*l],k*72+20,R*.058);heads.oval(p[0],p[1],R*.05)
   }
   for(const [cx,cy] of [[-.13,-.9],[.13,-.92],[0,-1.03]])eyes.oval(cx*R,cy*l,R*.018)
   petals.push({turn,row:0,marks:[{d:ray.d,tone:'line',w:.85},{d:heads.d,tone:'petal',w:.6},{d:eyes.d,tone:'seed'}]})
  }
 }
 return {x,y,deg,squash:kind==='cup'||kind==='umbel'?1:.92,kind,petals,core,sepals:kind==='umbel'?[]:sepals(R*.78)}
}

export type Plant={sprigs:Sprig[];heads:Head[]}
const size={daisy:33,cosmos:38,peony:37,cup:31,umbel:43}
// One free-standing plant. The soil is at 0,0 and up is negative.
export const plant=(kind:Kind,height:number,seed:number):Plant=>sketch(1,false,()=>{
 const r=random(seed),side=seed%2?1:-1,small=height<120
 const R=size[kind]*(small?.72:height<150?.86:1),tx=side*r(4,small?16:22)
 const axis=new Spine(`M0 0C${side*r(-3,3)} ${-height*.34} ${-side*r(5,13)} ${-height*.55} ${tx*.5} ${-height*.74}S${tx} ${-height*.93} ${tx} ${-height}`)
 const sprigs:Sprig[]=[],add=(p:Pt,sway:number,pieces:Piece[])=>sprigs.push({x:p[0],y:p[1],sway,pieces})
 const blade=(t:number,s:number,long:number,at:number)=>{
  const p=axis.at(t),a=toward(p,s*38,long*.34),tip=toward(a,s*r(46,62),long)
  const parts=[twig(new Spine(`M${p[0]} ${p[1]}Q${p[0]+s*2} ${p[1]-long*.2} ${a[0]} ${a[1]}`),at,1.1)]
  if(kind==='cosmos'||kind==='umbel'){
   // Divided foliage: a narrow tip with pairs of lobes below it.
   parts.push(leaf(a,tip,long*.1,s*3,at+.2,5))
   for(const [k,out] of [[.18,46],[.46,38]])for(const f of [-1,1]){
    const b:Pt=[a[0]+(tip[0]-a[0])*k,a[1]+(tip[1]-a[1])*k]
    parts.push(leaf(b,toward(b,s*52+f*out,long*(.52-k*.35)),long*.075,f*2,at+.3,4))
   }
  }else parts.push(leaf(a,tip,long*.2,s*long*.12,at+.2,small?5:7))
  add(p,s*1.6,parts)
 }
 blade(r(.16,.24),-side,small?27:43,.28)
 blade(r(.36,.46),side,small?23:38,.42)
 if(!small){
  const t=r(.48,.56),p=axis.at(t),b:Pt=[p[0]-side*r(35,42),p[1]-height*r(.13,.18)]
  const s=new Spine(`M${p[0]} ${p[1]}C${p[0]-side*4} ${p[1]-height*.05} ${b[0]} ${b[1]+height*.09} ${b[0]} ${b[1]}`)
  add(p,-side*2,[twig(s,.5,1.15),bract(p,s.dir(0)-side*40,9,.62),bud(b,s.dir(.97),23,.82)])
 }
 sprigs.push({x:0,y:0,sway:0,pieces:[stem(axis,1.25,.75,0,.95)]})
 return {sprigs,heads:[head(kind,axis.at(1),R,axis.dir(.98)+(kind==='cup'?side*14:side*8),seed)]}
})
