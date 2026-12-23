import {useEffect,useRef} from 'react';

// A separate transparent strip samples the currently displayed video frame.
// Two passes keep the cost linear in the radius and leave the original video intact.
export default function HeroBlur(){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const c=canvas.current!;
  const video=c.closest('.hero-scene')?.querySelector('video');
  const gl=c.getContext('webgl2',{alpha:true,antialias:false,depth:false});
  if(!video||!gl||!video.requestVideoFrameCallback)return;
  const program=gl.createProgram()!;
  function attach(type:number,code:string){
   const shader=gl!.createShader(type)!;
   gl!.shaderSource(shader,code);gl!.compileShader(shader);
   gl!.attachShader(program,shader);gl!.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
  out vec2 uv;
  void main(){
   uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
   gl_Position=vec4(uv*2.-1.,0.,1.);
  }`);
  attach(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  in vec2 uv;
  uniform sampler2D frame;
  uniform vec2 size, crop;
  uniform float strip, pass;
  out vec4 color;
  void main(){
   float depth=1.-uv.y;
   float sigma=8.96*pow(depth,1.65);
   vec2 pos=pass==0.?(.5+(uv*vec2(1.,strip)-.5)*crop):uv;
   vec2 stepUV=pass==0.?vec2(crop.x,0.):vec2(0.,1.);
   stepUV*=sigma*.35/size;
   vec3 sum=texture(frame,pos).rgb;
   float weight=1.;
   for(int i=1;i<=8;i++){
    float x=float(i);
    float w=exp(-.06125*x*x);
    vec2 d=stepUV*x;
    sum+=w*(texture(frame,pos-d).rgb+texture(frame,pos+d).rgb);
    weight+=2.*w;
   }
   float alpha=pass==0.?1.:smoothstep(0.,.27,depth);
   color=vec4(sum/weight*alpha,alpha);
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program);
  const loc=(name:string)=>gl.getUniformLocation(program,name);
  const size=loc('size'),crop=loc('crop'),strip=loc('strip'),pass=loc('pass');
  const textures=[0,1].map(()=>{
   const tex=gl.createTexture()!;
   gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
   return tex;
  });
  const fb=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,textures[1],0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  let visible=true,handle=0;
  function draw(){
   if(!gl||!video||!visible||video.readyState<2||!c.clientWidth)return;
   const w=c.clientWidth,h=c.clientHeight,full=video.clientHeight;
   const ratio=(w/full)/(video.videoWidth/video.videoHeight);
   if(c.width!==w||c.height!==h){
    c.width=w;c.height=h;
    gl.viewport(0,0,w,h);
    gl.bindTexture(gl.TEXTURE_2D,textures[1]);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   }
   gl.uniform2f(size,w,h);
   gl.uniform2f(crop,Math.min(1,ratio),Math.min(1,1/ratio));
   gl.uniform1f(strip,h/full);
   gl.bindTexture(gl.TEXTURE_2D,textures[0]);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   gl.uniform1f(pass,0);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   gl.bindTexture(gl.TEXTURE_2D,textures[1]);
   gl.uniform1f(pass,1);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  const tick=()=>{draw();handle=video.requestVideoFrameCallback(tick)};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)draw()});
  observer.observe(c);
  const resize=new ResizeObserver(draw);resize.observe(video);
  tick();
  return ()=>{
   video.cancelVideoFrameCallback(handle);observer.disconnect();resize.disconnect();
   textures.forEach(tex=>gl.deleteTexture(tex));gl.deleteFramebuffer(fb);gl.deleteProgram(program);
  };
 },[]);
 return <div className="progressive-shade" aria-hidden="true"><canvas ref={canvas}/></div>
}
