import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Locally encoded CC0 maps, https://polyhaven.com/a/ followed by each asset name.
// Only warm the selected petal. Keep shared surfaces across visits, release
// unused panoramas on a room change, and clear the library after leaving.
import {surfaces,panoramas} from './surfaces.js';
export function textureLibrary(renderer,compact,images=new Map()){
 const cpu=!renderer.isWebGLRenderer,cache=new Map(),ready=new Set(),owned=new WeakSet();
 const kinds=cpu?[['map','']]:[['map',''],['normalMap','-n'],['roughnessMap','-r']];
 let timer;
 function fetchMap(id,use,early=false){
  if(cache.has(id))return cache.get(id);
  const image=images.get(id)||new Image();
  images.delete(id);
  if(!image.src || (image.complete&&!image.naturalWidth)){
   image.decoding='async';
   image.fetchPriority=early?'low':'auto';
   image.src='/assets/atelier/'+id+'.webp';
  }
  const promise=image.decode().then(()=>{
   if(cache.get(id)!==promise)return;
   const map=new T.Texture(image);map.needsUpdate=true;
   if(use==='map')map.colorSpace=T.SRGBColorSpace;
   map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=compact?2:4;
   owned.add(map);ready.add(id);
   if(early&&cpu)renderer.prepareTexture(map);
   return map
  }).catch(()=>{if(cache.get(id)===promise)cache.delete(id);return null});
  cache.set(id,promise);return promise
 }
 function drop(id){
  const task=cache.get(id);cache.delete(id);ready.delete(id);
  task?.then(map=>map?.dispose())
 }
 function dispose(){
  clearTimeout(timer);images.clear();
  for(const id of cache.keys())drop(id)
 }
 function release(){
  clearTimeout(timer);
  timer=setTimeout(dispose,18000)
 }
 function select(index,early=false){
  clearTimeout(timer);
  const list=surfaces[index];
  for(const id of compact?cache.keys():panoramas)if(!list.includes(id.replace(/-[nr]$/,'')))drop(id);
  for(const id of list){
   if(panoramas.has(id))fetchMap(id,'map',early);
   else for(const [key,end] of kinds)fetchMap(id+end,key,early)
  }
  if(index!==1)images.clear();
  if(early)release()
 }
 const settled=()=>Promise.all(cache.values());
 return {fetchMap,kinds,select,release,dispose,settled,ready:id=>ready.has(id),owns:map=>owned.has(map)}
}

export function finishes(scene,renderer,redraw,compact,library,fallback){
 const cpu=!renderer.isWebGLRenderer,{fetchMap,kinds}=library;
 let alive=true,mirror;
 function finish(m,id,strength=.65){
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
  const sky=new T.Mesh(geo,m);sky.visible=false;sky.userData.panorama=true;sky.raycast=()=>{};scene.add(sky);
  fetchMap(id,'map').then(tex=>{
   if(!alive)return;
   if(!tex){scene.environment=fallback();redraw();return}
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
   // Preserve the vertex indices of cylinders, rings, leaves and spheres.
   const indexed=items.every(item=>item.geometry.index);
   const geos=items.map(o=>(!indexed&&o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix));
   const geo=mergeGeometries(geos);geos.forEach(g=>g.dispose());if(!geo)continue;
   for(const o of items)root.remove(o);
   const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  }
 }
 return {finish,panorama,gloss,batch,reflections(on){if(mirror)mirror.visible=on},dispose(){
  alive=false;mirror?.dispose();scene.userData.exterior?.dispose()
 }}
}
