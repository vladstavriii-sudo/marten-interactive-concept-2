// Use the same scroll frame as the planting sequence. Measure untransformed
// sections so reversing a gesture always restores the same composition.
export function closingMotion(shadow:HTMLElement|null,reduce:boolean){
 const paper=document.getElementById('pricing')!
 const pricing=paper.querySelector<HTMLElement>('.pricing')!
 const about=document.querySelector<HTMLElement>('.collection-sticky')!
 const garden=document.querySelector<HTMLElement>('.garden-stories')!
 const comparison=garden.querySelector<HTMLElement>('.comparison')!
 const reviews=garden.querySelector<HTMLElement>('.testimonials')!
 const track=reviews.parentElement!
 const cards=reviews.querySelectorAll<HTMLElement>('.closing-inner > .customer')
 const clamp=(v:number)=>Math.max(0,Math.min(1,v))
 const ease=(v:number)=>{const u=clamp(v);return u*u*(3-2*u)}
 const set=(el:HTMLElement,key:string,value:number,unit='')=>{
  const val=value.toFixed(4)+unit
  if(el.style.getPropertyValue(key)!==val)el.style.setProperty(key,val)
 }
 return (h:number)=>{
  const y=paper.getBoundingClientRect().top
  const g=garden.getBoundingClientRect().top
  const hold=g-y-pricing.getBoundingClientRect().height
  const {top:r,height:duration}=track.getBoundingClientRect()
  const enter=clamp(1-y/h),grow=clamp(1-g/h),quotes=clamp(1-r/h)
  // Keep the shadows legible over the purple and forest-green cloth.
  const dark=ease((3.7-y/h)/.9)
  if(shadow)set(shadow,'--canopy',.185+.13*(dark*(1-ease(enter))+ease(grow)))
  const photoFrame=ease((grow-.71)/.27)*(1-ease(quotes/.27))
  const settled=reduce ? g<h*.35 && r>h*.65 : g<=1 && r>=h-1
  if(settled!==comparison.hasAttribute('data-settled'))comparison.toggleAttribute('data-settled',settled)
  if(reduce)return Number(photoFrame>.5)
  const mobile=innerWidth<=800
  // Hold the outgoing background while its contents recede.
  const grain=ease((enter-.12)/.74)
  set(about,'--paper-lift',h*enter,'px')
  set(paper,'--grain',grain)
  set(paper,'--grain-reach',-65+168*grain,'%')
  if(shadow){
   set(shadow,'--sheet-line',104-108*enter,'%')
   set(shadow,'--sheet-light',.08+.92*ease((enter-.32)/.62))
  }
  set(about,'--depart',ease(enter/.84))
  set(paper,'--depart',ease(grow/.84))
  set(paper,'--heading-in',ease((enter-.15)/.4))
  set(paper,'--accent-in',ease((enter-.4)/.34))
  set(paper,'--tabs-in',ease((enter-.29)/.35))
  set(paper,'--guest-in',ease((enter-.36)/.49))
  set(paper,'--paid-in',ease((enter-.44)/.5))
  // Hold the last viewport of pricing through the spacer and the overlay.
  set(paper,'--cloth-lift',Math.min(h+hold,Math.max(0,h+hold-g)),'px')
  set(garden,'--window-in',ease((grow-.40)/.48))
  set(garden,'--invite-in',ease((grow-.67)/.31))
  // Use one reversible scroll timeline for the photo and the two title lines.
  set(garden,'--garden-exit',ease((quotes-.03)/.74))
  set(reviews,'--question',ease((quotes-.41)/.46))
  set(reviews,'--answer',ease((quotes-.50)/.45))
  // On narrow layouts the reviews extend beyond one viewport.
  const listTop=mobile?reviews.firstElementChild!.getBoundingClientRect().top:0
  const flow=clamp(-r/Math.max(1,duration-h))
  // Cancel the track's approach until sticky takes over. Only the cards travel vertically.
  set(reviews,'--title-offset',mobile?0:Math.min(h,Math.max(0,r)),'px')
  if(!mobile && r>h) return photoFrame
  // Art-directed positions: a staggered pair, a three-card cluster, then a central finish.
  const heights=mobile?[]:Array.from(cards,card=>card.offsetHeight)
  const tops=[0,(heights[0]??0)*.71]
  if(!mobile){
   tops[2]=heights[0]+38
   tops[3]=tops[1]+heights[1]+42
   tops[4]=tops[3]+heights[3]*.33
   tops[5]=tops[3]+heights[3]+32
   tops[6]=tops[4]+heights[4]+46
   tops[7]=Math.max(tops[5]+heights[5],tops[6]+heights[6])+36
  }
  const start=h*.76
  const end=h*.68-(tops[7]+heights[7]/2)
  cards.forEach((card,i)=>{
   if(mobile){
    set(card,'--appear',ease((1-(listTop+card.offsetTop)/h)/.32))
    return
   }
   // The title rests behind the cards. Stagger their crossing of the focal plane.
   const center=(tops[i]+heights[i]/2+start+(end-start)*flow)/h
   const distance=center<.32?ease((.32-center)/.30):ease((center-.87)/.30)
   set(card,'--travel',(center-.5)*h,'px')
   set(card,'--haze',distance*5,'px')
   const opacity=ease((quotes-.86)/.14)*(1-distance)
   set(card,'--appear',opacity)
   const hit=opacity>.5?'auto':'none'
   if(card.style.getPropertyValue('--review-hit')!==hit)card.style.setProperty('--review-hit',hit)
  })
  return photoFrame
 }
}
