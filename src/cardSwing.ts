// Angular displacement about each peg. Track each attachment point independently.
export function createCardSwing() {
 const pins = [12, 10.5, 13.5, 11.5].map(frequency => ({frequency, angle:0, speed:0, kick:0, x:0}))
 let lastTime = -1
 const tick=(position:(i:number)=>number, now:number, reduce:boolean) => {
  const elapsed = (now-lastTime)/1000
  const reset = reduce || lastTime<0 || elapsed>.24
  const dt = reset?1/60:Math.max(.001,elapsed)
  lastTime=now
  let moving=false
  for (const [i,pin] of pins.entries()) {
   const x=position(i)
   const target=8*Math.tanh((x-pin.x)*2.25/dt)
   pin.x=x
   if(reset) pin.angle=pin.speed=0
   if(!reduce) pin.speed+=pin.kick
   pin.kick=0
   // Small integration steps keep the damping consistent across refresh rates.
   const steps=Math.ceil(dt*120), h=dt/steps, f=pin.frequency
   for(let n=0;n<steps;n++){
    pin.speed+=((target-pin.angle)*f*f-.68*f*pin.speed)*h
    pin.angle+=pin.speed*h
   }
   if(Math.abs(pin.angle)<.012 && Math.abs(pin.speed)<.12 && !target) pin.angle=pin.speed=0
   else moving=true
  }
  return {pins,moving}
 }

 function listen(root:HTMLElement, wake:()=>void){
  const cards=Array.from(root.querySelectorAll('.plant-card,.curiosity-face'))
  let previous=-1, last=0
  function brush(e:PointerEvent){
   if(e.pointerType==='touch'||!(e.target instanceof Element))return
   const card=e.target.closest('.plant-card,.curiosity-face')
   const i=card?cards.indexOf(card):-1
   const entering=i!==previous
   previous=i
   if(i<0||(!entering&&(e.timeStamp-last<32||!e.movementX)))return
   const pin=pins[i]
   const direction=Math.sign(e.movementX)||1
   const impulse=entering?-direction*36:-Math.tanh(e.movementX/12)*7
   pin.kick=Math.max(-54,Math.min(54,pin.speed+pin.kick+impulse))-pin.speed
   last=e.timeStamp
   wake()
  }
  root.addEventListener('pointermove',brush)
  return ()=>root.removeEventListener('pointermove',brush)
 }
 return Object.assign(tick,{listen})
}
