// Angular displacement about each peg. Travel increases as the rail moves left.
export function createCardSwing() {
 const pins = [15, 13.8, 15.8, 14.4].map(frequency => ({frequency, angle:0, speed:0}))
 let lastTime = -1, lastTravel = 0
 return (travel:number, now:number, reduce:boolean) => {
  const elapsed = (now-lastTime)/1000
  const reset = reduce || lastTime<0 || elapsed>.24
  const dt = Math.max(.001,elapsed)
  const target = -8 * Math.tanh((travel-lastTravel)*3.6/dt)
  lastTime=now
  lastTravel=travel
  let moving=false
  for (const pin of pins) {
   if(reset) {pin.angle=pin.speed=0;continue}
   // Small integration steps keep the damping consistent across refresh rates.
   const steps=Math.ceil(dt*120), h=dt/steps, f=pin.frequency
   for(let n=0;n<steps;n++){
    pin.speed+=((target-pin.angle)*f*f-1.12*f*pin.speed)*h
    pin.angle+=pin.speed*h
   }
   if(Math.abs(pin.angle)<.012 && Math.abs(pin.speed)<.12 && !target) pin.angle=pin.speed=0
   else moving=true
  }
  return {pins,moving}
 }
}
