import {Vector3,Quaternion,Euler,MathUtils} from 'three';
const {sin,cos,min,max,hypot}=Math;
const {clamp}=MathUtils;
// Height, spawn X/Z, horizontal bounds and solid footprints with shoulder clearance.
const tours=[
 [1.59,1.08,4.82,[-4.36,4.14,-1.05,7.38],[[-1.71,2.7,-.54,2.14]]],
 [0,0,5.7,[-5.24,5.24,-4.1,8.35],[[-2.52,2.52,-2.52,2.52]]],
 [1.42,-.57,2.29,[-3.14,3.19,-2.32,2.38],[
  [-3.6,.24,-3,-1.52],[-3.6,-2.15,-.64,2.57],[-2.08,-.71,.19,1.54],
  [.33,.81,-3,.12],[-.07,.6,-.94,.97],[.36,.88,1.43,3],[1.38,3.7,-.78,-.34],[1.22,3.4,-.54,2.34],[1.51,3.59,-2.55,-.89]
 ]],
 [1.57,0,6.45,[-6.78,6.78,-10.78,8.05],[[-1.47,1.47,-10,-7.12],[-.53,.53,2.72,3.78],[-6.05,-3.55,-9.6,-8.4],[3.55,6.05,-9.6,-8.4]]],
 [1.58,1.12,5.1,[-3.86,3.86,-4.8,6.85],[[-1.7,1.7,-.14,2.16],[-3.49,-.13,-3.8,-1.46],[.13,3.49,-3.8,-1.46],
  [-4.6,-3.15,-1.4,.15],[3.15,4.6,-1.4,.15],[-4.6,-3.15,2.57,4.1],[3.15,4.6,2.57,4.1]]]
];
export function navigator3D(portal,camera,draw,reduce,activeIndex,onMode){
 const pad=portal.querySelector('.walk-pad'),knob=pad.querySelector('span'),toggle=portal.querySelector('.walk-switch');
 const help=portal.querySelector('.walk-help'),keys=new Set();
 const pos=new Vector3(),from=new Vector3(),rot=new Quaternion(),look=new Euler(0,0,0,'YXZ');
 let walking=false,sx=0,sz=0,stick=null,drag=null,dir=0,tilt=0,angle=0,pitch=0,gait=0,clock=0,phase=1,fov=60,zoom=0;
 function release(){
  drag=stick=null;sx=sz=0;knob.style.transform='';keys.clear()
 }
 function spawn(){
  const i=activeIndex(),[height,x,z]=tours[i];pos.set(x,height,z);
  angle=dir=i===2?.37:Math.atan2(x,z);pitch=tilt=[-.14,0,-.24,-.14,-.095][i];zoom=gait=clock=0;
 }
 function mode(next){
  if(next===walking||(next&&activeIndex()<0))return;
  walking=next;release();
  from.copy(camera.position);rot.copy(camera.quaternion);fov=camera.fov;
  phase=reduce()?1:0;
  if(next)spawn();
  portal.classList.toggle('walking',next);toggle.setAttribute('aria-pressed',String(next));
  toggle.querySelector('span').textContent=next?'Retour au projet':'Visite libre';
  help.textContent=(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches||portal.clientWidth<760)?'Joystick pour avancer · Glissez pour regarder':'ZQSD ou flèches pour marcher · Glissez pour regarder';
  onMode(next);draw()
 }
 toggle.onclick=()=>mode(!walking);
 function push(e){
  const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
  const r=b.width*.31,d=max(hypot(x,y),r);
  sx=x/d;sz=y/d;knob.style.transform='translate('+sx*r+'px,'+sz*r+'px)';draw()
 }
 pad.onpointerdown=e=>{if(stick!==null)return;stick=e.pointerId;pad.setPointerCapture(stick);push(e)};
 pad.onpointermove=e=>{if(e.pointerId===stick)push(e)};
 pad.onpointercancel=pad.onlostpointercapture=pad.onpointerup=e=>{
  if(e.pointerId===stick){stick=null;sx=sz=0;knob.style.transform='';draw()}
 };
 const dirs={z:[0,-1],w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],q:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]};
 portal.addEventListener('keydown',e=>{
  if(portal.classList.contains('browsing')||e.target.matches('input,textarea')||e.ctrlKey||e.altKey||e.metaKey||activeIndex()<0)return;
  const k=e.key.toLowerCase();
  if(k==='escape'&&walking){e.preventDefault();e.stopPropagation();mode(false);return}
  if(!Object.hasOwn(dirs,k)||(!walking&&k.startsWith('arrow')))return;
  e.stopPropagation();e.preventDefault();if(!walking)mode(true);keys.add(k);draw()
 },true);
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 window.addEventListener('blur',release);document.addEventListener('visibilitychange',release);
 return {
  get active(){return walking},
  freeze(){release();dir=angle;tilt=pitch},
  stop(){mode(false);phase=1;release()},
  home(){spawn();draw()},
  adjust(delta){zoom=clamp(zoom+delta,-.14,.36);draw()},
  down(e){if(drag)return;drag=[e.pointerId,e.clientX,e.clientY,dir,tilt]},
  move(e){
   if(!drag||drag[0]!==e.pointerId)return;
   dir=drag[3]+(drag[1]-e.clientX)*min(.007,5/portal.clientWidth);
   tilt=clamp(drag[4]+(drag[2]-e.clientY)*.005,-1.28,1.28);draw()
  },
  up(e){if(drag?.[0]===e.pointerId)drag=null},
  update(dt){
   let more=false;
   if(walking){
    const i=activeIndex(),[height,,,bounds,walls]=tours[i],ease=reduce()?1:1-Math.exp(-dt*19);
    angle+=(dir-angle)*ease;pitch+=(tilt-pitch)*ease;
    let x=sx,z=sz;for(const k of keys){x+=dirs[k][0];z+=dirs[k][1]}
    const length=hypot(x,z),pace=min(1,length),distance=min(dt,.083)*[2.45,2.6,1.56,3.94,2.38][i]/max(1,length);
    const dx=(cos(angle)*x+sin(angle)*z)*distance,dz=(-sin(angle)*x+cos(angle)*z)*distance;
    const free=(x,z)=>!walls.some(([l,r,t,b])=>x>l&&x<r&&z>t&&z<b);
    if(free(pos.x+dx,pos.z))pos.x=clamp(pos.x+dx,bounds[0],bounds[1]);
    if(free(pos.x,pos.z+dz))pos.z=clamp(pos.z+dz,bounds[2],bounds[3]);
    gait+=(pace-gait)*ease;clock+=dt*pace*10;
    camera.position.copy(pos);camera.position.y=height+(reduce()?0:.016*gait*sin(clock));
    look.set(pitch,angle,0,'YXZ');camera.quaternion.setFromEuler(look);camera.fov=(camera.aspect<.94?77:67)*(1-zoom);
    more=length>0||gait>.01||Math.abs(angle-dir)+Math.abs(pitch-tilt)>.0005
   }
   if(phase<1){
    phase=min(1,phase+dt*1.12);
    const s=1-phase*phase*(3-2*phase);
    camera.position.lerp(from,s);camera.quaternion.slerp(rot,s);camera.fov+=(fov-camera.fov)*s;more=true
   }
   return more
  }
 }
}
