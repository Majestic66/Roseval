import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Locally encoded CC0 maps, https://polyhaven.com/a/ followed by each asset name.
// Only request the finishes visible in this room. Keep one GPU copy per map.
export function finishes(scene,renderer,redraw,compact){
 const cpu=!renderer.isWebGLRenderer,cache=new Map();
 let alive=true,mirror;
 function fetchMap(id,use){
  if(cache.has(id))return cache.get(id);
  const image=new Image();
  image.decoding='async';image.src='/assets/atelier/'+id+'.webp';
  const promise=image.decode().then(()=>{
   if(!alive)return;
   const map=new T.Texture(image);map.needsUpdate=true;
   if(use==='map')map.colorSpace=T.SRGBColorSpace;
   map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=compact?2:4;
   return map
  }).catch(()=>null);
  cache.set(id,promise);return promise
 }
 function finish(m,id,strength=.65){
  const kinds=cpu?[['map','']]:[['map',''],['normalMap','-n'],['roughnessMap','-r']];
  Promise.all(kinds.map(([key,end])=>fetchMap(id+end,key))).then(maps=>{
   if(!alive||!maps[0])return;
   if(m.map?.isCanvasTexture)m.map.dispose();
   maps.forEach((value,i)=>{if(value)m[kinds[i][0]]=value});
   m.normalScale?.setScalar(strength);m.needsUpdate=true;redraw()
  });return m
 }
 function panorama(id){
  const m=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
  const geo=new T.SphereGeometry(32,40,22).scale(-1,1,1);
  const sky=new T.Mesh(geo,m);sky.visible=false;sky.raycast=()=>{};scene.add(sky);
  fetchMap(id,'map').then(tex=>{
   if(!tex||!alive)return;
   m.map=tex;m.needsUpdate=true;sky.visible=true;
   if(!cpu){
    const small=document.createElement('canvas');small.width=512;small.height=256;
    small.getContext('2d').drawImage(tex.image,0,0,512,256);
    const t=new T.CanvasTexture(small);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;
    scene.environment=t;scene.userData.exterior=t
   }
   redraw()
  });
  return sky
 }
 function gloss(x,y,z,w,d,opacity){
  if(cpu||compact||!renderer.extensions.has('EXT_color_buffer_float'))return;
  mirror=new Reflector(new T.PlaneGeometry(w,d),{textureWidth:448,textureHeight:304,clipBias:.003,multisample:0,color:0xbcbcbc});
  mirror.position.set(x,y,z);mirror.rotation.x=-Math.PI/2;
  mirror.material.transparent=true;mirror.material.depthWrite=false;
  mirror.material.fragmentShader=mirror.material.fragmentShader.replace('base.rgb, color ), 1.0','base.rgb, color ), '+opacity.toFixed(3));
  mirror.raycast=()=>{};scene.add(mirror)
 }
 // Merge only stationary solid objects. Moving pieces, lights and labels stay independent.
 function batch(root=scene){
  if(cpu)return;
  const buckets=new Map();
  root.updateMatrixWorld(true);
  for(const item of root.children){
   if(!item.isMesh||item.userData.moving||item.material.transparent||item.material.isMeshBasicMaterial||!item.visible)continue;
   if(!buckets.has(item.material))buckets.set(item.material,[]);
   buckets.get(item.material).push(item)
  }
  for(const [mat,items] of buckets){
   if(items.length<3)continue;
   const geos=items.map(o=>(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix));
   const geo=mergeGeometries(geos);geos.forEach(g=>g.dispose());if(!geo)continue;
   for(const o of items)root.remove(o);
   const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  }
 }
 return {finish,panorama,gloss,batch,degrade(){if(mirror)mirror.visible=false},dispose(){
  alive=false;mirror?.dispose();scene.userData.exterior?.dispose();cache.clear()
 }}
}
