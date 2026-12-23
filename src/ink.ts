// Small vector toolkit. Every drawing on the tablet is built from Parts, so one
// timeline can draw it, stop anywhere and run it backwards.
export type Pt=[number,number]
export type Tone='ink'|'fine'|'soft'|'solid'|'accent'|'wash'|'node'|'white'|'glow'|'casing'|'cream'
export type Stroke={d:string;tone:Tone;w?:number;open?:boolean}
export type Part={
 strokes:Stroke[]
 // draw: stroke-dashoffset. grow: unfold from x,y. fade: opacity only.
 mode:'draw'|'grow'|'fade'
 from:number;to:number
 x?:number;y?:number;turn?:number
 len?:number
 clip?:string
 text?:{x:number;y:number;value:string;size:number;rotate?:number;italic?:boolean;tone?:Tone;anchor?:'start'|'middle'|'end'}
}
export type Matrix=[number,number,number,number,number,number]

export const range=(n:number)=>Array.from({length:n},(_,i)=>i)
export const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
const f=(n:number)=>String(Math.round(n*10)/10)

// Fixed seeds keep the drawing identical on every visit and in the SVG export.
export function random(seed:number){
 let s=seed*7919+13
 return (min=0,max=1)=>{
  s=(s+0x6d2b79f5)|0
  let t=Math.imul(s^(s>>>15),1|s)
  t=(t+Math.imul(t^(t>>>7),61|t))^t
  return min+((t^(t>>>14))>>>0)/4294967296*(max-min)
 }
}
export type Rnd=ReturnType<typeof random>

export const place=(x:number,y:number,scale=1,deg=0,flip=1):Matrix=>{
 const r=deg*Math.PI/180,c=Math.cos(r)*scale,s=Math.sin(r)*scale
 return [c*flip,s*flip,-s,c,x,y]
}
export const apply=(m:Matrix,[x,y]:Pt):Pt=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]
export const times=(m:Matrix,n:Matrix):Matrix=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],...apply(m,[n[4],n[5]])]

// Collects subpaths in page coordinates and remembers the longest one, which is
// the dash length needed to draw them all at the same time.
export class Pen{
 d='';len=0;private run=0;private at:Pt=[0,0];private first:Pt=[0,0]
 constructor(public m:Matrix=[1,0,0,1,0,0]){}
 private go(p:Pt){
  const q=apply(this.m,p)
  this.run+=Math.hypot(q[0]-this.at[0],q[1]-this.at[1])
  this.len=Math.max(this.len,this.run);this.at=q
  return f(q[0])+' '+f(q[1])
 }
 M(x:number,y:number){this.at=this.first=apply(this.m,[x,y]);this.run=0;this.d+='M'+f(this.at[0])+' '+f(this.at[1]);return this}
 L(x:number,y:number){this.d+='L'+this.go([x,y]);return this}
 Q(a:number,b:number,x:number,y:number){this.d+='Q'+this.go([a,b])+' '+this.go([x,y]);return this}
 C(a:number,b:number,c:number,e:number,x:number,y:number){this.d+='C'+this.go([a,b])+' '+this.go([c,e])+' '+this.go([x,y]);return this}
 Z(){this.run+=Math.hypot(this.first[0]-this.at[0],this.first[1]-this.at[1]);this.len=Math.max(this.len,this.run);this.d+='Z';return this}
 poly(points:Pt[],close=false){points.forEach((p,i)=>i?this.L(...p):this.M(...p));return close?this.Z():this}
 // Quadratic curve through the midpoints of the given points.
 smooth(points:Pt[],close=false){
  const n=points.length,mid=(a:Pt,b:Pt):Pt=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
  if(close){
   this.M(...mid(points[n-1],points[0]))
   points.forEach((p,i)=>this.Q(...p,...mid(p,points[(i+1)%n])))
   return this.Z()
  }
  this.M(...points[0])
  for(let i=1;i<n-1;i++)this.Q(...points[i],...(i===n-2?points[n-1]:mid(points[i],points[i+1])))
  if(n===2)this.L(...points[1])
  return this
 }
 oval(x:number,y:number,rx:number,ry=rx,deg=0){
  const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r)
  const p=(a:number,b:number):Pt=>[x+a*rx*c-b*ry*s,y+a*rx*s+b*ry*c],k=.5523
  this.M(...p(1,0))
  for(const [a,b,c1,d1,e,g] of [[1,k,k,1,0,1],[-k,1,-1,k,-1,0],[-1,-k,-k,-1,0,-1],[k,-1,1,-k,1,0]])this.C(...p(a,b),...p(c1,d1),...p(e,g))
  return this.Z()
 }
}

// Bézier axis for stems and leaves.
export type Axis=[Pt,Pt,Pt]
export const at=([a,b,c]:Axis,t:number):Pt=>[(1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1]]
export const normal=([a,b,c]:Axis,t:number):Pt=>{
 const x=(1-t)*(b[0]-a[0])+t*(c[0]-b[0]),y=(1-t)*(b[1]-a[1])+t*(c[1]-b[1]),l=Math.hypot(x,y)||1
 return [-y/l,x/l]
}
// Heading in degrees, 0 is straight up.
export const heading=(axis:Axis,t:number)=>{const [x,y]=normal(axis,t);return Math.atan2(y,x)*180/Math.PI}
export const offset=(axis:Axis,t:number,by:number):Pt=>{const p=at(axis,t),n=normal(axis,t);return [p[0]+n[0]*by,p[1]+n[1]*by]}
export const toward=([x,y]:Pt,deg:number,by:number):Pt=>[x+Math.sin(deg*Math.PI/180)*by,y-Math.cos(deg*Math.PI/180)*by]

export function flatten(d:string,steps=10):Pt[]{
 const out:Pt[]=[],tokens=d.match(/[MLQCZ]|-?[\d.]+/g)!
 let i=0,cmd='',p:Pt=[0,0]
 const num=()=>Number(tokens[i++]),pair=():Pt=>[num(),num()]
 while(i<tokens.length){
  if(/[A-Z]/.test(tokens[i]))cmd=tokens[i++]
  if(cmd==='Z')continue
  if(cmd==='M'||cmd==='L'){p=pair();out.push(p);cmd=cmd==='M'?'L':cmd;continue}
  const a=pair(),b=cmd==='C'?pair():null,e=pair()
  for(let s=1;s<=steps;s++){
   const t=s/steps,u=1-t
   out.push(b?[u*u*u*p[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t*t*t*e[0],u*u*u*p[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t*t*t*e[1]]
    :[u*u*p[0]+2*u*t*a[0]+t*t*e[0],u*u*p[1]+2*u*t*a[1]+t*t*e[1]])
  }
  p=e
 }
 return out
}
export function inside([x,y]:Pt,poly:Pt[]){
 let hit=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j]
  if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export const part=(mode:Part['mode'],from:number,dur:number,strokes:[Pen|string,Tone,number?,boolean?][],origin?:Pt,turn=0):Part=>({
 mode,from,to:from+dur,x:origin?.[0],y:origin?.[1],turn,
 len:Math.ceil(Math.max(1,...strokes.map(([p])=>typeof p==='string'?0:p.len)))+1,
 strokes:strokes.map(([p,tone,w,open])=>({d:typeof p==='string'?p:p.d,tone,w,open})).filter(s=>s.d)
})
