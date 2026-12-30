import {Part,Pen,Pt,flatten,inside,lerp,part,place,random,range} from './ink'
import * as plants from './botany'
import {bedStart,beds,crown,drawn,onSite,plot,sign,symbol,trace,tufts,type Trait} from './drawings'

// ---- Over the photo. Coordinates are the photo grid, 480 x 319. ----
// The far bed runs behind the tree, so its selection stops at both sides of the trunk.
const farBed=4,trunk='M0 0H271.7V319H0Z M276.9 0H480V319H276.9Z'
export const clips:{id:string;d:string;clip?:string}[]=[{id:'behind-trunk',d:trunk},...beds.map((d,i)=>({id:'bed-'+i,d,clip:i===farBed?'behind-trunk':undefined}))]
// The measuring scene selects one border only: the one along the house.
const plotPath=beds[0]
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
 const t=bedStart(i),back=i===farBed?'behind-trunk':undefined,behind=(p:Part):Part=>back&&!p.clip?{...p,clip:back}:p,out=surface(d,'bed-'+i,t+.75).map(behind),lines=new Pen,poly=flatten(d,10)
 const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),small=i>2||i===0
 // Contour lines: flat on the level beds, arched over the mound behind the slide.
 const x0=Math.min(...xs),x1=Math.max(...xs),y1=Math.max(...ys),arch=i===2?46:i===1?-10:4
 for(let y=Math.min(...ys)-(i===1?12:0)+2,step=2;y<y1;y+=step,step*=1.1){
  let on=false
  for(let x=x0;x<=x1+1;x+=1){const u=(x-x0)/(x1-x0)*2-1,p:Pt=[x,y+arch*u*u],hit=inside(p,poly)&&x<=x1;if(hit&&!on)lines.M(...p);if(!hit&&on)lines.L(...p);else if(hit&&on&&Math.round(x-x0)%4===0)lines.L(...p);on=hit}
 }
 out.push(behind(part('draw',t+.8,.8,[[lines,'cream',.16]])),behind(outline(d,t,.75)))
 let last:Pt=[-99,-99]
 const points=flatten(d,2)
 points.forEach((p,j)=>{if(Math.hypot(p[0]-last[0],p[1]-last[1])<(small?11:17))return;if(j>points.length-3&&Math.hypot(p[0]-points[0][0],p[1]-points[0][1])<11)return;last=p;out.push(node(p,t-.05+j/points.length*.75,small?.85:1))})
 return out
})

export type Tag={x:number;y:number;text:string;rotate?:number;at:number;big?:boolean}
// The original photo has to be readable first, then the border gets selected.
const measureStart=1.2
export const tags:Tag[]=[{x:208,y:144,text:'2.1 m',at:measureStart+1},{x:157,y:166,text:'8.0 m',rotate:-32.1,at:measureStart+1.15},{x:186,y:164.5,text:'16.8 m²',at:measureStart+1.8,big:true}]
export const measureParts:Part[]=(()=>{
 const t=measureStart,grid=new Pen,dims=new Pen,ticks=new Pen
 for(const v of range(plot.long-1))grid.M(...onSite(0,v+1)).L(...onSite(plot.wide+.2,v+1))
 for(const u of [1,2])grid.M(...onSite(u,0)).L(...onSite(u,plot.long+.2))
 dims.M(190,144).L(198,144).M(226,144).L(218,144)
 // Long side: parallel to the edge, on the gravel next to it.
 const a=onSite(-.3,plot.long),b=onSite(-.3,0),q=(k:number):Pt=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k)]
 dims.M(...a).L(...q(.33)).M(...b).L(...q(.67))
 ticks.M(190,147).L(190,141).M(226,147).L(226,141).M(188.4,145.6).L(191.6,142.4).M(224.4,145.6).L(227.6,142.4)
 for(const p of [a,b])ticks.M(p[0]-3,p[1]).L(p[0]+3,p[1]).M(p[0]-.3,p[1]-2.3).L(p[0]+.3,p[1]+2.3)
 const nodes:Part[]=[];let last:Pt=[-99,-99]
 const points=flatten(plotPath,2)
 points.forEach((p,i)=>{if(Math.hypot(p[0]-last[0],p[1]-last[1])<11||i&&Math.hypot(p[0]-points[0][0],p[1]-points[0][1])<11)return;last=p;nodes.push(node(p,t+i/points.length*.8,.85))})
 return [...surface(plotPath,'plot',t+.8),{...part('draw',t+.45,.9,[[grid,'cream',.2]]),clip:'plot'},outline(plotPath,t,.9),
  part('draw',t+.65,.6,[[dims,'cream',.5]]),part('draw',t+.95,.3,[[ticks,'cream',.5]]),...nodes]
})()

// ---- Pictures inside the notes: 120 x 140, soil line at y = 128. ----
export type ArtName='lavender'|'allium'|'daisy'|'bistort'|'phlomis'|'seaHolly'|'gaura'|'pompon'|'grass'|'mixed'|'lawn'|'bedHouse'|'bedSlide'|'soil'
export const facts:Partial<Record<ArtName,[Trait|'size',string][]>>={
 lavender:[['sun','Full sun'],['height','50 cm']],allium:[['sun','Full sun'],['height','90 cm']],daisy:[['sun','Full sun'],['height','50 cm']],
 bistort:[['sun','Part shade'],['height','70 cm']],phlomis:[['sun','Full sun'],['height','90 cm']],seaHolly:[['sun','Full sun'],['height','70 cm']],
 gaura:[['sun','Full sun'],['height','90 cm']],pompon:[['sun','Full sun'],['height','60 cm']],grass:[['sun','Full sun'],['height','80 cm']],
 soil:[['size','16.8 m² to plant']]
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
 lawn:()=>{const pen=new Pen,r=random(6);for(const i of range(46)){const y=34+i*2.05,x=r(10,110),k=.5+i/46;for(const s of [-1,-.3,.4,1])pen.M(x+s*3*k,y).Q(x+s*4*k,y-6*k,x+s*7*k,y-11*k)}
  return [part('draw',0,1,[[pen,'ink',.7]])]},
 bedHouse:()=>fromBed(0,true),
 bedSlide:()=>fromBed(2,true),
 soil:()=>fromBed(0,true)
}
const made=new Map<ArtName,{parts:Part[]}>()
export const picture=(name:ArtName)=>{let p=made.get(name);if(!p){p={parts:plants.enlarge(art[name])};made.set(name,p)}return p}
export const factSign=(kind:Trait):Part=>sign(kind,10,10,true,0)
