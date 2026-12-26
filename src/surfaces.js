// The page can start the selected material downloads while Three.js is in flight.
export const surfaces=[
 ['oak_veneer_01','marble_01','white_plaster_02','residential_garden'],
 ['rough_linen','marble_01'],
 ['wood_floor','rough_linen','marble_01','oak_veneer_01','white_plaster_02','residential_garden'],
 ['oak_veneer_01','rough_linen'],
 ['oak_veneer_01','rough_linen','venice_sunset']
];
export const panoramas=new Set(['residential_garden','venice_sunset']);

export function primeSurfaces(index,full,images,includeKitchen=false){
 const needed=new Set();
 // The jewellery project shares marble with the kitchen. Keep the next
 // project's images available without creating any WebGL textures yet.
 const names=includeKitchen?[...surfaces[index],...surfaces[0]]:surfaces[index];
 for(const name of names){
  for(const suffix of full&&!panoramas.has(name)?['','-n','-r']:['']){
   const id=name+suffix;
   needed.add(id);
   if(images.has(id))continue;
   const image=new Image();
   image.decoding='async';
   image.fetchPriority='low';
   image.src='/assets/atelier/'+id+'.webp';
   images.set(id,image);
  }
 }
 for(const id of images.keys())if(!needed.has(id))images.delete(id)
}
