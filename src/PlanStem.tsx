import {useEffect,useRef} from 'react'
import guest from './botanical/guest.svg'
import garden from './botanical/paid.svg'

export function PlanStem({paid}:{paid:boolean}){
 const ref=useRef<HTMLImageElement>(null)
 useEffect(()=>{
  const plan=ref.current!.closest('.plan')!
  const observer=new IntersectionObserver(([entry])=>plan.classList.toggle('in-view',entry.intersectionRatio>.48),{threshold:[0,.48,.5]})
  observer.observe(plan)
  return ()=>observer.disconnect()
 },[])
 return <img ref={ref} className="plan-stem" src={paid?garden:guest} alt=""/>
}
