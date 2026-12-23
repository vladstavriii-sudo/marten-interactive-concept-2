// Angular displacement about each peg. Track each attachment point independently.
export function createCardSwing() {
 const pins = [12, 10.5, 13.5, 11.5].map(frequency => ({frequency, angle:0, speed:0, x:0}))
 let lastTime = -1
 return (position:(i:number)=>number, now:number, reduce:boolean) => {
  const elapsed = (now-lastTime)/1000
  const reset = reduce || lastTime<0 || elapsed>.24
  const dt = Math.max(.001,elapsed)
  lastTime=now
  let moving=false
  for (const [i,pin] of pins.entries()) {
   const x=position(i)
   const target=7*Math.tanh((x-pin.x)*2.25/dt)
   pin.x=x
   if(reset) {pin.angle=pin.speed=0;continue}
   // Small integration steps keep the damping consistent across refresh rates.
   const steps=Math.ceil(dt*120), h=dt/steps, f=pin.frequency
   for(let n=0;n<steps;n++){
    pin.speed+=((target-pin.angle)*f*f-.95*f*pin.speed)*h
    pin.angle+=pin.speed*h
   }
   if(Math.abs(pin.angle)<.012 && Math.abs(pin.speed)<.12 && !target) pin.angle=pin.speed=0
   else moving=true
  }
  return {pins,moving}
 }
}
