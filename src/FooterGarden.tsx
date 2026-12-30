import {useEffect,useReducer,useRef} from 'react'
import {FlowerHead,Shoots} from './Sprig'
import {plant,type Kind,type Plant} from './flora'

// The garden is measured on the 1376-wide desktop grid, soil line at 0.
// Heights keep every flower below the heading and the menu; the logo stays clear.
const width=1376
const slots:[x:number,height:number][]=[
 [30,92],[84,168],[146,112],[204,176],[262,100],[330,172],[392,104],[446,142],[500,76],
 [876,76],[930,138],[988,104],[1046,170],[1104,96],[1160,180],[1220,118],[1280,174],[1340,98]
]
const tall:Kind[]=['cosmos','umbel','daisy','peony'],low:Kind[]=['cup','daisy','peony','cosmos']
const limit=8
const drawings=new Map<string,Plant>()
function drawing(kind:Kind,height:number,seed:number){
 const key=[kind,height,seed].join()
 let art=drawings.get(key)
 if(!art)drawings.set(key,art=plant(kind,height,seed))
 return art
}
type Life={id:number;slot:number;kind:Kind;born:number;near:number;up:boolean;open:boolean;closed:number}
export function FooterGarden(){
 const root=useRef<HTMLDivElement>(null)
 const lives=useRef<Life[]>([])
 const [,render]=useReducer((n:number)=>n+1,0)
 useEffect(()=>{
  const el=root.current!,stage=el.closest<HTMLElement>('footer')!
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  const touch=matchMedia('(hover: none)').matches
  const passes=slots.map((_,i)=>i%4)
  let next=1,timer=0,frame=0,lastSprout=0,visible=false
  let mouse:{x:number,speed:number}|undefined
  const leans=new Map<number,{at:number,v:number,node?:HTMLElement|null}>()

  function sprout(slot:number,now:number){
   const kinds=slots[slot][1]>130?tall:low
   const beside=lives.current.filter(l=>Math.abs(l.slot-slot)<3).map(l=>l.kind)
   let kind=kinds[passes[slot]++%4]
   if(beside.includes(kind))kind=kinds.find(k=>!beside.includes(k))??kind
   lives.current=[...lives.current,{id:next++,slot,kind,born:now,near:now,up:false,open:false,closed:0}]
  }
  if(reduce){
   for(const i of [1,3,5,7,10,12,14,16])sprout(i,0)
   lives.current=lives.current.map(l=>({...l,up:true,open:true}))
   render()
   return ()=>{lives.current=[]}
  }

  // Grow, bloom, wait for the mouse to leave, fold, disappear.
  function tick(){
   const now=performance.now()
   let changed=false
   if(mouse&&!touch&&now-lastSprout>110&&lives.current.filter(l=>!l.closed).length<limit){
    const taken=new Set(lives.current.map(l=>l.slot))
    const free=slots.map(([x],i)=>({i,d:Math.abs(x-mouse!.x)})).filter(s=>s.d<78&&!taken.has(s.i)).sort((a,b)=>a.d-b.d)[0]
    if(free){sprout(free.i,now);lastSprout=now;changed=true}
   }
   if(touch&&visible&&now-lastSprout>1300&&lives.current.length<5){
    const taken=lives.current.map(l=>l.slot),free=slots.map((_,i)=>i).filter(i=>!taken.some(t=>Math.abs(t-i)<2))
    if(free.length){sprout(free[Math.floor(Math.random()*free.length)],now);lastSprout=now;changed=true}
   }
   const stay=touch?3400:650
   const list=lives.current.flatMap(l=>{
    const age=now-l.born,near=mouse&&Math.abs(slots[l.slot][0]-mouse.x)<150
    const n={...l,near:near?now:l.near}
    if(!l.closed){
     n.up=age>40;n.open=age>1050
     // A quick pass still gets to see the flower.
     if(age>2300&&now-n.near>stay+l.id%3*160)n.closed=now
    }else if(near&&now-l.closed<700)n.closed=0
    else{
     n.open=false;n.up=now-l.closed<760
     if(now-l.closed>1420)return []
    }
    if(n.up!==l.up||n.open!==l.open)changed=true
    return [n]
   })
   if(list.length!==lives.current.length)changed=true
   lives.current=list
   if(changed){render();wake()}
   if(!list.length&&!mouse&&!(touch&&visible)){clearInterval(timer);timer=0}
  }
  // Plants give way to the mouse and swing back.
  function swing(){
   let moving=false
   for(const l of lives.current){
    const s=leans.get(l.id)??{at:0,v:0,node:undefined}
    const node=s.node??=el.querySelector<HTMLElement>(`[data-life="${l.id}"]`)
    if(!node)continue
    let goal=0
    if(mouse){
     const u=(slots[l.slot][0]-mouse.x)/85,reach=Math.exp(-u*u)
     goal=u*reach*7+Math.max(-5,Math.min(5,mouse.speed*.35))*reach
    }
    s.v=(s.v+(goal-s.at)*.035)*.88;s.at+=s.v
    leans.set(l.id,s)
    node.style.transform=`rotate(${s.at.toFixed(2)}deg)`
    if(Math.abs(s.v)>.003||Math.abs(goal-s.at)>.02)moving=true
   }
   if(mouse)mouse.speed*=.9
   for(const id of leans.keys())if(!lives.current.some(l=>l.id===id))leans.delete(id)
   frame=moving||mouse&&Math.abs(mouse.speed)>.05?requestAnimationFrame(swing):0
  }
  function wake(){
   if(!timer)timer=window.setInterval(tick,50)
   if(!frame)frame=requestAnimationFrame(swing)
  }
  function move(e:PointerEvent){
   if(e.pointerType==='touch')return
   const box=el.getBoundingClientRect()
   const over=e.target instanceof Element&&e.target.closest('a,button,h2,nav')
   if(over||e.clientY<box.top+box.height*.2||e.clientY>box.bottom+24){leave();return}
   const x=(e.clientX-box.left)*width/box.width
   mouse={x,speed:mouse?x-mouse.x:0}
   wake()
  }
  const leave=()=>{mouse=undefined;if(lives.current.length)wake()}
  const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   if(!visible)mouse=undefined
   if(visible&&touch)wake()
  },{threshold:.3})
  observer.observe(el)
  stage.addEventListener('pointermove',move)
  stage.addEventListener('pointerleave',leave)
  return ()=>{
   observer.disconnect()
   stage.removeEventListener('pointermove',move)
   stage.removeEventListener('pointerleave',leave)
   clearInterval(timer);cancelAnimationFrame(frame)
   lives.current=[]
  }
 },[])
 return <div className="footer-garden" ref={root}>
  <img className="garden-logo" src="./assets/logo-full.svg" alt="Tuindirigent" width="638" height="244"/>
  {lives.current.map(l=>{
   const [x,height]=slots[l.slot],{sprigs,heads}=drawing(l.kind,height,l.slot+1)
   return <span key={l.id} className="plant" data-life={l.id} data-up={l.up||undefined} style={{left:x/width*100+'%'}} aria-hidden="true">
    <svg className="vine" viewBox="0 0 100 100">
     <Shoots sprigs={sprigs}/>
     {heads.map((head,i)=><FlowerHead key={i} head={head} open={l.open} at={.62}/>)}
    </svg>
   </span>
  })}
 </div>
}
