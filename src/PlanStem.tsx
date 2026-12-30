import {useEffect,useRef} from 'react'
import {VineArt} from './Sprig'

export function PlanStem({paid}:{paid:boolean}){
 const ref=useRef<HTMLSpanElement>(null)
 useEffect(()=>{
  const plan=ref.current!.closest('.plan')!
  const observer=new IntersectionObserver(([entry])=>plan.toggleAttribute('data-in-view',entry.intersectionRatio>.8),{threshold:[0,.8,.82]})
  observer.observe(plan)
  return ()=>{observer.disconnect();plan.removeAttribute('data-in-view')}
 },[])
 return <span ref={ref} className="plan-stem"><VineArt plant={paid?'garden':'guest'}/></span>
}
