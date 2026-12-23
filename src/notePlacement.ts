type Box={left:number;top:number;right:number;bottom:number}
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(v,max))

// Try the four sides of a pin, plus the edges of obstacles. Header and
// container clearance take priority over the tablet on narrow screens.
export function placeNote(x:number,y:number,w:number,h:number,width:number,height:number,
 inset:number,header:Box[],tablet:Box){
 const gap=45
 const xs=[x-width/2,x-gap-width,x+gap]
 const ys=[y-gap-height,y+gap,y-height/2]
 for(const r of [...header,tablet]){
  xs.push(r.left-width-12,r.right+12)
  ys.push(r.top-height-12,r.bottom+12)
 }
 let best=Infinity, left=inset, top=inset
 for(const u of xs)for(const v of ys){
  const a=clamp(u,inset,w-inset-width), b=clamp(v,inset,h-inset-height)
  const dx=clamp(x,a,a+width)-x,dy=clamp(y,b,b+height)-y
  const dist=Math.hypot(dx,dy)
  const hits=(r:Box)=>a<r.right+10&&a+width>r.left-10&&b<r.bottom+10&&b+height>r.top-10
  const score=(header.some(hits)?1e6:0)+(dist<36?1e5:0)+(hits(tablet)?1e4:0)
    +Math.abs(dist-gap)+.24*Math.abs(a+width/2-x)+(dy<0?0:dy>0?12:26)
  if(score<best){best=score;left=a;top=b}
 }
 const dx=clamp(x,left+18,left+width-18)-x,dy=clamp(y,top+18,top+height-18)-y
 return {left,top,angle:Math.atan2(dy,dx)+Math.PI/2,length:Math.max(0,Math.hypot(dx,dy)-20)}
}
