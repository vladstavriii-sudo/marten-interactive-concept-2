import {Part,Pen,Pt,flatten,inside,lerp,part,place,random,range} from './ink'
import * as plants from './botany'
import {bedStart,beds,crown,drawn,sign,symbol,trace,tufts,type Trait} from './drawings'

// ---- Over the photo. Coordinates are the photo grid, 480 x 319. ----
export const clips=beds.map((d,i)=>({id:'bed-'+i,d}))
const plot:Pt[]=[[199,150],[291,150],[401,244],[90,244]]
const plotPath='M199 150 L291 150 L401 244 L90 244 Z'
clips.push({id:'plot',d:plotPath})

const surface=(d:string,clip:string,from:number):Part[]=>[
 {mode:'fade',from,to:from+.6,strokes:[{d,tone:'wash',w:.2}]},
 // Light gathers along the inside of the edge, the centre keeps the soil texture.
 {mode:'fade',from,to:from+.6,clip,strokes:[16,9,4].map(w=>({d,tone:'glow' as const,w}))}
]
const outline=(d:string,from:number,dur:number):Part=>{const p=drawn(d,'casing',from,dur,1.5);p.strokes.push({d,tone:'accent',w:.62,open:true});return p}
const node=(p:Pt,from:number,size=1):Part=>{
 const ring=new Pen,dot=new Pen;ring.oval(p[0],p[1],1.75*size);dot.oval(p[0],p[1],.75*size)
 return part('grow',from,.3,[[ring,'node',.5],[dot,'wash',1]],p)
}
export const areaParts:Part[]=beds.flatMap((d,i)=>{
 const t=bedStart(i),out=surface(d,'bed-'+i,t+.75),lines=new Pen,poly=flatten(d,10)
 const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),small=i>2||i===0
 // Contour lines: flat on the level beds, arched over the mound behind the slide.
 const x0=Math.min(...xs),x1=Math.max(...xs),y1=Math.max(...ys),arch=i===2?46:i===1?-10:4
 for(let y=Math.min(...ys)-(i===1?12:0)+2,step=2;y<y1;y+=step,step*=1.1){
  let on=false
  for(let x=x0;x<=x1+1;x+=1){const u=(x-x0)/(x1-x0)*2-1,p:Pt=[x,y+arch*u*u],hit=inside(p,poly)&&x<=x1;if(hit&&!on)lines.M(...p);if(!hit&&on)lines.L(...p);else if(hit&&on&&Math.round(x-x0)%4===0)lines.L(...p);on=hit}
 }
 out.push(part('draw',t+.8,.8,[[lines,'cream',.16]]),outline(d,t,.75))
 let last:Pt=[-99,-99]
 const points=flatten(d,2)
 points.forEach((p,j)=>{if(Math.hypot(p[0]-last[0],p[1]-last[1])<(small?11:17))return;if(j>points.length-3&&Math.hypot(p[0]-points[0][0],p[1]-points[0][1])<11)return;last=p;out.push(node(p,t-.05+j/points.length*.75,small?.85:1))})
 return out
})

// Projects metres on the ground onto the photo.
const ground=(u:number,v:number):Pt=>{
 const [a,b,c,d]=plot,top=b[0]-a[0],low=c[0]-d[0],k=top/low
 // v runs 0 (house end) to 8 m (viewer); w is the perspective divisor.
 const s=v/8,w=lerp(1,k,s),t=(s*k)/w,y=lerp(a[1],d[1],t)
 return [lerp(lerp(a[0],d[0],t),lerp(b[0],c[0],t),u/2.5),y]
}
export type Tag={x:number;y:number;text:string;rotate?:number;at:number;big?:boolean}
export const tags:Tag[]=[{x:236,y:140,text:'2.5 m',at:1.15},{x:133,y:192,text:'8.0 m',rotate:-40.8,at:1.3},{x:245,y:187,text:'20 m²',at:2,big:true}]
export const measureParts:Part[]=(()=>{
 const grid=new Pen,dims=new Pen,ticks=new Pen
 for(const v of range(7))grid.M(...ground(0,v+1)).L(...ground(2.5,v+1))
 for(const u of [.5,1,1.5,2])grid.M(...ground(u,0)).L(...ground(u,8))
 dims.M(199,140).L(224,140).M(291,140).L(248,140)
 // Long side: parallel to the edge, a little outside it.
 const a:Pt=[190,143.5],b:Pt=[80,237.5],q=(t:number):Pt=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]
 dims.M(...a).L(...q(.42)).M(...b).L(...q(.61))
 ticks.M(199,146).L(199,137).M(291,146).L(291,137).M(197,142).L(201,138).M(289,142).L(293,138)
 ticks.M(196,148).L(187.5,141).M(87,242.5).L(77,234.5).M(190,146.5).L(190,140.5).M(80,240.5).L(80,234.5)
 return [...surface(plotPath,'plot',.9),part('draw',.55,.9,[[grid,'cream',.2]]),outline(plotPath,.1,.9),
  part('draw',.75,.6,[[dims,'cream',.5]]),part('draw',1.05,.3,[[ticks,'cream',.5]]),...plot.map((p,i)=>node(p,.1+i*.2,1.1))]
})()

// ---- Pictures inside the notes: 120 x 140, soil line at y = 128. ----
export type ArtName='lavender'|'allium'|'daisy'|'bistort'|'phlomis'|'seaHolly'|'gaura'|'pompon'|'grass'|'mixed'|'tree'|'lawn'|'bedHouse'|'bedSlide'|'terrace'|'boundary'|'soil'
export const facts:Partial<Record<ArtName,[Trait|'size',string][]>>={
 lavender:[['sun','Full sun'],['height','50 cm']],allium:[['sun','Full sun'],['height','90 cm']],daisy:[['sun','Full sun'],['height','50 cm']],
 bistort:[['sun','Part shade'],['height','70 cm']],phlomis:[['sun','Full sun'],['height','90 cm']],seaHolly:[['sun','Full sun'],['height','70 cm']],
 gaura:[['sun','Full sun'],['height','90 cm']],pompon:[['sun','Full sun'],['height','60 cm']],grass:[['sun','Full sun'],['height','80 cm']],
 terrace:[['size','8.0 m long']],boundary:[['size','2.5 m wide']],soil:[['size','20 m² to plant']]
}
const soilLine=():Part=>{const pen=new Pen;for(const [x,y,w] of [[60,129,38],[36,131.5,16],[82,132,18],[58,134,14]])pen.M(x-w,y).L(x+w,y);return part('draw',0,.4,[[pen,'soft',.6]])}
const fromBed=(i:number,planted:boolean):Part[]=>{
 const p=flatten(beds[i]),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0
 const sx=104/w,sy=Math.min(104/h,sx*1.5),d=trace(beds[i],[sx,0,0,sy,8-x0*sx,70-(y0+h/2)*sy]),poly=flatten(d,8),r=random(i+3),out:Part[]=[]
 out.push({mode:'fade',from:.7,to:1.1,strokes:[{d,tone:'wash',w:.18}]})
 const set:[number,number,number][]=[]
 if(planted)for(const rad of [15,13,11,9,9,7,7,6,6,5,5,5])for(let k=0;k<200;k++){const q:Pt=[r(8,112),r(18,122)];if(range(8).every(a=>inside([q[0]+Math.cos(a*.785)*rad,q[1]+Math.sin(a*.785)*rad],poly))&&set.every(c=>Math.hypot(c[0]-q[0],c[1]-q[1])>c[2]+rad)){set.push([...q,rad]);break}}
 set.forEach((c,k)=>out.push(symbol(...c,k%5,.8+k*.05,k)))
 out.push(drawn(d,'accent',.1,.9,1.6))
 let last:Pt=[-99,-99];for(const q of flatten(d,2)){if(Math.hypot(q[0]-last[0],q[1]-last[1])<19)continue;last=q;const c=new Pen;c.oval(...q,3);out.push(part('grow',.4,.4,[[c,'node',1.2]],q))}
 return out
}
// Atlas plants are drawn smaller here, so their lines get thinner too.
const light=(parts:Part[])=>parts.map(p=>({...p,strokes:p.strokes.map(s=>({...s,w:s.tone==='white'?s.w:(s.w??(s.tone==='fine'?.5:1))*.68}))}))
const art:Record<ArtName,()=>Part[]>={
 lavender:()=>[soilLine(),...light(plants.lavender(place(60,128,.72),0,{roots:false}))],
 allium:()=>[soilLine(),...light(plants.allium(place(56,128,.6),0,{roots:false}))],
 daisy:()=>[soilLine(),...light(plants.daisy(place(60,128,.7),0,{roots:false}))],
 bistort:()=>[soilLine(),...plants.bistort(place(60,128,1.12),random(5),.1,false)],
 phlomis:()=>[soilLine(),...plants.phlomis(place(60,128,.92),random(8),.1,false)],
 seaHolly:()=>[soilLine(),...plants.seaHolly(place(60,128,1.14),random(4),.1,false)],
 gaura:()=>[soilLine(),...plants.gaura(place(60,128,.92),random(9),.1,false)],
 pompon:()=>[soilLine(),...plants.pompon(place(60,128,.98),random(3),.1,false)],
 grass:()=>[soilLine(),...plants.fountain(place(60,128,.9),random(6),.1,false)],
 mixed:()=>[soilLine(),...plants.fountain(place(76,122,.78),random(2),0,false),...plants.lavenderBush(place(34,126,.84),random(3),.2,false),...plants.foliage(place(74,129,.9),random(7),.4,false)],
 tree:()=>{const a=new Pen,b=new Pen,c=new Pen;b.M(57,128).Q(58.5,96,57,66).M(63,128).Q(61.5,96,63,66).M(58,84).Q(48,74,44,62).M(62,80).Q(72,70,77,58).M(60,70).L(60,40)
  for(const i of range(12))c.M(60,124-i*4.6).L(62,122-i*4.6)
  crown(a,60,50,40,34,12,13);tufts(c,60,50,38,31,5,34);return [soilLine(),part('draw',0,.8,[[a,'ink',1.1]]),part('draw',.3,.6,[[b,'ink',1]]),part('draw',.6,.6,[[c,'fine',.6]])]},
 lawn:()=>{const pen=new Pen,r=random(6);for(const i of range(46)){const y=34+i*2.05,x=r(10,110),k=.5+i/46;for(const s of [-1,-.3,.4,1])pen.M(x+s*3*k,y).Q(x+s*4*k,y-6*k,x+s*7*k,y-11*k)}
  return [part('draw',0,1,[[pen,'ink',.7]])]},
 bedHouse:()=>fromBed(0,true),
 bedSlide:()=>fromBed(2,true),
 terrace:()=>{const a=new Pen,h=new Pen,o=new Pen,t=new Pen
  for(const i of range(9))a.M(4,16+i*13).L(56,16+i*13)
  for(const i of range(8))for(const j of range(3))if(8+j*20+i%2*10<56)a.M(8+j*20+i%2*10,16+i*13).L(8+j*20+i%2*10,29+i*13)
  for(const i of range(60))h.M(70+(i*37)%44,20+(i*53)%100).L(73+(i*37)%44,19+(i*53)%100)
  o.M(60,10).L(60,126);t.M(54,10).L(66,10).M(54,126).L(66,126).M(56,14).L(64,6).M(56,130).L(64,122)
  return [part('draw',0,.7,[[a,'ink',.8]]),part('fade',.4,.5,[[h,'soft',.9]]),part('draw',.5,.7,[[o,'accent',1.8]]),part('draw',1,.3,[[t,'accent',1.6]])]},
 boundary:()=>{const o=new Pen,shrubs=[0,2,1,3].map((i,k)=>{const a=new Pen,h=new Pen;crown(a,20+i*27,66+(i%2)*6,17,30,i+2,9);tufts(h,20+i*27,68+(i%2)*6,12,23,i+5,12);return part('grow',k*.12,.6,[[a,'ink',1],[h,'fine',.6]],[20+i*27,98])})
  o.M(8,116).L(112,116).M(8,109).L(8,123).M(112,109).L(112,123).M(4,120).L(12,112).M(108,120).L(116,112)
  return [...shrubs,part('draw',.6,.6,[[o,'accent',1.6]])]},
 soil:()=>{const e=new Pen,g=new Pen;e.poly([[36,8],[84,8],[84,132],[36,132]],true);for(const i of range(7))g.M(36,23.5+i*15.5).L(84,23.5+i*15.5);g.M(60,8).L(60,132)
  const r=random(8);return [part('draw',0,.7,[[e,'accent',1.6]]),part('draw',.3,.5,[[g,'soft',.6]]),...range(16).map(i=>symbol(48+i%2*24+r(-3,3),16+Math.floor(i/2)*15.3,r(5.5,7.4),(i*3)%5,.5+i*.05,i))]}
}
const made=new Map<ArtName,{parts:Part[]}>()
export const picture=(name:ArtName)=>{let p=made.get(name);if(!p){p={parts:plants.enlarge(art[name])};made.set(name,p)}return p}
export const factSign=(kind:Trait):Part=>sign(kind,10,10,true,0)
