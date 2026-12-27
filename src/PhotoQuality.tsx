import React,{useState} from 'react'
import {gardenScenes} from './PlantingPreview'

// Sharpen luminance detail at the displayed size. Keep the alpha edges of cut-outs intact.
export function PhotoDetail(){
 return <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true">
  <defs><filter id="photo-detail" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
   <feConvolveMatrix order="3" kernelMatrix="0 -0.16 0 -0.16 1.64 -0.16 0 -0.16 0" divisor="1" preserveAlpha="true"/>
  </filter></defs>
 </svg>
}
const photos=[
 ...gardenScenes.filter((s,i)=>gardenScenes.findIndex(g=>g.photo===s.photo)===i)
 .map(s=>({name:s.name,old:s.photo,next:s.photo.replace('.jpg','@2x.webp')})),
 {name:'Карточка растения',old:'plant.jpg',next:'plant-detail.webp'},
 ...['plant-hover.png','intro-flower.png','gold.png','daisy.png','blue.png','garden.jpg','garden-alt.jpg','flower.jpg'].map((file,i)=>({
  name:['Карточка при наведении','Цветок в тексте','About · 01','About · 02','About · 03','Превью сада 1','Превью сада 2','Превью цветов'][i],old:file,next:file
 }))
]
export function PhotoCompare(){
 const [index,select]=useState(photos.findIndex(p=>p.name==='Designer 1'))
 const [split,setSplit]=useState(50),[zoom,setZoom]=useState(false)
 const photo=photos[index]
 return <main className="photo-check">
  <header><select aria-label="Фотография" value={index} onChange={e=>select(Number(e.target.value))}>
   {photos.map((p,i)=><option key={p.old} value={i}>{p.name}</option>)}
  </select><button onClick={()=>setZoom(!zoom)}>{zoom?'Весь кадр':'Увеличить ×2'}</button><a href="./">На сайт ↗</a></header>
  <div className="compare-stage" style={{'--split':split+'%','--zoom':zoom?2:1} as React.CSSProperties}>
   <img src={'./assets/'+photo.old} alt="До"/>
   <div><img className="photo-enhanced" src={'./assets/'+photo.next} alt="После"/></div>
   <span>До</span><span>После</span><i aria-hidden="true">↔</i>
   <input type="range" min="0" max="100" value={split} aria-label="Сравнить фото" onChange={e=>setSplit(Number(e.target.value))}/>
  </div>
 </main>
}
