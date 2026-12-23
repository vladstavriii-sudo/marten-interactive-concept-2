import {useLayoutEffect,useRef} from 'react';

// Keep the outgoing photo above the new one, punching growing holes through it.
// The canvas uses the same CSS crop as the images and sits below all controls.
export default function GardenReveal({index}:{index:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 const last=useRef(index);
 useLayoutEffect(()=>{
  const canvas=ref.current!;
  const previous=last.current;
  last.current=index;
  const images=canvas.parentElement!.querySelectorAll<HTMLImageElement>('img.garden-layer');
  const photo=images[previous];
  if(previous===index||!photo?.naturalWidth||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  // Use the same native pixel grid and CSS object-fit as the aligned photos.
  // Cropping in canvas coordinates introduces a second resampling on scroll.
  const w=canvas.width=photo.naturalWidth,h=canvas.height=photo.naturalHeight;
  const space=Math.max(8,Math.round(w/155));
  const dots:{x:number,y:number,delay:number}[]=[];
  for(let y=0;y<h+space;y+=space){
   for(let x=0;x<w+space;x+=space){
    const d=Math.hypot(x/w-.5,y/h-.63);
    const delay=d*.59+Math.random()*.22+.04*Math.sin(x/80+y/120);
    dots.push({x,y,delay});
   }
  }
  let raf=0;
  const start=performance.now();
  function render(now:number){
   const p=Math.max(0,(now-start)/1050);
   if(p>=1){canvas.hidden=true;return}
   ctx!.globalCompositeOperation='source-over';
   ctx!.drawImage(photo,0,0);
   ctx!.globalCompositeOperation='destination-out';
   ctx!.beginPath();
   for(const {x,y,delay} of dots){
    const t=Math.min(1,(p-delay)/.21);
    if(t<=0)continue;
    const radius=space*.76*t*t*(3-2*t);
    ctx!.moveTo(x+radius,y);
    ctx!.arc(x,y,radius,0,Math.PI*2);
   }
   ctx!.fill();
   // A narrow band of light flecks traces the generation front.
   ctx!.globalCompositeOperation='source-over';
   ctx!.fillStyle='rgba(255,246,215,.76)';
   ctx!.beginPath();
   for(const {x,y,delay} of dots){
    const t=(p-delay+.035)/.17;
    if(t<=0||t>=1)continue;
    const radius=space*.19*Math.sin(t*Math.PI);
    ctx!.moveTo(x+radius,y);
    ctx!.arc(x,y,radius,0,Math.PI*2);
   }
   ctx!.fill();
   raf=requestAnimationFrame(render);
  }
  canvas.hidden=false;
  render(start);
  return ()=>{cancelAnimationFrame(raf);canvas.hidden=true};
 },[index]);
 return <canvas className="scene-image garden-image garden-layer garden-reveal" ref={ref} aria-hidden="true" hidden/>;
}
