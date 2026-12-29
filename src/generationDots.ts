// Both garden views use the same dot density and the same highlight pulse.
export const spacing=5
export const maskWidth=800
export const dotColor='rgba(255,246,215,.76)'
export function dotRadius(age:number,pitch:number){
 const t=(age+35)/170
 return t<=0||t>=1?0:pitch*.19*Math.sin(t*Math.PI)
}
