import {Matrix,Part,Pen,Pt,apply,flatten,inside,lerp,part,place,random,range,times,toward} from './ink'
import * as plants from './botany'
import type {Border} from './botany'

export const sheet={w:600,h:370}
// The garden sketch uses the photo grid (480 x 319), so the soil outlines on the
// tablet and on the photo are the same paths.
export const gardenView:Matrix=[1.24,0,0,1.24,2.4,-16]
// Every patch of open soil in the photo, traced along lawn, slide and hedge.
export const beds=[
 'M139 182 L190 150 C209 149 225 150 226 153 C213 157 191 160 214 168 C222 177 166 183 139 182Z',
 'M182 258 C176 240 184 224 204 214 C224 206 242 198 256 189 Q266 182 280 176 C268 185 254 197 246 210 C234 228 222 244 204 250 Q192 254 182 258Z',
 'M200 291 C232 280 260 254 287 216 C298 202 310 192 321 184 Q318 178 313 175 C344 171 372 178 392 191 C416 208 434 234 439 262 Q441 282 434 304 Q300 334 200 291Z',
 'M30 241 C36 226 58 213 84 209 C100 207 108 213 101 223 C88 236 56 249 30 241Z',
 'M280 150 C304 147 330 157 352 172 C334 177 304 173 290 165 C298 159 292 156 280 154Z'
]
// Nodes and outlines start at the same moment on the photo and on the tablet.
export const bedStart=(i:number)=>1.15+i*.28
export const trace=(d:string,m:Matrix)=>{
 let i=0,x=0
 return d.replace(/-?[\d.]+/g,n=>{if(i++%2===0){x=Number(n);return '\u0000'}const [a,b]=apply(m,[x,Number(n)]);return a.toFixed(1)+' '+b.toFixed(1)}).replace(/\u0000\s*/g,'')
}
const lengthOf=(d:string)=>flatten(d).reduce((n,p,i,a)=>i?n+Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1]):0,0)
export const drawn=(d:string,tone:Part['strokes'][0]['tone'],from:number,dur:number,w?:number):Part=>({mode:'draw',from,to:from+dur,len:Math.ceil(lengthOf(d)*1.03)+2,strokes:[{d,tone,w,open:tone!=='white'}]})

// ---- The garden, drawn from the photo ----
function slide(m:Matrix,from:number,mode:'draw'|'fade'):Part[]{
 const shape=new Pen(m),fine=new Pen(m)
 shape.M(281,174).Q(288,169,294,176).L(303,180).Q(311,173,320,184).C(306,193,297,203,287,215).C(270,236,255,254,232,267).C(214,276,199,280,197,293).L(181,298).L(166,287).L(165,271).C(170,262,192,256,204,249).C(230,236,238,220,250,204).C(262,189,275,184,281,174).Z()
 const rail=new Pen(m)
 rail.M(294,176).C(282,188,268,194,258,208).C(246,226,236,243,208,256).C(196,262,178,265,172,274)
 rail.M(303,180).C(290,188,281,198,272,210).C(258,230,246,248,222,260).C(204,268,189,271,184,281).L(181,298).M(165,271).Q(172,281,184,281)
 for(const i of range(17)){const t=i/16,x=lerp(306,206,t),y=lerp(187,274,t)+Math.sin(t*Math.PI)*8-3;fine.M(x,y).L(x+5,y+5.5)}
 for(const i of range(9)){const t=i/8,x=lerp(284,196,t),y=lerp(192,262,t)+Math.sin(t*Math.PI*2)*-5;fine.M(x,y).L(x-5,y+4)}
 return [part(mode,from,.8,[[shape,'ink'],[rail,'ink',.7,true],[fine,'fine']])]
}
export function crown(pen:Pen,x:number,y:number,rx:number,ry:number,seed:number,n=11){
 const r=random(seed);let last:Pt=[0,0]
 for(let i=0;i<=n;i++){
  const a=i/n*Math.PI*2-Math.PI/2,k=1+r(-.09,.09),p:Pt=[x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]
  if(!i)pen.M(...p);else{const mid=(a-Math.PI/n);pen.Q(x+Math.cos(mid)*rx*1.24,y+Math.sin(mid)*ry*1.24,...p)}
  last=p
 }
 return last
}
export function tufts(pen:Pen,x:number,y:number,rx:number,ry:number,seed:number,n:number){
 const r=random(seed)
 for(const i of range(n)){const a=i*2.4,k=Math.sqrt((i+.5)/n)*.86,px=x+Math.cos(a)*rx*k,py=y+Math.sin(a)*ry*k,s=r(2.2,3.8);pen.M(px-s,py).Q(px-s*.5,py+s,px,py).Q(px+s*.5,py+s,px+s,py)}
}
export function gardenSketch(m:Matrix,start=0,lite=false):Part[]{
 const out:Part[]=[]
 // House: roof, eave, front and long wall in the same perspective as the photo.
 const roof=new Pen(m),wall=new Pen(m),brick=new Pen(m),windows=new Pen(m),shade=new Pen(m)
 roof.M(56,72).L(116,86).L(188,101).L(162,76).L(150,66).M(56,76).L(116,90.5).L(186,104).M(56,72).L(56,76).M(188,101).L(186,104)
 if(!lite)for(const i of range(7)){const t=i/7;roof.M(lerp(66,184,t),lerp(74.4,99,t)).L(lerp(66,184,t)+lerp(4,-9,t),lerp(74.4,99,t)-lerp(7,11,t))}
 wall.M(80,82).L(80,183).L(118,184).L(118,91).M(118,184).L(180,149).L(180,103).M(80,166).L(118,166.5).L(180,144).M(56,183).L(80,183).M(56,96).L(74,97).L(74,176).L(56,175)
 for(const i of range(lite?8:21)){
  const y=94+i*(lite?9:3.4),off=i%2*5
  for(let x=82+off;x<114;x+=lite?14:10)brick.M(x,y).L(x+(lite?8:7),y+.1)
  if(!lite)for(const t of [.02,.1])if(y<164)brick.M(lerp(118,180,t),lerp(y,lerp(106,142,(y-94)/70),t)).L(lerp(118,180,t+.05),lerp(y,lerp(106,142,(y-94)/70),t+.05))
 }
 for(const i of range(lite?7:19)){const x=82+i*(lite?5.4:2);shade.M(x,182).L(x+3,168)}
 if(!lite)for(const i of range(15)){const t=i/15;shade.M(lerp(119,178,t),lerp(182,149,t)).L(lerp(119,178,t)+2,lerp(182,149,t)-lerp(12,4,t))}
 windows.M(124,101).L(153,106).L(153,158).L(124,168).Z().M(130,110).L(149,112).L(149,151).L(130,157).Z().M(157,108).L(161,108.6).L(161,157).L(157,159).Z().M(166,109).L(169,109.4).L(169,153).L(166,154.6).Z().M(173,110).L(176,110.4).L(176,149.6).L(173,151).Z()
 for(const i of range(lite?3:7))shade.M(131+i*(lite?6:2.7),134-i*2).L(136+i*(lite?6:2.7),122-i*2)
 out.push(part('draw',start,.8,[[wall,'ink',1]]),part('draw',start+.15,.7,[[roof,'ink',1.1]]),part('draw',start+.35,.6,[[windows,'ink',.8]]),part('draw',start+.5,.5,[[brick,'soft'],[shade,'soft']]))
 // Terrace, gravel strip, lawn.
 const ground=new Pen(m),grass=new Pen(m),r=random(5)
 ground.M(118,184).L(188,149).M(139,182).L(190,150).M(120,190).L(164,183).M(118,184).L(120,190).L(62,208).M(56,192).L(98,184).M(56,200).L(119,187).M(84,183).L(70,205).M(102,184).L(94,198).M(180,146).L(290,146)
 for(const i of range(lite?16:52)){
  const y=158+134*Math.pow(r(),.8),k=(y-120)/110,x=lerp(150,270,r())-(y-158)*.55
  if(x<44||beds.some(b=>inside([x,y],flatten(b,4))))continue
  grass.M(x,y).L(x-1.4*k,y-4*k).M(x+2*k,y).L(x+2.2*k,y-5.4*k).M(x+4*k,y).L(x+5.6*k,y-3.6*k)
 }
 out.push(part('draw',start+.45,.7,[[ground,'soft']]),part('draw',start+.9,.6,[[grass,'soft']]))
 // Trees, hedge and the long boundary on the right.
 const trees=new Pen(m),marks=new Pen(m),trunk=new Pen(m)
 crown(trees,245,124,11,17,3,9);crown(trees,205,129,15,9,4,9);trunk.M(244,141).L(244.4,149).M(246.6,141).L(246.6,149)
 tufts(marks,245,124,10,15,5,lite?5:12);tufts(marks,205,129,13,7,6,lite?4:9)
 trees.M(182,138).Q(187,132,192,136)
 trees.M(220,137).Q(225,129,231,135).M(258,135).Q(264,127,270,134)
 trees.M(281,132).Q(284,121,293,118).Q(299,106,311,110).Q(320,98,333,106).Q(343,99,352,110).Q(366,106,371,120).Q(386,118,390,134).Q(404,136,406,152).Q(420,158,420,174).Q(432,182,430,198)
 for(const [x,y,s] of [[300,128,7],[318,122,8],[338,126,9],[312,142,8],[334,146,9],[356,132,9],[354,156,10],[374,148,10],[378,172,10],[396,166,9],[404,186,9]].slice(0,lite?6:11))tufts(marks,x,y,s,s*.8,x,lite?3:6)
 trunk.M(273.6,96).L(273,181).M(277.6,96).L(278,180)
 if(!lite){for(const i of range(18))marks.M(275.6,98+i*4.5).L(277.8,100+i*4.5);crown(trees,276,86,33,11,8,13);tufts(marks,276,87,30,9,9,16)}
 out.push(part('draw',start+.4,.9,[[trees,'soft',.9],[marks,'soft']]),part('draw',start+.55,.5,[[trunk,'ink',.8]]))
 if(lite)for(const b of beds.slice(3))out.push(drawn(trace(b,m),'soft',start+.8,.5))
 return out
}

export type Pin={x:number;y:number;title:string;detail:string}
export type Layer={id:string;states:number[];parts:Part[]}
const soil=():Part=>{
 const pen=new Pen(gardenView),r=random(31)
 for(const b of beds){
  const poly=flatten(b,5),xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1])
  for(const i of range(b===beds[2]?120:34)){void i;const p:Pt=[r(Math.min(...xs),Math.max(...xs)),r(Math.min(...ys),Math.max(...ys))];if(p[1]<290&&inside(p,poly)){const k=(p[1]-120)/90;pen.M(...p).L(p[0]+2.6*k,p[1]-.8*k)}}
 }
 return part('fade',1.1,.5,[[pen,'soft']])
}
const contour=beds.map((b,i)=>drawn(trace(b,gardenView),'accent',bedStart(i),.75,1.7))

function selection():Part[]{
 const out:Part[]=[soil()]
 beds.forEach((b,i)=>{
  const d=trace(b,gardenView),points=flatten(d,2),t0=bedStart(i)-.05
  let last:Pt=[-99,-99]
  points.forEach((p,j)=>{
   if(Math.hypot(p[0]-last[0],p[1]-last[1])<13||j&&Math.hypot(p[0]-points[0][0],p[1]-points[0][1])<13)return
   last=p
   if(p[1]>sheet.h-6)return
   const dot=new Pen,ring=new Pen;ring.oval(...p,5.4);dot.oval(...p,3.3)
   out.push(part('grow',t0+j/points.length*.75,.28,[[ring,'node'],[dot,'accent',0]],p))
   out[out.length-1].strokes[1].tone='wash';out[out.length-1].strokes[1].w=1
  })
  const lines=new Pen,poly=flatten(d,8),xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1])
  // Hatch the inside of each area at a constant angle.
  for(let c=Math.min(...xs)-Math.max(...ys);c<Math.max(...xs);c+=9){
   let on=false
   for(let y=Math.max(...ys);y>=Math.min(...ys);y-=2){const p:Pt=[c+y,y],hit=inside(p,poly);if(hit&&!on)lines.M(...p);if(!hit&&on)lines.L(...p);on=hit}
  }
  const fill:Part={mode:'fade',from:t0+.8,to:t0+1.35,strokes:[{d,tone:'wash',w:.24}]}
  out.unshift(fill)
  out.push({...part('draw',t0+.9,.6,[[lines,'accent',.45]])})
 })
 return out
}

// ---- Four borders in the same beds ----
type Mix={front:Border[];middle:Border[];back:Border[];left:Border[];size:number}
const {bistort,phlomis,seaHolly,gaura,pompon,drumstick,lavenderBush,daisies,catmintMound,fountain,foliage,fern}=plants
const mixes:Mix[]=[
 {front:[bistort,bistort,bistort,seaHolly],middle:[seaHolly],back:[phlomis],left:[bistort,seaHolly],size:.98},
 {front:[catmintMound],middle:[pompon],back:[gaura],left:[catmintMound,pompon],size:1},
 {front:[daisies,lavenderBush,lavenderBush],middle:[daisies,lavenderBush],back:[drumstick,daisies],left:[lavenderBush,lavenderBush],size:1},
 {front:[foliage,fern],middle:[fountain,foliage],back:[fountain,fern],left:[fountain,foliage],size:1}
]
function border(v:number):Part[]{
 const mix=mixes[v],r=random(60+v),out:Part[]=[]
 const put=(list:Border[],p:Pt,i:number,far:boolean,from:number,scale=1)=>{
  const [x,y]=apply(gardenView,p),k=(p[1]-112)/178*mix.size*scale
  out.push(...list[i%list.length](place(x,y,k,0,i%2?-1:1),r,from,far))
 }
 // Far beds stay lighter, as in an engraving with depth.
 ;([[274,153],[290,156],[306,163],[322,168],[338,173]] as Pt[]).forEach((p,i)=>put([mix.back[0],mix.middle[0]],p,i,true,.1+i*.05,1.25))
 ;([[192,153],[208,153],[178,162],[200,163],[160,174],[182,175],[202,175]] as Pt[]).forEach((p,i)=>put(i<2?mix.back:i<4?mix.middle:mix.front,p,i,true,.15+i*.05,1))
 ;([[82,214],[62,222],[94,220],[48,234],[78,233]] as Pt[]).forEach((p,i)=>put(i<2?mix.back:mix.front,p,i,true,.3+i*.06,.95))
 ;([[256,192],[236,203],[214,214],[222,222],[194,228],[196,246]] as Pt[]).forEach((p,i)=>put(mix.left,p,i,false,.35+i*.055,.86))
 out.push(...slide(gardenView,0,'fade').map(p=>({...p,to:.01})))
 const rows:[number,number,number,number,Border[]][]=[
  [328,398,198,4,mix.back],[312,412,220,4,mix.back],[296,420,243,4,mix.middle],[266,420,268,5,mix.middle],[238,416,294,5,mix.front]
 ]
 let i=0
 for(const [a,b,y,n,list] of rows)for(const j of range(n)){
  const u=j/(n-1),x=lerp(a,b,u)+r(-4,4)
  put(list,[x,y+r(-3,3)+(y<200?Math.abs(u-.45)*16:0)],i++,false,.45+(296-y)*-.004+.45+u*.35,list===mix.back?1.22:1)
 }
 return out
}

// ---- Scene 1: photo, plan, plants, one line ----
function story():Part[]{
 const out:Part[]=[]
 // A print of the garden.
 const card=place(104,216,1,-4),frame=new Pen(card),inner=new Pen(card),back=new Pen(card)
 frame.poly([[-86,-84],[86,-84],[86,88],[-86,88]],true)
 inner.poly([[-77,-75],[77,-75],[77,56],[-77,56]],true)
 back.M(-80,88).L(-79,93).L(92,93).L(91,-78).L(86,-79)
 out.push(part('draw',0,.7,[[frame,'ink',1.1]]),part('draw',.1,.6,[[inner,'ink',.8],[back,'soft']]))
 const mini=times(card,[.4,0,0,.4,-94.4,-101]) as Matrix
 for(const p of [...gardenSketch(mini,.2,true),...slide(mini,.7,'draw')])out.push({...p,clip:'print'})
 const bedLine=trace(beds[2],mini)
 // The plan of the same border.
 const ox=218,oy=132,pw=156,ph=156,plan=new Pen,marks=new Pen,hatch=new Pen
 plan.poly([[ox,oy],[ox+pw,oy],[ox+pw,oy+ph],[ox,oy+ph]],true)
 marks.M(ox,oy-13).L(ox+pw,oy-13).M(ox-4,oy-9).L(ox+4,oy-17).M(ox+pw-4,oy-9).L(ox+pw+4,oy-17).M(ox,oy-6).L(ox,oy-20).M(ox+pw,oy-6).L(ox+pw,oy-20)
 marks.M(ox+pw+13,oy).L(ox+pw+13,oy+ph).M(ox+pw+9,oy+4).L(ox+pw+17,oy-4).M(ox+pw+9,oy+ph+4).L(ox+pw+17,oy+ph-4)
 out.push(part('draw',1.2,.7,[[plan,'ink',1.1]]),part('draw',1.5,.5,[[marks,'soft']]))
 // Zones: house border on the left, curved bed on the right.
 const zoneA=`M${ox} ${oy} L${ox+66} ${oy} C${ox+64} ${oy+22} ${ox+34} ${oy+26} ${ox+40} ${oy+50} C${ox+44} ${oy+72} ${ox+18} ${oy+80} ${ox} ${oy+82} Z`
 const zoneB=`M${ox+30} ${oy+ph} C${ox+62} ${oy+138} ${ox+62} ${oy+92} ${ox+104} ${oy+60} Q${ox+136} ${oy+44} ${ox+pw} ${oy+70} L${ox+pw} ${oy+ph} Z`
 out.push(drawn(zoneA,'ink',1.7,.6,.9))
 out.push({mode:'fade',from:1.5,to:2,strokes:[{d:bedLine,tone:'wash',w:.2}]},{mode:'fade',from:2.4,to:2.9,strokes:[{d:zoneB,tone:'wash',w:.13}]})
 const r=random(77)
 for(const [z,radii] of [[zoneA,[13,11,9,8,8,6,6,6,5,5]],[zoneB,[17,15,13,11,11,9,9,8,7,7,6,6,6,5,5,5]]] as [string,number[]][]){
  const poly=flatten(z,8),set:[number,number,number][]=[]
  for(const rad of radii)for(let k=0;k<260;k++){
   const p:Pt=[r(ox,ox+pw),r(oy,oy+ph)]
   if(range(8).every(a=>inside(toward(p,a*45,rad),poly))&&set.every(([x,y,q])=>Math.hypot(x-p[0],y-p[1])>rad+q-1)){set.push([...p,rad]);break}
  }
  set.sort((a,b)=>a[0]-b[0]).forEach((c,i)=>out.push(symbol(...c,i%5,2+i*.035,i)))
 }
 for(let c=ox-oy-ph;c<ox+pw;c+=8){let on=false;const lawn=[...flatten(zoneA,8)],b=flatten(zoneB,8);for(let y=oy+ph;y>=oy;y-=2){const p:Pt=[c+y,y],hit=p[0]>ox&&p[0]<ox+pw&&!inside(p,lawn)&&!inside(p,b);if(hit&&!on)hatch.M(...p);if(!hit&&on)hatch.L(...p);on=hit}if(on)hatch.L(c+oy,oy)}
 out.push(part('draw',1.9,.7,[[hatch,'soft',.45]]))
 // The planting that comes out of it.
 out.push(...plants.lavender(place(446,300,.92,-7),2.5,{roots:false,stems:4}),...plants.allium(place(486,302,1.02,1),2.6,{roots:false}),...plants.daisy(place(533,300,.8,6),2.8,{roots:false}))
 // One line: traces the bed on the photo, the same curve on the plan, then roots the plants.
 const b=flatten(bedLine,6),near=b[0]
 const [ax,ay]=near
 const line=`M${ax.toFixed(1)} ${ay.toFixed(1)} ${bedLine.replace(/^M\S+ \S+/,'').replace(/Z$/,'')} C${ax+50} ${ay+34} ${ox-22} ${oy+ph+34} ${ox+30} ${oy+ph} ${zoneB.replace(/^M\S+ \S+/,'').replace(/L\S+ \S+ Z$/,'')} L${ox+pw} ${oy+ph} C${ox+pw+10} ${oy+ph+34} ${ox+pw+34} 304 414 304 Q490 296 574 304`
 const long=drawn(line,'accent',.9,2.5,2.2);out.push(long)
 for(const [x,y,t] of [[ax,ay,.85],[ox+30,oy+ph,1.9],[ox+pw,oy+ph,2.55],[574,304,3.3]]){const dot=new Pen;dot.oval(x,y,4.2);out.push(part('grow',t,.3,[[dot,'node']],[x,y]))}
 return out
}

// ---- Scene 3: plan symbols, seen from above ----
export function symbol(x:number,y:number,r:number,kind:number,from:number,seed:number):Part{
 const m=place(x,y,r,seed*47),ink=new Pen(m),fine=new Pen(m),wash=new Pen(m),o:Pt=[0,0]
 if(kind===0){ // shrub: scalloped crown with branches
  const n=r>14?13:9
  range(n+1).forEach(i=>{const a=i*360/n;if(!i)ink.M(...toward(o,a,.9));else ink.Q(...toward(o,a-180/n,1.16),...toward(o,a,.9))});ink.Z()
  for(const i of range(n)){const a=i*360/n;fine.M(...toward(o,a,.08)).L(...toward(o,a+4,.72));if(r>10)fine.M(...toward(o,a+2,.42)).L(...toward(o,a+17,.66)).M(...toward(o,a+2,.42)).L(...toward(o,a-14,.64))}
 }else if(kind===1){ // flowering perennial: petals
  for(const i of range(8)){const a=i*45;ink.M(...toward(o,a,.16)).Q(...toward(o,a-30,.74),...toward(o,a,.98)).Q(...toward(o,a+30,.74),...toward(o,a,.16)).Z();fine.M(...toward(o,a,.24)).L(...toward(o,a,.74))}
  ink.oval(0,0,.15)
 }else if(kind===2){ // ornamental grass: rays
  const n=r>10?18:14
  wash.oval(0,0,.96)
  for(const i of range(n)){const a=i*360/n;ink.M(...toward(o,a,.12)).Q(...toward(o,a+4,.5),...toward(o,a+(i%2?12:7),i%2?.96:.72))}
 }else if(kind===3){ // ground cover: circle, half hatched
  ink.oval(0,0,.96);fine.oval(0,0,.16)
  for(const i of range(7)){const c=-.06+i*.15,h=Math.sqrt(Math.max(0,.9-c*c));fine.M(c,-h).L(c,h)}
 }else{ // lavender: dotted ring with cross
  ink.oval(0,0,.96)
  for(const i of range(10))fine.oval(...toward(o,i*36,.62),.11)
  fine.M(-.24,0).L(.24,0).M(0,-.24).L(0,.24)
 }
 return part('grow',from,.5,[[wash,'white'],[ink,'ink',.85],[fine,'fine']],[x,y],-50)
}
const px=68,py=122,pw=500,ph=156
const planParts:Part[]=[]
const planPins:Pin[]=[]
function plan():Part[]{
 const out=planParts,m=pw/8
 const edge=new Pen,double=new Pen,grid=new Pen,paving=new Pen,dims=new Pen,ticks=new Pen
 edge.poly([[px,py],[px+pw,py],[px+pw,py+ph],[px,py+ph]],true)
 double.poly([[px-4,py-4],[px+pw+4,py-4],[px+pw+4,py+ph+4],[px-4,py+ph+4]],true)
 for(const i of range(7))grid.M(px+(i+1)*m,py).L(px+(i+1)*m,py+ph)
 for(const i of range(2))grid.M(px,py+(i+1)*m).L(px+pw,py+(i+1)*m)
 for(let x=px-4;x<px+pw+4;x+=7)paving.M(x,py+ph+12).L(x+7,py+ph+4)
 paving.M(px-4,py+ph+12).L(px+pw+4,py+ph+12)
 dims.M(px,py-30).L(px+pw/2-32,py-30).M(px+pw,py-30).L(px+pw/2+32,py-30).M(px-30,py).L(px-30,py+ph/2-28).M(px-30,py+ph).L(px-30,py+ph/2+28)
 ticks.M(px,py-8).L(px,py-38).M(px+pw,py-8).L(px+pw,py-38).M(px-5,py-25).L(px+5,py-35).M(px+pw-5,py-25).L(px+pw+5,py-35)
 ticks.M(px-8,py).L(px-38,py).M(px-8,py+ph).L(px-38,py+ph).M(px-35,py+5).L(px-25,py-5).M(px-35,py+ph+5).L(px-25,py+ph-5)
 out.push(part('draw',0,.8,[[edge,'ink',1.5]]),part('draw',.25,.7,[[double,'ink',.6]]),part('draw',.45,.6,[[grid,'soft',.5]]),part('draw',.6,.5,[[paving,'soft']]),
  part('draw',.75,.6,[[dims,'accent',1.2]]),part('draw',1.05,.3,[[ticks,'accent',1.2]]))
 const text=(value:string,x:number,y:number,from:number,size=19,rotate=0,anchor:'start'|'middle'|'end'='middle'):Part=>({mode:'fade',from,to:from+.35,strokes:[],text:{x,y,value,size,rotate,anchor}})
 out.push(text('8.0 m',px+pw/2,py-24,1.1),text('2.5 m',px-24,py+ph/2,1.2,19,-90))
 // Large structure plants first, then drifts of smaller groups.
 const r=random(91),set:{x:number;y:number;r:number;k:number}[]=[]
 const add=(x:number,y:number,rad:number,k:number)=>{
  if(x-rad<px+2||x+rad>px+pw-2||y-rad<py+2||y+rad>py+ph-2||set.some(c=>Math.hypot(c.x-x,c.y-y)<c.r+rad-.6))return false
  return set.push({x,y,r:rad,k})>0
 }
 for(const [x,y,rad] of [[.075,.27,29],[.33,.3,25],[.56,.68,30],[.79,.28,28],[.94,.72,23]])add(px+x*pw,py+y*ph,rad,0)
 // kind, radius, count, centre and size of the drift.
 for(const [k,rad,count,cx,cy,sx,sy] of [[2,16.5,7,.2,.62,.12,.4],[2,15.5,6,.66,.24,.1,.26],[1,12.5,9,.43,.62,.09,.4],[1,12,8,.87,.36,.11,.4],[4,9,16,.31,.86,.16,.14],[4,9,17,.74,.7,.12,.32],[4,8.5,9,.2,.14,.1,.14],[3,7,26,.47,.16,.1,.18],[3,7,22,.05,.75,.05,.3],[3,7,16,.92,.9,.08,.12],[3,5.4,60,.5,.5,.5,.5]]){
  let n=0
  for(let q=0;q<1200&&n<count;q++)if(add(px+(cx+r(-sx,sx))*pw,py+(cy+r(-sy,sy))*ph,rad+r(-.7,.7),k))n++
 }
 const fill=new Pen
 for(const i of range(260)){void i;const x=r(px+4,px+pw-4),y=r(py+4,py+ph-4);if(set.every(c=>Math.hypot(c.x-x,c.y-y)>c.r+1.6))fill.oval(x,y,.5)}
 set.forEach((c,i)=>out.push(symbol(c.x,c.y,c.r,c.k,1.3+(c.x-px)/pw*1.35+(c.r<8?.35:0),i)))
 out.push(part('fade',2.6,.5,[[fill,'soft']]))
 // Key: symbol and quantity, scale bar, area.
 const counts=[0,2,1,4,3].map(k=>[k,set.filter(c=>c.k===k).length])
 counts.forEach(([k,n],i)=>{const x=px+9+i*58;out.push(symbol(x,py+ph+44,10.5,k,2.2+i*.08,i),text('×'+n,x+16,py+ph+50,2.3+i*.08,16,0,'start'))})
 const bar=new Pen,dark=new Pen,bx=px+pw-m*2,by=py+ph+56
 bar.poly([[bx,by],[bx+2*m,by],[bx+2*m,by+5],[bx,by+5]],true).M(bx+m,by).L(bx+m,by+5)
 dark.poly([[bx,by],[bx+m/2,by],[bx+m/2,by+5],[bx,by+5]],true).poly([[bx+m,by],[bx+m*1.5,by],[bx+m*1.5,by+5],[bx+m,by+5]],true)
 out.push(part('fade',2.4,.4,[[bar,'ink',.8],[dark,'solid']]),text('20 m²',px+pw,py+ph+46,2.4,26,0,'end'))
 const near=(k:number,fx:number)=>set.filter(c=>c.k===k).sort((a,b)=>Math.abs(a.x-px-fx*pw)-Math.abs(b.x-px-fx*pw))[0]
 for(const [k,x,title,detail] of [[2,.2,'Grass group','Largest circles sit at the back for height'],[1,.45,'Flowering group','Five to nine plants per drift'],[4,.78,'Lavender edge','30 cm spacing along the path']] as [number,number,string,string][]){const c=near(k,x);planPins.push({x:c.x,y:c.y,title,detail})}
 return out
}

// ---- Scene 4: atlas plates ----
const ground=(from:number):Part=>{const pen=new Pen;for(const x of [104,300,496])for(const i of range(15)){const u=(i-7)/7,w=(1-Math.abs(u))*9+3;pen.M(x+u*56-w,PLATE+1+Math.abs(i%3-1)*3).L(x+u*56+w,PLATE+1+Math.abs(i%3-1)*3)}return part('draw',from,.5,[[pen,'soft']])}
const PLATE=270
const label=(value:string,x:number,from:number):Part=>({mode:'fade',from,to:from+.4,strokes:[],text:{x,y:330,value,size:21}})
// Traits under each name: light, colour, height. Same three signs become the filter.
export type Trait='sun'|'colour'|'height'
export function sign(kind:Trait,x:number,y:number,on:boolean,from:number,ring=false):Part{
 const ink=new Pen,solid=new Pen,edge=new Pen
 if(kind==='sun'){ink.oval(x,y,3.4);for(const i of range(8))ink.M(...toward([x,y],i*45,5.4)).L(...toward([x,y],i*45,8))}
 if(kind==='colour'){const p=on?solid:ink;for(const i of range(5))p.oval(...toward([x,y],i*72,4.2),2.6,3.8,i*72)}
 if(kind==='height'){const top=on?-2.5:-8;ink.M(x-5,y+7).L(x+5,y+7).M(x,y+7).L(x,y+top).M(x-3,y+top+3).L(x,y+top).L(x+3,y+top+3);edge.M(x-6,y-5).L(x+6,y-5)}
 if(ring)edge.oval(x,y,12)
 return part('grow',from,.35,[[edge,'accent',1.3],[ink,'ink',1],[solid,'solid']],[x,y])
}
const traits=(x:number,from:number,purple:boolean,low:boolean):Part[]=>[sign('sun',x-24,351,true,from),sign('colour',x,351,purple,from+.08),sign('height',x+24,351,low,from+.16)]
function criteria():Part[]{
 const out:Part[]=[],line=new Pen,rule=new Pen,ticks=new Pen,top=101
 // Height limit: allium crossed it, these three stay under.
 line.M(26,top).L(574,top);rule.M(26,PLATE).L(26,top).M(21,top+5).L(31,top-5).M(21,PLATE+5).L(31,PLATE-5)
 for(const i of range(5))ticks.M(26,PLATE-(i+1)*(PLATE-top)/6).L(i===2?36:32,PLATE-(i+1)*(PLATE-top)/6)
 out.push(part('draw',.1,.8,[[line,'accent',1.4]]),part('draw',.1,.7,[[rule,'accent',1.2],[ticks,'accent',.9]]))
 for(const [i,[k,value,x]] of ([['sun','Full sun',62],['colour','Purple',262],['height','Under 60 cm',428]] as [Trait,string,number][]).entries())
  out.push(sign(k,x,83,true,.35+i*.2,true),{mode:'fade',from:.45+i*.2,to:.8+i*.2,strokes:[],text:{x:x+19,y:89,value,size:18,anchor:'start'}})
 return out
}
let cache:Layer[]|undefined
// Built once, on first use.
export function layers():Layer[]{
 return cache??=[
  {id:'story',states:[0],parts:story()},
  {id:'garden',states:[1,2,3,4,5],parts:[...gardenSketch(gardenView),...slide(gardenView,.9,'draw')]},
  {id:'select',states:[1],parts:selection()},
  {id:'contour',states:[1,2,3,4,5],parts:contour},
  ...range(4).map(i=>({id:'design-'+(i+1),states:[i+2],parts:border(i)})),
  {id:'plan',states:[6],parts:plan()},
  {id:'plate',states:[7,8],parts:[ground(0),...plants.lavender(place(104,PLATE,.98),0),label('Lavender',104,.7),...traits(104,.85,true,true)]},
  {id:'plate-a',states:[7],parts:[...plants.allium(place(300,PLATE-9,.93),.2),...plants.daisy(place(496,PLATE,1.04),.4),label('Allium',300,.9),...traits(300,1.05,true,false),label('Daisy',496,1.1),...traits(496,1.25,false,true)]},
  {id:'plate-b',states:[8],parts:[...criteria(),...plants.catmint(place(300,PLATE,1.02),.7),...plants.salvia(place(496,PLATE,1),.95),label('Catmint',300,1.3),...traits(300,1.45,true,true),label('Salvia',496,1.5),...traits(496,1.65,true,true)]}
 ]
}
export function pins(index:number):Pin[]{
 layers()
 const lavender={x:104,y:204,title:'Lavender',detail:'Full sun · purple · 50 cm'}
 const v=(x:number,y:number,title:string,detail:string):Pin=>{const p=apply(gardenView,[x,y]);return {x:p[0],y:p[1],title,detail}}
 return [
  [],[],
  [v(362,170,'Yellow phlomis','Tiered flowers · tall back row'),v(276,262,'Pink bistort','Slender spikes · front of border')],
  [v(350,215,'Pink allium','Round heads · 60 cm'),v(392,176,'White gaura','Airy stems · moves in the wind')],
  [v(371,172,'Purple allium','Drumstick heads · repeat rhythm'),v(330,250,'Lavender','Low, fragrant edging')],
  [v(360,206,'Ornamental grass','Fine plumes · natural drift'),v(280,270,'Shade foliage','Broad leaves · ground cover')],
  planPins,
  [lavender,{x:300,y:178,title:'Allium',detail:'Full sun · purple · 90 cm'},{x:492,y:172,title:'Daisy',detail:'Full sun · white · 50 cm'}],
  [lavender,{x:301,y:190,title:'Catmint',detail:'Full sun · purple · 45 cm'},{x:496,y:204,title:'Salvia',detail:'Full sun · violet · 55 cm'}]
 ][index]
}
