import {navigator3D} from './walk.js';
import {finishes,textureLibrary} from './atelier.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {softwareRenderer} from './software-renderer.js';

const {PI,sin,cos,min,max}=Math, clamp=T.MathUtils.clamp, V=T.Vector3;
const tau=PI*2;
function surface(size,paint){
 const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d',{willReadFrequently:true}),size);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function createWebGL(){
 const canvas=document.createElement('canvas');
 try{
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(!context||context.isContextLost())return null;
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  return {renderer,canvas}
 }catch{return null}
}
function createFallback(){
 const canvas=document.createElement('canvas');
 return {canvas,renderer:softwareRenderer(canvas)}
}
export function theatre(portal,images,{appleTouch=false}={}){
 const host=portal.querySelector('.universe');
 let {canvas,renderer}=createWebGL()||createFallback();
 let lite=!renderer.isWebGLRenderer;
 let env,upgradeTimer,loadTimer,waiting=false;
 const cooldown=15000;
 let retryAfter=lite?performance.now()+cooldown:0,canRetry=true;
 // The kitchen, apartment and terrace already have their own light probe.
 // Bake the generic studio only when needed, or if an exterior failed.
 function studioLight(){
  if(lite)return null;
  if(!env){
   const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
   try{env=pm.fromScene(room,.04)}finally{room.dispose();pm.dispose()}
  }
  return env.texture
 }
 const compact=()=>(host.clientWidth||innerWidth)<850||matchMedia('(pointer:coarse)').matches;
 let maps=textureLibrary(renderer,matchMedia('(max-width:849px),(pointer:coarse)').matches,images);
 let buildTimer,expiry;
 function warm(i){
  if(active||portal.open)return;
  clearTimeout(buildTimer);
  if(idx!==i)clear();
  maps.select(i,true);
  // Build just the selected kitchen while the petals open. Wait until
  // the user enters before starting the camera or drawing the room.
  if(!appleTouch&&i===0&&idx<0&&compact()){
   buildTimer=setTimeout(()=>{
    if(active||portal.open||document.hidden||!document.querySelector('.scene.exploring'))return;
    buildRoom(0);
    // Allocate the target once, off the tap path. An actual resize or
    // orientation change is still picked up when the dialog becomes visible.
    if(!lite){
     resize(true);
     // Issue shader links ahead of the tap. Only do this on drivers
     // supporting background compilation. No hidden animation loop.
     if(renderer.extensions.has('KHR_parallel_shader_compile')){
      actor.update(performance.now(),0,reduce()?0:1,camera.aspect<.94);
      camera.updateProjectionMatrix();
      renderer.compile(scene,camera)
     }
    }
    expiry=setTimeout(()=>{if(!active)clear()},15000);
   },0)
  }
 }
 host.prepend(canvas);
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('.scene').classList.contains('still');
 const camera=new T.PerspectiveCamera(42,1,.04,90);
 let scene,actor,idx=-1,frame=0,last=0,start=0,pointer,active=false,quality=1,slow=0;
 let yaw=0,tilt=0,zoom=0,aim=0,pitch=0,dist=0;
 let leaving=false,exitFrame,painted=false;
 const draw=()=>{if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(tick)};
 const tour=navigator3D(portal,camera,draw,reduce,()=>active?idx:-1,on=>{screenPress=null;pointer=null;last=0;renderer.shadowMap.needsUpdate=true});
 let materials,finish,shine,display,screenPress,flight;
 const reset=()=>{aim=pitch=dist=0;draw()};
 let fast=false,previousWidth=0,previousHeight=0,ratio=0;
 let resting=false;
 const shapes=new Map();
 function shared(key,create){
  if(!shapes.has(key))shapes.set(key,create());
  return shapes.get(key)
 }
 function resize(preparing=false){
  // A dialog can still have a size while its closing mask is animating.
  if(leaving||(appleTouch&&!active))return;
  const w=preparing===true?innerWidth:host.clientWidth;
  const h=preparing===true?innerHeight:host.clientHeight;
  if(!w||!h)return;
  camera.aspect=w/h;
  const pixels=lite?(fast?104000:360000):w<760?850000:1550000;
  const next=min(devicePixelRatio,1.6,Math.sqrt(pixels/(w*h)))*(lite||resting?1:quality);
  if(w===previousWidth&&h===previousHeight&&next===ratio)return;
  if(lite){
   if(next!==ratio)renderer.setPixelRatio(next);
   renderer.setSize(w,h,false)
  }else renderer.setDrawingBufferSize(w,h,next);
  previousWidth=w;previousHeight=h;ratio=next;
  draw();
 }
 function tick(now){
  frame=0;if(!active||!portal.open||!actor)return;
  if(!lite&&renderer.getContext().isContextLost()){recover();return}
  if(waiting)return;
  if(flight){
   if(flight.inRoom)flight.paint(flight.progress);
   else {camera.updateProjectionMatrix();renderer.render(scene,camera)}
   return
  }
  const elapsed=(now-last)/1000,dt=last?min(.12,elapsed):.016;last=now;
  if(!lite&&last&&elapsed<.3&&!resting){
   slow=elapsed>.036?slow+1:Math.max(0,slow-1);
   if(slow>=7&&quality>.64){quality*=.79;slow=0;materials.reflections(false);resize()}
  }
  const ease=reduce()?1:1-Math.exp(-dt*11);
  yaw+=(aim-yaw)*ease;tilt+=(pitch-tilt)*ease;zoom+=(dist-zoom)*ease;
  const entrance=reduce()?0:(1-clamp((now-start)/1480,0,1))**3;
  const moving=actor.update(now,dt,entrance,camera.aspect<.94);
  const step=tour.update(dt);
  const inside=tour.active&&(idx===2?camera.position.y<2.38:idx===1?camera.position.z<8.9:camera.position.z<8.15);
  if(display.visible!==inside){actor.interior?.(inside);display.visible=inside;renderer.shadowMap.needsUpdate=true}
  const changing=step||moving||entrance>0||Math.abs(aim-yaw)+Math.abs(tilt-pitch)+Math.abs(dist-zoom)>.0005;
  if(lite&&fast!==changing){fast=changing;resize()}
  if(!lite&&resting===changing){
   resting=!changing;
   if(quality<1){materials.reflections(resting);resize()}
  }
  camera.updateProjectionMatrix();renderer.render(scene,camera);painted=true;
  if(idx===0&&host.classList.contains('kitchen-loading')){
   const room=scene;
   requestAnimationFrame(()=>{if(scene===room)host.classList.remove('kitchen-loading')})
  }
  if(changing)draw();
 }
 function clear(keepTour=false){
  clearTimeout(expiry);clearTimeout(loadTimer);waiting=false;
  if(!scene)return;
  flight=null;if(!keepTour)tour.stop();materials?.dispose();shine?.dispose();shine=null;
  const resources=new Set();
  scene.traverse(m=>{if(m.geometry)resources.add(m.geometry);if(m.material){resources.add(m.material);for(const key of ['map','roughnessMap','normalMap'])if(m.material[key]&&!maps.owns(m.material[key]))resources.add(m.material[key])}m.shadow?.dispose()});
  for(const item of resources)item.dispose();
  shapes.clear();
  actor=display=materials=finish=scene=null;idx=-1;
 }
 function buildRoom(i){
  pointer=null;clear();idx=i;painted=false;fast=false;quality=1;slow=0;last=0;yaw=tilt=zoom=aim=pitch=dist=0;
  // Release the studio render target before allocating an outdoor light probe.
  if(appleTouch&&i!==1&&i!==3){env?.dispose();env=null}
  scene=new T.Scene();scene.environment=(i===1||i===3)?studioLight():env?.texture||null;scene.environmentIntensity=.43;
  scene.background=new T.Color(['#f2dfc0','#230e26','#0a1823','#100a28','#301529'][i]);
  resting=false;
  materials=finishes(scene,renderer,draw,compact(),maps,studioLight);
  finish=materials.finish;
  if(!lite)shine=surface(128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   for(const [p,a] of [[0,1],[.12,.8],[.38,.32],[.68,.083],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
   c.fillStyle=g;c.fillRect(0,0,128,128)
  });
  actor=[kitchen,jewel,apartment,bowling,terrace][i]();
  display=installScreen(i);materials.batch();
  shapes.clear();
 }
 function show(i,recovered=false){
  if(leaving)hide();
  if(!lite&&renderer.getContext().isContextLost())recover();
  if(!recovered&&lite&&performance.now()>=retryAfter)upgrade(false);
  if(i===idx&&active)return;
  clearTimeout(buildTimer);clearTimeout(expiry);
  maps.select(i);
  if(idx!==i||!actor)buildRoom(i);
  active=true;
  // Retry a temporarily unavailable GPU once, even if the visitor stays
  // in the same room. Further attempts wait for navigation or a resume.
  if(lite&&canRetry){
   canRetry=false;
   upgradeTimer=setTimeout(()=>{
    if(active&&portal.open&&lite&&performance.now()>=retryAfter)upgrade(true)
   },cooldown+250)
  }
  renderer.shadowMap.needsUpdate=true;
  portal.querySelector('.world-status').textContent='';
  resize();start=performance.now()-(recovered?1500:0);
  if(i===0&&host.classList.contains('kitchen-loading')){
   // Let the maps settle before compiling the first material variants.
   // Slow or missing files must never block the actual scene.
   const room=scene;
   waiting=true;
   const begin=()=>{
    if(!waiting||room!==scene)return;
    waiting=false;clearTimeout(loadTimer);start=performance.now();last=0;draw()
   };
   loadTimer=setTimeout(begin,850);
   maps.settled().then(begin,begin)
  }else if(!recovered&&!reduce())canvas.animate([{opacity:0},{opacity:1}],{duration:480});
  draw()
 }
 function pause(){
  active=false;canRetry=true;clearTimeout(upgradeTimer);clearTimeout(buildTimer);
  cancelAnimationFrame(frame);frame=0;pointer=screenPress=null;
  tour.freeze()
 }
 function shrink(){
  if(canvas.width>1){
   if(lite){renderer.setPixelRatio(1);renderer.setSize(1,1)}
   else renderer.setDrawingBufferSize(1,1,1)
  }
  previousWidth=previousHeight=ratio=0
 }
 function releaseRoom(){
  clear(leaving);
  if(appleTouch){
   maps.dispose();env?.dispose();env=null;
   renderer.renderLists?.dispose()
  }else maps.release()
 }
 // Keep the exact final viewpoint for the mask without retaining the
 // full multisampled target and the room assets while the rose is drawing.
 function beginReturn(animate){
  if(!appleTouch||leaving)return;
  leaving=true;
  pause();
  if(animate&&painted&&actor&&!lite&&!renderer.getContext().isContextLost()){
   const still=document.createElement('canvas');
   still.width=canvas.width;still.height=canvas.height;
   still.setAttribute('aria-hidden','true');
   try{
    const ctx=still.getContext('2d',{alpha:false});
    if(ctx){
     // A WebGL buffer is only readable in the same frame as the draw.
     renderer.render(scene,camera);
     ctx.drawImage(canvas,0,0);
     host.append(still);exitFrame=still
    }
   }catch{/* Leave the last presented canvas visible if copying is unavailable. */}
  }
  releaseRoom();
  if(exitFrame||!animate||!painted)shrink()
 }
 function endReturn(){
  if(!leaving)return;
  if(exitFrame){
   exitFrame.remove();exitFrame.width=exitFrame.height=1;exitFrame=null
  }
  shrink()
 }
 function hide(){
  host.classList.remove('kitchen-loading');
  if(leaving){
   endReturn();leaving=false;tour.stop()
  }else{
   pause();releaseRoom();
   if(appleTouch)shrink()
  }
 }
 // Rebuild the same camera and material selection on a fresh WebGL context.
 // A second loss in quick succession must not cause a recreation loop.
 function replaceRenderer(next,resume){
  const room=idx,pose=[yaw,tilt,zoom,aim,pitch,dist];
  active=false;
  clearTimeout(buildTimer);clearTimeout(upgradeTimer);cancelAnimationFrame(frame);frame=0;
  pointer=screenPress=null;flight?.release();tour.freeze();
  clear(resume&&tour.active);maps.dispose();env?.dispose();env=null;
  try{renderer.dispose?.()}catch{/* The browser may already have released this context. */}
  const old=canvas;
  ({canvas,renderer}=next);
  lite=!renderer.isWebGLRenderer;
  maps=textureLibrary(renderer,compact(),images);
  previousWidth=previousHeight=ratio=0;
  old.replaceWith(canvas);
  bindCanvas();
  if(resume){
   show(room,true);
   [yaw,tilt,zoom,aim,pitch,dist]=pose
  }
 }
 function upgrade(resume){
  if(!lite||document.hidden||flight)return;
  retryAfter=performance.now()+cooldown;
  const next=createWebGL();
  if(next)replaceRenderer(next,resume)
 }
 function recover(){
  if(lite)return;
  const resume=active&&portal.open&&idx>=0;
  const now=performance.now();
  const next=now>=retryAfter&&!document.hidden?createWebGL():null;
  retryAfter=now+cooldown;
  replaceRenderer(next||createFallback(),resume)
 }
 function resumeView(){
  if(leaving||(appleTouch&&!active))return;
  if(!lite&&renderer.getContext().isContextLost())recover();
  else if(lite&&active&&portal.open&&performance.now()>=retryAfter)upgrade(true);
  draw()
 }
 portal.addEventListener('close',()=>{if(!portal.open)hide()});
 new ResizeObserver(resize).observe(host);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeView()});
 window.addEventListener('pageshow',resumeView);
 const ray=new T.Raycaster();
 bindCanvas();
 function bindCanvas(){
  if(!lite)canvas.addEventListener('webglcontextlost',event=>{
   if(event.target===canvas&&!leaving&&(!appleTouch||active))recover()
  },{once:true});
  canvas.onpointerdown=e=>{
   if(tour.active){
    canvas.setPointerCapture(e.pointerId);tour.down(e);
    screenPress=[e.pointerId,e.clientX,e.clientY];return
   }
   if(!e.isPrimary)return;pointer=[e.clientX,e.clientY,aim,pitch];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
   if(tour.active){
    if(screenPress&&Math.hypot(e.clientX-screenPress[1],e.clientY-screenPress[2])>6)screenPress=null;
    tour.move(e);return
   }
   if(!pointer||!e.isPrimary)return;
   if(Math.hypot(e.clientX-pointer[0],e.clientY-pointer[1])>7)pointer[4]=true;
   if(!pointer[4])return;
   const bound=[.61,PI*2,PI*2,.24,.64][idx];
   aim=clamp(pointer[2]+(pointer[0]-e.clientX)*min(.011,5/host.clientWidth),-bound,bound);
   pitch=clamp(pointer[3]+(e.clientY-pointer[1])*.004,-.24,.32);draw()
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{tour.up(e);if(e.isPrimary)pointer=null};
  canvas.onpointerup=e=>{
   if(tour.active){
    tour.up(e);
    if(!screenPress||screenPress[0]!==e.pointerId)return;
    screenPress=null;
    const b=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-b.left)*2/b.width-1,1-2*(e.clientY-b.top)/b.height),camera);
    const targets=[];scene.traverseVisible(o=>{if(o.isMesh)targets.push(o)});
    const hit=ray.intersectObjects(targets,false)[0];
    if(hit?.object.userData.site)portal.querySelector('.screen-go').click();
    return
   }
   if(!e.isPrimary||!pointer)return;
   const drag=pointer[4]||Math.hypot(e.clientX-pointer[0],e.clientY-pointer[1])>7;pointer=null;
   if(drag||!active||!actor||e.button!==0)return;
   const rect=canvas.getBoundingClientRect();
   const ndc=new T.Vector2((e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height);
   ray.setFromCamera(ndc,camera);
   const hit=ray.intersectObjects(scene.children,true).find(h=>{
    for(let p=h.object;p;p=p.parent)if(!p.visible)return false;
    return true
   });
   if(!hit)return;
   const {x,z}=hit.point;
   let choice=(chosen()+1)%3;
   if(idx===2)choice=x<.61?0:z<-.56?2:1;
   if(idx===3)choice=x<-.55?0:x>.55?2:1;
   portal.querySelectorAll('.actions3d')[idx].querySelectorAll('button')[choice].click()
  };
  canvas.onwheel=e=>{if(!e.ctrlKey){e.preventDefault();adjust(-Math.sign(e.deltaY)*.045)}};
 }
 function home(){if(tour.active){tour.home();return}reset();actor?.home?.()}
 function adjust(step){if(tour.active){tour.adjust(step);return}dist=clamp(dist+step,-.18,idx===3?.16:.34);draw()}
 portal.querySelectorAll('[data-camera]').forEach((el,i)=>el.onclick=()=>i===1?home():adjust(i===0?-.12:.12));
 host.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','-'].includes(e.key))return;
  e.stopPropagation();e.preventDefault();
  const bound=[.61,PI*2,PI*2,.24,.64][idx];
  if(e.key==='Home')home();
  if(e.key==='+'||e.key==='-')adjust(e.key==='+'?.1:-.1);
  aim=clamp(aim+(e.key==='ArrowRight'?.12:e.key==='ArrowLeft'?-.12:0),-bound,bound);
  pitch=clamp(pitch+(e.key==='ArrowUp'?.05:e.key==='ArrowDown'?-.05:0),-.24,.32);draw();
 };
 function status(s){portal.querySelector('.world-status').textContent=s}
 portal.querySelectorAll('.actions3d').forEach((bar,i)=>{
  const choices=[...bar.querySelectorAll('button')];
  choices.forEach((c,j)=>c.onclick=()=>{
   if(idx!==i||!actor)return;
   if(c.hasAttribute('aria-pressed'))choices.forEach(b=>b.setAttribute('aria-pressed',String(c===b)));
   actor.action(j);draw()
  });
  const input=bar.querySelector('input');
  if(input)input.oninput=()=>{if(idx===i){actor.input(input.value);draw()}}
 });
 const chosen=()=>max(0,[...portal.querySelectorAll('.actions3d')[idx].querySelectorAll('button')].findIndex(x=>x.getAttribute('aria-pressed')==='true'));
 function mat(color,roughness=.55,metalness=0,map=null){return new T.MeshStandardMaterial({color,roughness,metalness,map})}
 const glow=(color,map=null)=>new T.MeshBasicMaterial({color,map,toneMapped:false});
 function shape(geo,m,x,y,z,g=scene){const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=!m.isMeshBasicMaterial;g.add(a);return a}
 const box=(x,y,z,w,h,d,m,r=0,g)=>shape(shared(['b',w,h,d,r].join(),()=>r&&!lite?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)),m,x,y,z,g);
 const cyl=(x,y,z,a,b,h,m,g)=>shape(shared(['c',a,b,h].join(),()=>new T.CylinderGeometry(a,b,h,lite?12:32)),m,x,y,z,g);
 const globe=(x,y,z,r,m,g)=>shape(shared('s'+r,()=>new T.SphereGeometry(r,lite?8:24,lite?6:14)),m,x,y,z,g);
 const ring=(x,y,z,r,t,m,g)=>shape(shared(['r',r,t].join(),()=>new T.TorusGeometry(r,t,lite?5:12,lite?24:60)),m,x,y,z,g);
 function group(x=0,y=0,z=0,g=scene){let a=new T.Group();a.position.set(x,y,z);g.add(a);return a}
 function light(color,intensity,x,y,z,d=8){
  const l=new T.PointLight(color,intensity,d);l.position.set(x,y,z);scene.add(l);return l
 }
 function sun(color,power,x,y,z,r=6){
  const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);l.castShadow=true;
  Object.assign(l.shadow.camera,{left:-r,right:r,bottom:-r,top:r,near:.01,far:36});
  const res=(host.clientWidth||innerWidth)<760?768:1024;l.shadow.mapSize.set(res,res);l.shadow.bias=-.0003;l.shadow.normalBias=.012;
  scene.add(l);return l
 }
 function orbit(x,y,z,r,a,h,fov){
  r*=1-zoom;camera.fov=fov;camera.position.set(x+r*sin(a),clamp(h+r*tilt,.45,3.18),z+r*cos(a));camera.lookAt(x,y,z)
 }
 let veneer;
 function grain(wood,id='oak_veneer_01'){
  // The procedural veneer is only needed while a real surface is pending.
  if(wood&&maps.ready(id))return null;
  if(wood&&veneer)return veneer.clone();
  const pattern=surface(512,(ctx,n)=>{
   let seed=3819;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   ctx.fillStyle=wood?'#fcece0':'#fffdf9';ctx.fillRect(0,0,n,n);
   for(let i=0;i<(wood?1800:110);i++){
    const x=rand()*n,y=rand()*660-120;ctx.beginPath();ctx.moveTo(x,y);ctx.lineWidth=rand()*(wood?1.8:3);ctx.strokeStyle=wood?'rgba(75,41,20,'+rand()*.28+')':'rgba(72,57,38,'+rand()*.12+')';
    for(let j=0;j<60;j++)ctx.lineTo(x+(wood?2*sin((y+j*4)/88)+rand():j*4+rand()*5),y+j*4+(wood?0:8*sin(j/9)+rand()*8));ctx.stroke()
   }
  });
  if(wood)veneer=pattern;
  return pattern
 }

 function installScreen(i){
  // The actual project capture doubles as a clickable screen at eye level.
  const [x,y,z,rotation,w]=[
   [-4.685,1.66,3.8,PI/2,3.72],[-5.58,.1,.8,PI/2,3.7],[.153,1.15,.22,-PI/2,1.08],
   [-4.8,2.42,-11.85,0,3.9],[-.26,1.85,7.44,PI,2.12]
  ][i];
  const shell=group(x,y,z),image=portal.querySelectorAll('.webview img')[i];
  const m=glow('#16101c'),h=w*(i===3?960/1584:9/16);
  shell.rotation.y=rotation;shell.visible=false;
  box(0,0,-.045,w*1.04,h*1.075,.082,mat('#100f13',.22,.55),.023,shell);
  const bracket=mat('#231f23',.34,.52);
  if(i===0||i===1){
   const depth=i===0 ? .19 : .77;
   box(0,0,-.08-depth/2,.27,.25,depth,bracket,0,shell)
  }
  if(i===2)box(0,-.49,-.13,.09,.38,.07,bracket,.008,shell);
  if(i===4){
   box(0,-1.23,-.064,.09,1.25,.075,bracket,0,shell);
   box(0,-1.782,-.064,.56,.05,.38,bracket,.018,shell)
  }
  const face=shape(new T.PlaneGeometry(w,h),m,0,0,.001,shell);
  face.userData.site=true;
  const room=scene;
  image.decode().then(()=>{
   if(scene!==room)return;
   const t=new T.Texture(image);t.needsUpdate=true;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
   m.color.set(0xffffff);m.map=t;m.needsUpdate=true;draw()
  }).catch(()=>{m.color.set('#171525');draw()});
  return shell
 }
 function sparkle(x,y,z,r,color,alpha=.42){
  if(lite)return;
  const m=new T.SpriteMaterial({map:shine,color,opacity:alpha,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const sprite=new T.Sprite(m);sprite.position.set(x,y,z);sprite.scale.setScalar(r);sprite.raycast=()=>{};scene.add(sprite);return m
 }
 function contact(x,y,z,w,d,power=.46){
  if(lite)return;
  const m=new T.MeshBasicMaterial({map:shine,color:'#0f0710',depthWrite:false,transparent:true,opacity:power});
  const a=shape(new T.PlaneGeometry(w,d),m,x,y,z);a.rotation.x=-PI/2;a.raycast=()=>{}
 }
 // Cut through the slab and cabinet rather than painting a sink on top.
 // side points away from the cook, towards the stools or the splashback.
 function sink(x,z,top,side,bowl,tap){
  const w=.74,d=.442,h=.194;
  function outline(a,b,width,depth,r){
   const path=new T.Shape(),l=a-width/2,u=a+width/2,t=-b-depth/2,v=-b+depth/2;
   path.moveTo(l+r,t);path.lineTo(u-r,t);path.quadraticCurveTo(u,t,u,t+r);
   path.lineTo(u,v-r);path.quadraticCurveTo(u,v,u-r,v);
   path.lineTo(l+r,v);path.quadraticCurveTo(l,v,l,v-r);
   path.lineTo(l,t+r);path.quadraticCurveTo(l,t,l+r,t);return path
  }
  function slab(cx,cz,width,depth,y,thickness,material,lip=0){
   const s=outline(cx,cz,width,depth,lip||.012);
   s.holes.push(outline(x,z,lip?w:w+.018,lip?d:d+.018,lip?.046:.052));
   const geo=new T.ExtrudeGeometry(s,{depth:thickness,bevelEnabled:false,curveSegments:lite?3:6});
   const uv=geo.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-cx)/width,.5+(uv.getY(i)+cz)/depth);
   shape(geo.rotateX(-PI/2),material,0,y-thickness,0)
  }
  slab(x,z,w+.046,d+.046,top+.006,h,bowl,.066);
  box(x,top-h,z,w+.018,.016,d+.018,bowl,.008);
  const steel=mat('#aaa69e',.31,.72);
  cyl(x,top-h+.009,z,.057,.058,.005,steel);
  cyl(x,top-h+.012,z,.042,.043,.004,bowl);
  cyl(x,top-h+.015,z,.018,.02,.004,steel);
  for(let i=0;i<8;i++)cyl(x+.03*cos(i*PI/4),top-h+.014,z+.03*sin(i*PI/4),.004,.005,.003,steel);
  const bx=x+.097,bz=z+side*.304,arch=top+.32;
  cyl(bx,top+.009,bz,.038,.043,.018,tap);
  cyl(bx,top+.077,bz,.03,.032,.13,tap);
  cyl(bx,top+.226,bz,.018,.018,.192,tap);
  cyl(bx-side*.044,top+.094,bz,.022,.022,.043,tap).rotation.z=PI/2;
  cyl(bx-side*.06,top+.146,bz,.007,.008,.109,tap);
  const radius=Math.hypot(bx-x,bz-z)*.5;
  shape(new T.TorusGeometry(radius,.018,lite?6:12,lite?16:36,PI),tap,(x+bx)/2,arch,(z+bz)/2).rotation.y=Math.atan2(z-bz,bx-x);
  cyl(x,arch-.05,z,.018,.018,.101,tap);
  cyl(x,arch-.115,z,.022,.022,.038,tap);
  cyl(x,arch-.135,z,.017,.017,.005,steel);
  return slab
 }
 function kitchen(){
 let seed=3819;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const ink=mat('#221f1c',.3,.42),oak=mat('#b0764c'),stone=mat('#e2d8be',.25),bronze=mat('#c38e52',.27,.85),wall=mat('#ccc1ac'),glass=mat('#100f0e',.1,.42),cream=mat('#f3e8ce'),tile=mat('#c3b9ab'),dark=mat('#38251a'),light=new T.MeshBasicMaterial({color:'#fff1bc',toneMapped:false});

 oak.map=grain(true);stone.map=grain(false);
 finish(oak,'oak_veneer_01',1.8);finish(tile,'marble_01',.55);finish(wall,'white_plaster_02');
 oak.roughness=.68;tile.roughness=.49;
 materials.gloss(.05,.022,2.1,9.3,9.1,.135);
 const garden=materials.panorama('residential_garden');garden.rotation.y=1.44;
 contact(.5,.028,.53,7.7,3.8,.85);
 for(const x of [-.25,.78,1.81])contact(x,.028,1.67,1.32,1.27,.76);
 const rear=group();rear.visible=false;
 box(0,1.64,8.43,11,4,.1,wall,0,rear);
 for(let k=0;k<19;k++)box(-4.3+k*.138,1.73,8.34,.063,3.45,.09,oak,0,rear);
 box(1.63,.65,8.04,3.7,1.3,.68,oak,.016,rear);box(1.63,1.33,8,3.82,.08,.8,stone,0,rear);
 box(1.63,2.26,8.33,2.76,1.35,.04,ink,0,rear);box(1.63,2.26,8.29,2.68,1.27,.04,bronze,0,rear);
 for(let j=0;j<20;j++)box(1.63+sin(j*.32)*1.12,2.26,8.22,.04,.45+.6*cos(j*.3)**2,.04,ink,0,rear);
  box(0,1.8,-2.61,12,4,.1,wall);box(-5,1.65,2.4,.1,4,14,wall);box(0,3.54,2.4,11,.1,14,cream);
 for(let i=-5;i<5;i++)for(let j=-3;j<9;j++)box(i*1.12,.0,j*1.12,1.117,.04,1.117,tile);
 box(0,1.6,-2.33,9.3,3.2,.52,dark);
 for(let i=0;i<5;i++){let x=-4.15+i*.76;box(x,1.64,-1.99,.754,3.16,.16,oak,.009);box(x+.31,1.47,-1.88,.014,1.13,.04,bronze)}
 for(let y of [1.01,1.69]){box(-1.11,y,-1.86,.73,.65,.1,ink,.012);box(-1.11,y-.055,-1.804,.61,.41,.023,glass);box(-1.11,y+.17,-1.775,.56,.026,.076,bronze);cyl(-.92,y+.25,-1.79,.035,.035,.03,bronze).rotation.x=1.57}
 box(1.48,1.47,-2.035,4.84,1.32,.08,stone);
 for(let i=0;i<6;i++){let x=-.23+i*.73;box(x,2.65,-1.85,.722,1.14,.46,oak,.007);box(x,.51,-1.75,.721,.83,.68,oak,.006);box(x,.77,-1.4,.719,.018,.02,ink)}
 box(1.6,.982,-1.707,4.54,.088,.78,stone,.01);
 box(1.57,2.065,-1.72,4.33,.02,.025,light);
 for(let i=0;i<3;i++){let l=new T.PointLight(0xffcb82,.62,1.6);l.position.set(i*1.45+.12,1.93,-1.74);scene.add(l)}
 for(let i=0;i<2;i++)box(3.96+i*.49,1.64,-1.83,.48,3.16,.52,oak,.009);
 for(let i=0;i<22;i++)box(-4.84,1.68,-2+i*.21,.19,3.32,.07,oak);
 // Stone island, fluted oak, recessed plinth and waterfall end panels.
 box(.5,.12,.43,3.55,.2,1.17,ink);box(.5,.54,.43,3.7,.73,1.32,oak);
 const cut=sink(1.24,.146,1.1275,1,mat('#353435',.34,.52),bronze);
 cut(.5,.43,3.7,1.32,1.0225,.1175,oak);
 for(let i=0;i<4;i++){
  const x=-.88+i*.92;
  box(x,.596,-.239,.91,.836,.018,oak,.005);
  box(x,.945,-.254,.88,.014,.02,ink)
 }
 for(let i=0;i<60;i++)box(-1.314+i*.061,.6,1.1,.032,.85,.047,oak);
 cut(.5,.59,3.95,1.73,1.1275,.105,stone);
 for(let x of [-1.416,2.416])box(x,.54,.59,.112,1.06,1.73,stone,.012);
 box(.5,1.017,1.12,3.74,.015,.028,bronze);
 for(let x of [-.25,.78,1.81]){
  cyl(x,.702,1.67,.222,.21,.084,dark);cyl(x,.747,1.67,.218,.221,.042,oak);
  for(let d of [-1,1])for(let f of [-1,1]){let leg=cyl(x+d*.136,.35,1.67+f*.136,.014,.017,.69,ink);leg.rotation.z=d*.09;leg.rotation.x=-f*.09}
  shape(new T.TorusGeometry(.207,.011,8,40),bronze,x,.265,1.67).rotation.x=Math.PI/2;
 }
 for(let x of [-.52,.55,1.62]){
  cyl(x,3.01,.57,.007,.007,1.02,ink);cyl(x,2.5,.57,.056,.056,.2,bronze);
  cyl(x,2.365,.57,.08,.314,.174,ink);cyl(x,2.276,.57,.313,.311,.015,bronze);globe(x,2.282,.57,.086,light);sparkle(x,2.19,.57,.88,0xffcf88,.62);
 }
 for(let x of [.17,.39,.61])cyl(x,1.156,-1.68,.083,.086,.26,cream);
 for(let j=0;j<4;j++)cyl(2.84,1.064+j*.038,-1.7,.18,.142,.036,cream);
 const vessel=globe(-.84,1.281,.6,.158,cream);vessel.scale.y=1.16;cyl(-.84,1.45,.6,.059,.084,.144,cream);
 const leaf=mat('#526045');for(let i=0;i<9;i++){
 let end=new T.Vector3(-.84+(rand()-.5)*.81,1.7+rand()*.41,.6+(rand()-.5)*.48),start=new T.Vector3(-.84,1.43,.6),v=end.clone().sub(start);
 let branch=cyl(...start.clone().lerp(end,.5).toArray(),.003,.005,v.length(),dark);branch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 for(let j=0;j<4;j++){let pos=start.clone().lerp(end,.32+j*.14);pos.x+=j%2?.037:-.037;let blade=globe(...pos.toArray(),.032,leaf);blade.scale.set(.6,2.1,.27);blade.rotation.z=(j%2?-.74:.74)+rand()*.24}
 }
 for(let z of [-2,-.55,.9,2.35,3.8])box(4.63,1.76,z,.1,3.52,.05,ink);
 for(let z of [5.25,6.7,8.15])box(4.63,1.76,z,.1,3.52,.05,ink);

 sun(0xffe6c6,3.4,4.35,3.22,2.65);
 scene.add(new T.HemisphereLight(0xfff6ec,0xb89673,1.25));
 const point=new T.PointLight(0xffd597,3,7);point.position.set(.5,2.22,.55);scene.add(point);
 const action=i=>{oak.color.set(['#d49371','#74aba1','#fffbf6'][i]);stone.color.set(['#ece0cf','#e5ccb5','#393738'][i]);aim=[0,-.52,.23][i]};
 action(chosen());
 return {action,interior(on){rear.visible=on},update(now,dt,incoming,mobile){
  orbit(.46,1.34,.4,(mobile?6.7:5.5)+incoming,.23+yaw-.25*incoming,1.64+.35*incoming,mobile?63:42)
 }}
 }

 function jewel(){
  const mount=group(),gold=mat('#f2b966',.19,.9),dark=mat('#301429',.42,.24);
  const goldFace=mat('white',.33,.58);
  const coin=cyl(0,0,0,1.48,1.48,.14,gold,mount);coin.rotation.x=PI/2;
  const disc=shape(new T.CircleGeometry(1.43,96),goldFace,0,0,.074,mount);
  ring(0,0,.085,1.46,.047,gold,mount);ring(0,0,.088,1.32,.014,gold,mount);
  ring(0,1.59,0,.155,.05,gold,mount);
  for(let i=0;i<64;i++){
   let a=tau*i/64;
   const stone=shape(new T.OctahedronGeometry(.044),i%4?gold:mat('#fff2ed',.12,.4),1.39*cos(a),1.39*sin(a),.105,mount);
   stone.rotation.z=a
  }
  for(const sign of [-1,1])for(let i=0;i<28;i++){
   let link=ring(sign*(i*.099+.04),1.72+i*.123,-.05*i,.082,.021,gold,mount);
   link.scale.y=1.38;link.rotation.z=-sign*.66;link.rotation.y=i%2?.97:-.2
  }
  const silk=finish(mat('#671738',.61),'rough_linen',.64),floor=finish(mat('#643a49',.25,.22),'marble_01',.6);
  box(0,-2.61,2.1,15,.3,15,floor);
  box(0,1,-5.24,15,9,.24,silk);
  const back=group();back.visible=false;box(0,1,9.14,15,9,.24,silk,0,back);
  for(const sign of [-1,1]){
   box(sign*6.51,1,2.1,.19,9,15,silk);
   for(let j=0;j<6;j++){
    const z=-4.5+j*2.52;
    cyl(sign*6,1,z,.25,.32,7,dark);
    for(let y of [-2.26,3.7])cyl(sign*6,y,z,.35,.37,.09,gold);
    box(sign*5.79,1,z,.06,5.5,.06,glow('#ffc68c'));sparkle(sign*5.7,1.13,z,2.4,0xffa052,.43)
   }
  }
  for(let j=-13;j<=13;j++){
   cyl(.48*j,1,-4.95,.26,.26,7.4,silk);cyl(.48*j,1,8.91,.26,.26,7.4,silk,back)
  }
  box(0,4.35,2,15,.2,15,dark);ring(0,4.1,0,3.38,.066,glow('#ffedbd')).rotation.x=PI/2;
  for(let j=0;j<4;j++)sparkle(1.43*cos(j*1.57),1.43*sin(j*1.57),.22,.32,0xffffda,.69);
  contact(0,-2.45,0,6.8,6.8);materials.gloss(0,-2.453,2,12.4,13.3,.23);
  materials.batch(mount);
  const plinth=cyl(0,-2.14,0,2.22,2.33,.64,dark);ring(0,-1.84,0,2.22,.019,gold).rotation.x=PI/2;
  for(let i=0;i<53;i++){
   const x=sin(i*549)*6,y=cos(i*76)*5;
   shape(new T.OctahedronGeometry(.018+.036*(i%4)),i%3?gold:glow('#ffecc7'),x,y,-3-i%4).rotation.z=i
  }
  const halo=glow('#c38080');for(let i=0;i<3;i++)ring(0,-.2,-4,3.5+i*.16,.008,halo);
  scene.add(new T.HemisphereLight(0xfff7f2,0xf5a4ba,1.9));sun(0xffeedd,3,5,4,5);light(0xff808f,14,-3,1,1);
  scene.environmentIntensity=1;
  let name=portal.querySelector('.actions3d input').value,state=chosen();
  function action(i){
   state=i;gold.color.set(['#f8bc6c','#e7efff','#ff9780'][i]);
   const colors=[['#ffedb5','#b87033','#613010'],['#fcfdff','#9baac0','#323d55'],['#ffded0','#cf725e','#69232b']][i];
   goldFace.map?.dispose();
   goldFace.map=surface(768,(c,n)=>{
    const g=c.createLinearGradient(0,0,n,n);[1,0,1,0,1].forEach((j,k)=>g.addColorStop(k/4,colors[j]));
    c.fillStyle=g;c.fillRect(0,0,n,n);
    c.translate(384,384);c.fillStyle=c.strokeStyle=colors[2];c.lineWidth=2.2;
    for(const sign of [-1,1])for(let k=0;k<8;k++){
     c.save();c.translate(sign*(41+25*k),170-2.2*k*k);c.rotate(-sign*(.55+k*.16));c.beginPath();c.ellipse(0,0,8,24,0,0,tau);c.fill();c.restore()
    }
    for(let k=0;k<8;k++){c.save();c.translate(0,-158);c.rotate(k*PI/4);c.beginPath();c.ellipse(21,0,34,17,0,0,tau);c.stroke();c.restore()}
    c.textAlign='center';c.textBaseline='middle';c.font='italic 146px Georgia,serif';c.fillText(name.trim()||'♡',0,8,505);
    c.font='23px serif';c.fillText('Y V E T T E',0,243)
   });goldFace.needsUpdate=true
  }
  action(state);
  return {action,interior(on){back.visible=on},input(v){name=v;action(state)},update(now,dt,t,mob){
   if(!tour.active&&Math.abs(mount.rotation.y-(-yaw+.12+t*1.6))>.0005)renderer.shadowMap.needsUpdate=true;
   mount.rotation.y=-yaw+.12+t*1.6;mount.rotation.x=tilt+.06;
   const compact=clamp((820-host.clientHeight)/420,0,1);
   camera.position.set(0,.1,((mob?max(9.8,3.75/camera.aspect):7.94)+compact*.78)*(1-zoom)+1.2*t);camera.lookAt(0,(mob?0:-.23)-compact*.22,0);camera.fov=mob?51:41
  }}
 }

 function apartment(){
  const white=mat('#f1ece1'),tile=mat('#365564'),floor=mat('#cc9566',.72,0,grain(true,'wood_floor')),soft=mat('#aac7bd'),night=mat('#283a57'),brass=mat('#d9985c'),warm=glow('#ffe29f'),mint=glow('#69ffea');
  finish(floor,'wood_floor',1.1);floor.color.set('#fff2d6');finish(soft,'rough_linen',.8);finish(tile,'marble_01');
  const inside=group();inside.visible=false;
  const trim=finish(mat('#dfab7e',.47),'oak_veneer_01',1.25);
  const water=mat('#65a8a6',.08,.41),metal=mat('#cc9665',.24,.63);
  const textile=finish(mat('#fcf6ef',.87),'rough_linen',1.1);
  const plaster=finish(mat('#fffbed'),'white_plaster_02');
  box(0,2.6,0,7.3,.16,5.7,plaster,0,inside);
  box(3.55,1.24,0,.1,2.6,5.6,plaster,0,inside);
  box(0,.47,2.7,7.2,.9,.09,white,0,inside);
  for(const x of [-3.43,-1.62,.21,1.93,3.43])box(x,1.7,2.7,.063,1.7,.08,night,0,inside);
  box(-3.45,2.18,0,.14,.72,5.36,plaster,0,inside);
  box(0,2.18,-2.61,7.1,.72,.15,plaster,0,inside);
  for(const [x,z] of [[-1.6,.7],[2.12,1.11],[2.06,-1.8]]){
   cyl(x,2.48,z,.34,.34,.065,warm,inside);contact(x,.051,z,4,3);
  }
  const outdoors=materials.panorama('residential_garden');inside.add(outdoors);
  box(0,-.17,0,7.3,.33,5.6,night,.1);box(0,0,0,7.1,.08,5.4,floor);
  box(0,.96,-2.61,7.1,1.9,.15,white);box(-3.45,.96,0,.15,1.9,5.35,white);
  box(.61,.86,-1.31,.12,1.68,2.58,white);box(2.55,.86,-.56,1.84,1.68,.13,white);
  box(1.1,2.24,-.56,1.06,.54,.13,white,0,inside);
  box(2.55,2.1,-.56,1.84,.85,.13,white,0,inside);
  box(.61,2.1,-1.31,.12,.87,2.58,white,0,inside);
  box(.61,1.87,2,.12,1.32,1.35,white,0,inside);
  box(.61,2.27,.63,.12,.54,1.47,white,0,inside);
  for(let z of [.02,1.34])box(.61,1,z,.17,2,.072,trim);
  box(.61,2,.68,.17,.078,1.4,trim);
  for(let x of [.7,1.61])box(x,1,-.56,.075,2,.16,trim);
  box(1.15,2,-.56,.98,.08,.17,trim);
  box(.61,.6,2,.12,1.2,1.35,white);
  for(let i=0;i<5;i++){box(-2.95+i*.69,.43,-2.14,.68,.78,.71,tile);box(-2.95+i*.69,.89,-1.806,.68,.14,.042,tile);box(-2.96+i*.69,.78,-1.76,.29,.03,.04,brass)}
  const cut=sink(-1.32,-2.09,1.04,-1,night,metal);
  cut(-1.57,-2.16,3.43,.662,.96,.14,tile);
  cut(-1.57,-2.14,3.54,.8,1.04,.08,white);
  box(-1.57,1.53,-2.5,3.54,.48,.06,night);box(-1.57,1.51,-2.44,3.4,.035,.04,warm);
  box(-1.42,.09,.96,3,.04,2.62,textile,.04);
  box(-2.78,.41,.82,.83,.49,2.42,soft,.09);box(-3.15,.85,.82,.24,.89,2.51,soft,.09);
  for(let i=0;i<3;i++){box(-2.7,.67,.03+.79*i,.7,.2,.77,soft,.09);box(-2.94,.97,.11+i*.68,.22,.45,.47,i===1?white:night,.1).rotation.z=.28}
  cyl(-1.39,.51,.86,.54,.54,.1,brass);cyl(-1.39,.3,.86,.12,.33,.41,tile);
  box(.31,.44,-.1,.26,.81,1.65,night);box(.31,.45,.74,.3,.86,.04,brass);
  box(2.27,.31,.94,1.75,.5,2.46,night,.1);box(2.27,.61,.94,1.78,.25,2.44,white,.1);
  box(2.27,.76,1.41,1.8,.19,1.54,soft,.08);
  for(let s of [-1,1])box(2.27+.42*s,.84,.13,.8,.2,.45,white,.09);
  box(2.47,.67,-.44,1.69,1.27,.14,brass,.05);
  box(2,.065,-1.59,2.57,.06,1.86,tile);
  box(2.52,.41,-1.71,1.6,.59,1.2,white,.18);box(2.52,.72,-1.71,1.38,.04,.96,water,.04);
  cyl(3.24,.94,-1.68,.026,.026,.63,metal);box(3.15,1.26,-1.68,.24,.053,.058,metal);
  for(let i=0;i<2;i++)cyl(2.01+i*.13,.83,-2.23,.044,.049,.18+.07*i,i?soft:night);
  for(let i=0;i<4;i++){cyl(-2.87+i*.18,1.18,-2.24,.071,.071,.27,textile);cyl(-2.87+i*.18,1.33,-2.24,.077,.077,.04,trim)}
  for(let i=0;i<3;i++)box(-1.39,.59+.043*i,.86,.46,.042,.28,i%2?white:night,.01).rotation.y=i*.18;
  for(let j=0;j<16;j++)box(1.75+j*.096,.71,-.34,.04,1.13,.043,trim);
  box(2.26,.886,1.95,1.81,.062,.36,textile,.023);
  box(-3.33,1.53,.81,.065,.66,1.58,trim);
  box(-3.29,1.53,.81,.026,.6,1.53,night);
  for(let j=0;j<3;j++){const moon=cyl(-3.26,1.53,.41+j*.42,.16,.16,.012,j===1?metal:white);moon.rotation.z=PI/2}
  for(let i=0;i<10;i++)box(3.47,.56,i*.52-2.32,.08,1.02,.04,brass);
  for(const [x,z] of [[-2.96,2.29],[3.22,2.32],[.15,-1.12]]){
   cyl(x,.31,z,.225,.16,.51,white);
   for(let j=0;j<9;j++){let leaf=globe(x+.18*cos(j*2.4),.84+j*.03,z+.18*sin(j*2.4),.11,mat('#497964'));leaf.scale.y=3;leaf.rotation.z=cos(j*2.4)*.68}
  }
  scene.add(new T.HemisphereLight(0xefedff,0xa7cddd,1.45));sun(0xffe6c6,3.3,3,7,5);
  light(0xffba70,3,-2,1.8,-1.8);light(0x55dbff,3,2,2,-1.3);
  const marker=group(),border=ring(0,0,0,.26,.022,mint,marker);border.rotation.x=PI/2;
  const dot=shape(new T.OctahedronGeometry(.15),mint,0,.27,0,marker);
  const scan=box(0,.1,0,.024,.1,5.3,mint);
  const views=[[-1.42,.85,.22],[2.12,1.4,-.54],[2.5,-1.7,1.52]];
  let target=chosen(),center=new V(),a=0,focus=0,focusTarget=0,begin=0;
  function action(i){
   target=i;reset();begin=performance.now();focusTarget=1;
   marker.position.set(views[i][0],1.28,views[i][1]);
   status(['Séjour · sol et mobilier','Chambre · murs et literie','Salle de bains · sanitaires'][i])
  }
  action(target);focusTarget=0;
  return {action,interior(on){inside.visible=on;marker.visible=!on;scan.visible=false},home(){focusTarget=0;status('Vue d’ensemble')},update(now,dt,incoming,mob){
   const [x,z,angle]=views[target],rot=focusTarget?angle:.22,s=reduce()?1:1-Math.exp(-dt*5);
   focus+=(focusTarget-focus)*s;
   center.lerp(new V(x*focus*.88,.45,z*focus*.88),s);
   a+=(rot-a)*s;
   const t=reduce()?1:min(1,(now-begin)/1700);scan.visible=!tour.active&&t<1;scan.position.x=7*t-3.5;dot.rotation.y=t*PI*2;
   const r=(mob?max(11,7.65/camera.aspect):max(9.5,12.3/camera.aspect))*(1-.38*focus)*(1-zoom)+incoming*3;
   const elev=clamp(.81+tilt+(target===2?.24*focus:0),.45,1.28);
   camera.position.set(center.x+r*sin(a+yaw+incoming*.32)*cos(elev),center.y+r*sin(elev),center.z+r*cos(a+yaw+incoming*.32)*cos(elev));
   camera.lookAt(center);camera.fov=mob?65:52;return t<1||Math.abs(rot-a)>.001||Math.abs(focus-focusTarget)>.001
  }}
 }

 function bowling(){
  scene.background=new T.Color('#100b24');scene.environmentIntensity=.22;
  const floor=mat('#d0916d',.29,.1,grain(true)),gutter=mat('#161329',.29,.38),rim=glow('#ff86e6'),blue=glow('#92caff'),red=mat('#fc1744'),white=mat('#fff9ec',.22,.04);
  finish(floor,'oak_veneer_01',.6);floor.color.set('#ffe0bd');floor.roughness=.33;
  materials.gloss(0,.006,-2,3.9,20.94,.34);
  const felt=finish(mat('#30254c',.84),'rough_linen');
  box(0,-.13,10.36,24,.25,4,felt);
  box(0,2.4,11.86,24,5.1,.2,gutter);box(0,5.1,0,24,.2,25,gutter);
  for(let x=-10;x<=10;x+=2){
   box(x,2.33,11.6,.045,4.74,.07,x%4?blue:rim);
   box(x,.49,10.46,1.95,.88,1.1,felt,.09);
   box(x,1.1,10.88,1.95,.67,.27,felt,.06)
  }
  for(const sign of [-1,1]){
   box(sign*12,2.1,0,.14,6,26,gutter);
   for(let j=0;j<6;j++)box(sign*11.83,.8+j*.42,0,.035,.063,25,j%2?rim:blue);
   sparkle(sign*2.2,2.14,-11.72,2.6,sign<0?0xff2494:0x328fff,.76)
  }
  const pinGeo=new T.LatheGeometry([[0,0],[.128,0],[.181,.14],[.19,.28],[.15,.44],[.085,.64],[.08,.76],[.115,.91],[.106,1.02],[.068,1.07],[0,1.09]].map(p=>new T.Vector2(...p)),lite?10:28);
  for(let n=-2;n<=2;n++){
   const x=n*4.8;
   box(x,-.17,-2,3.92,.34,21,floor);for(let i=-6;i<=6;i++)box(x+i*.297,.002,-2,.009,.004,20.9,gutter);
   for(let side of [-1,1]){
    box(x+side*2.14,-.11,-2,.38,.16,21,gutter);
    box(x+side*2.37,.014,-2,.072,.064,21,n%2?rim:blue);
   }
   for(let j=-3;j<=3;j++)box(x+j*.43,.01,-.1+Math.abs(j)*.22,.096,.008,.18,gutter).rotation.y=.78;
   box(x,1.86,-12.1,4.8,3.72,.19,gutter);
   for(let y of [.22,2.14,3.55])box(x,y,-11.99,4.64,.045,.02,n%2?blue:rim);
   if(n!==0)for(let k=0;k<4;k++){
    let sideX=x+(k-1.5)*.55;
    shape(pinGeo,white,sideX,0,-9);
    cyl(sideX,.701,-9,.088,.09,.07,red);
   }
  }
  const screen=glow('white');
  function board(text){
   screen.map?.dispose();
   screen.map=surface(512,c=>{c.fillStyle='#16082c';c.fillRect(0,0,512,512);c.fillStyle='#fff5ff';c.font='bold 232px sans-serif';c.textAlign='center';c.shadowColor='#ff29dd';c.shadowBlur=28;c.fillText(text,256,339,470)});
   screen.needsUpdate=true
  }
  portal.querySelectorAll('.actions3d')[3].querySelectorAll('button').forEach(b=>b.disabled=false);
  board('LANEVO');
  shape(new T.PlaneGeometry(4.5,1.22),screen,0,2.86,-11.9);
  for(let j=0;j<9;j++){box(0,4.8,-13+j*2.8,24,.08,.1,j%2?rim:blue)}
  const pins=[];
  for(let row=0;row<4;row++)for(let j=0;j<=row;j++){
   const x=(j-row/2)*.66,z=-7.6-row*.64,p=group(x,0,z);
   shape(pinGeo,white,0,0,0,p);for(let y of [.665,.735])cyl(0,y,0,.089,.092,.032,red,p);
   pins.push({p,x,z,row})
  }
  const shade=glow('#28132b');shade.transparent=true;shade.opacity=.47;
  const shadow=cyl(0,.01,0,.34,.34,.005,shade);
  shadow.userData.moving=true;
  const ball=group(0,.39,3.25);
  globe(0,0,0,.39,mat('#8432df',.16,.52),ball);
  for(let [x,y] of [[-.08,.16],[.09,.16],[0,-.04]])globe(x,y,Math.sqrt(.39**2-x*x-y*y)-.024,.049,gutter,ball);
  scene.add(new T.HemisphereLight(0xffecff,0x927ac1,1.65));sun(0xffeeff,1.65,3,6,4,13);
  light(0x9835ff,24,-2,2,-1);light(0x29bfff,24,2,1.8,-8);light(0xff37a3,23,-2,1.6,-9);
  let launch=null,track=0,finished=false;
  function action(i){
   if(launch!==null&&!finished)return;
   track=(i-1)*1.12;launch=performance.now();finished=false;
   portal.querySelectorAll('.actions3d')[3].querySelectorAll('button').forEach(b=>b.disabled=!reduce());
   board('01');status('Boule en piste');reset()
  }
  return {action,update(now,dt,incoming,mob){
   const t=launch===null?0:reduce()?3.4:min(3.4,(now-launch)/1000);
   const roll=min(1,t/2.39),path=15.15*roll;
   ball.position.set(track*roll*(1.5-.5*roll),.39,3.25-path);ball.rotation.x=-path/.39;
   shadow.position.set(ball.position.x,.01,ball.position.z);
   if(launch!==null&&(!finished||t<2.8))renderer.shadowMap.needsUpdate=true;
   let score=0;
   for(const {p,x,z,row} of pins){
    const hit=Math.abs(x-track)<.44+row*.53;
    const k=hit?clamp((path+z-2.76)/3,0,1):0,dir=Math.sign(x-track)||1;
    p.rotation.z=-dir*1.52*k;p.rotation.x=-.24*k;
    p.position.set(x+dir*k*(.28+row*.12),.18*k+.24*sin(PI*k),z-k*1.04);
    if(k>0)score++
   }
   if(!finished&&t>2.42){finished=true;portal.querySelectorAll('.actions3d')[3].querySelectorAll('button').forEach(b=>b.disabled=false);board(score===10?'STRIKE':score+' / 10');status(score===10?'Strike ! 10 quilles':score+' quilles sur 10')}
   const dolly=clamp((t-.05)/2.62,0,1);const walk=6.9*dolly*dolly*(3-2*dolly);
   const compact=clamp((720-host.clientHeight)/340,0,1)*(1-dolly);
   camera.position.set(yaw*6+track*.3,1.43+tilt*1.35+incoming,6.95-walk-zoom*4+incoming*1.6+1.32*compact);
   camera.lookAt(0,.38-1.06*compact,-3.3-walk*.76);camera.fov=mob?65:46;
   return launch!==null&&t<3.4
  }}
 }

 function terrace(){
  const walnut=mat('#713d2a',.6,0,grain(true)),brass=mat('#e5a152',.31,.65),linen=mat('#fff6de'),frame=mat('#24221f'),green=mat('#285844'),clay=mat('#b46243'),pearl=glow('#fff2ac'),wine=mat('#55212b',.21,.2);
  const sunset=materials.panorama('venice_sunset');sunset.rotation.y=-.63;
  finish(walnut,'oak_veneer_01',1.45);walnut.color.set('#d69271');finish(green,'rough_linen',.8);
  materials.gloss(0,.046,0,15,15,.12);
  for(let x=-7;x<=7;x+=.32)box(x,.59,7.71,.033,1.13,.03,brass);
  box(0,1.16,7.71,14.4,.08,.09,frame);
  for(const sign of [-1,1])box(sign*5.63,.49,0,.18,.97,16,walnut);
  for(let i=0;i<32;i++)box(i*.58-9,0,0,.573,.08,16,walnut);

  const greens=['#46834a','#648649','#275535','#829448'].map(color=>{
   const m=mat(color,.46);m.side=T.DoubleSide;return m
  });
  const petal=new T.PlaneGeometry(1,1,4,10),verts=petal.attributes.position;
  for(let i=0;i<verts.count;i++){
   const u=verts.getX(i)*2,t=verts.getY(i)+.5,b=Math.pow(max(0,sin(t*PI)),.78);
   verts.setXYZ(i,t*t*.63+.11*t+.08*b*Math.abs(u),1.6*t-.66*t**4+.07*b*cos(4*u),.195*b*u)
  }
  petal.computeVertexNormals();
  function plant(x,z,size){
   let g=group(x,0,z);g.scale.setScalar(size);
   cyl(0,.39,0,.4,.29,.78,clay,g);
   cyl(0,.777,0,.365,.36,.027,frame,g);
   ring(0,.777,0,.385,.026,clay,g).rotation.x=PI/2;
   for(let j=0;j<(lite?11:21);j++){
    const a=2.4*j,b=group(0,.77,0,g);b.rotation.y=a;
    const leaf=shape(petal,greens[j%4],0,0,0,b);
    leaf.scale.set(.63+.45*cos(j*71)**2,.77+.97*sin(j*91)**2,.85);
    leaf.rotation.z=-.42+.66*cos(j*74)**2
   }
  }
  for(const s of [-1,1]){
   for(const z of [-5,-1,3]){box(s*4.4,2,z,.2,4.2,.2,frame);plant(s*3.86,z+.35,1.35)}
   box(s*4.4,4,0,.22,.21,12,frame)
  }
  for(let i=0;i<9;i++)box(0,4,-5+i*1.1,9,.22,.13,walnut);
  for(let i=0;i<6;i++)plant(i*1.5-3.8,-5.7,1.1+.36*cos(i));
  const bulbs=[];
  for(let j=0;j<4;j++)for(let i=-9;i<=9;i++){
   let y=3.12+i*i*.009,z=-4.5+j*2.15;
   box(i*.48,y,z,.49,.023,.023,frame).rotation.z=.037*i;
   if(i%2===0){cyl(i*.48,y-.09,z,.035,.035,.19,brass);globe(i*.48,y-.23,z,.073,pearl);if(!lite)bulbs.push(sparkle(i*.48,y-.23,z,.9,0xffbb60))}
  }
  function chair(x,z,a){
   const g=group(x,0,z);g.rotation.y=a;
   cyl(0,.57,0,.32,.32,.105,green,g);
   for(let s of [-1,1])for(let t of [-1,1])cyl(s*.205,.32,t*.195,.023,.029,.55,brass,g);
   for(let i=-4;i<=4;i++)cyl(sin(i*.26)*.31, .87,cos(i*.26)*.31,.016,.016,.62,walnut,g);
   const arc=shape(new T.TorusGeometry(.31,.041,6,24,2.13),brass,0,1.18,0,g);arc.rotation.x=PI/2;arc.rotation.z=.51
  }
  function dine(x,z){
   contact(x,.054,z,5.2,3.6,.73);
   sparkle(x,1.2,z+.34,.68,0xffb955,.8);
   cyl(x,.93,z,.89,.87,.084,walnut);cyl(x,.88,z,.875,.87,.035,brass);cyl(x,.48,z,.09,.19,.86,frame);
   cyl(x,.11,z,.41,.42,.08,brass);
   for(let s of [-1,1]){
    chair(x+s*1.1,z,-s*1.57);
    cyl(x+s*.53,1,z,.237,.213,.047,linen);
    ring(x+s*.53,1.025,z,.194,.006,brass).rotation.x=PI/2;
    box(x+s*.53,1.04,z,.25,.026,.13,green,.01);
    for(let d of [-1,1])box(x+s*.53,.99,z+d*.291,.3,.012,.023,brass);
    cyl(x+s*.34,1.08,z+s*.34,.011,.013,.21,brass);
    cyl(x+s*.34,1.24,z+s*.34,.088,.062,.14,wine)
   }
   cyl(x,1.11,z,.105,.15,.29,clay);for(let i=0;i<5;i++){
    let dx=.1*sin(i*2.4),dz=.1*cos(i*2.4);
    cyl(x+dx,1.38,z+dz,.01,.01,.49,green);
    globe(x+dx,1.6+.06*cos(i),z+dz,.09,i%2?linen:clay)
   }
   cyl(x,1.07,z+.34,.076,.092,.18,pearl);
   globe(x,1.19,z+.34,.026,pearl).scale.y=1.8
  }
  dine(0,1);dine(-1.77,-2.62);dine(1.81,-2.62);
  const sign=surface(512,c=>{c.fillStyle='#153029';c.fillRect(0,0,512,512);c.fillStyle='#ffe2ab';c.font='italic 204px Georgia,serif';c.textAlign='center';c.fillText('Amafolia',256,335,462)});
  shape(new T.PlaneGeometry(3.1,.83),glow('white',sign),0,2.48,-5.4);
  for(const x of [-1.46,1.46])box(x,3.41,-5.43,.038,1.2,.04,brass);
  if(!lite){
   const parts=[];scene.updateMatrixWorld(true);
   scene.traverse(o=>{if(o.isMesh&&o.parent.isGroup)parts.push(o)});
   for(const part of parts)scene.attach(part)
  }
  const key=sun(0xffc48a,2.5,-4,4,4,8),ambient=new T.HemisphereLight(0xffe6d2,0xffb29e,1);
  scene.add(ambient);
  const lights=[light(0xffa35c,6,0,2.22,1),light(0xffab5f,6,-2,2,-2.6),light(0xffae6c,6,2,2,-2.6)];
  let mode=chosen(),phase=mode;
  function action(i){mode=i;aim=[.39,-.06,-.41][i]}
  return {action,update(now,dt,incoming,mob){
   phase+=(mode-phase)*(reduce()?1:1-Math.exp(-dt*4));
   key.intensity=3.7*(1-phase/2);ambient.intensity=1.5-.57*phase;scene.environmentIntensity=.67-phase*.28;
   for(const l of lights)l.intensity=2+phase*3.85;
   sunset.material.color.setRGB(1-.479*phase,1-.47*phase,1-.417*phase);for(const b of bulbs)b.opacity=.12+.34*phase;
   const radius=(mob?5.25:4.85)*(1-zoom)+incoming*1.34,a=yaw+.24-incoming*.35;
   camera.position.set(radius*sin(a),1.92+tilt*2+incoming*.63,1+radius*cos(a));
   camera.lookAt(0,1.37,-.75);camera.fov=mob?65:46;return Math.abs(mode-phase)>.001
  }}
 }
 // Drive the real camera along the screen normal. Walking and orbit inputs
 // remain untouched so a reversed flight returns to the exact original pose.
 function focusScreen(){
  if(!actor||!scene||flight)return;
  pointer=screenPress=null;tour.freeze();
  const here=camera.position.clone(),orientation=camera.quaternion.clone(),fov=camera.fov;
  const closeUp=display.children.find(o=>o.userData.site);
  const {width,height}=closeUp.geometry.parameters;
  const turn=display.getWorldQuaternion(new T.Quaternion());
  const normal=new V(0,0,1).applyQuaternion(turn);
  const centre=closeUp.getWorldPosition(new V()),destination=new V();
  const inRoom=display.visible&&tour.active;
  // Limit travel to the clear space in front of the monitor. On narrow
  // screens widen the lens instead of backing through furniture or walls.
  const limit=[5.18,2.88,1.83,6,3.52][idx];
  // From a different room the shortcut should not fly through a partition.
  let obstructed=false;
  if(inRoom&&(idx===1||idx===2)){
   const meshes=[];scene.traverseVisible(o=>{if(o.isMesh)meshes.push(o)});
   const line=new T.Raycaster(here,centre.clone().sub(here).normalize(),.04,here.distanceTo(centre)-.02);
   obstructed=line.intersectObjects(meshes,false).length>0
  }
  const state={
   progress:0,inRoom,
   bounds(){
    const w=host.clientWidth,h=host.clientHeight;
    const scale=min(w*.91/width,h*.83/height);
    return {left:(w-width*scale)/2,top:(h-height*scale)/2,width:width*scale,height:height*scale}
   },
   paint(t){
    if(flight!==state)return;
    state.progress=t;
    if(!inRoom){
     // The project card is already on the viewing plane.
     canvas.style.transform='scale('+(1+.18*t)+')';
     return
    }
    const half=max(height/.83,width/(.91*camera.aspect))*.5;
    const reach=min(limit,half/Math.tan(fov*PI/360));
    destination.copy(centre).addScaledVector(normal,reach);
    let u=t;
    if(obstructed){
     canvas.style.opacity=String(1-Math.sin(t*PI)**6);
     u=t<.5 ? 0 : .88+.12*(2*t-1)
    }
    camera.position.lerpVectors(here,destination,u);
    camera.quaternion.copy(orientation).slerp(turn,1-(1-u)**2);
    camera.fov=fov+(Math.atan(half/reach)*360/PI-fov)*u;
    camera.updateProjectionMatrix();renderer.render(scene,camera)
   },
   release(){
    if(flight!==state)return;
    camera.position.copy(here);camera.quaternion.copy(orientation);camera.fov=fov;
    canvas.style.removeProperty('transform');canvas.style.removeProperty('opacity');
    flight=null;last=0;draw()
   }
  };
  flight=state;
  if(lite&&inRoom&&!fast&&!reduce()){fast=true;resize()}
  return state
 }
 return {show,hide,focusScreen,warm,beginReturn,endReturn}
}
