// CPU path for browsers with no WebGL2. Project the same meshes with a depth
// buffer, perspective-correct UVs and vertex lighting, at a lower resolution.
import {Frustum,Vector3,Matrix3,Matrix4} from 'three';
export function softwareRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),textures=new WeakMap();
 let dpr=1,w,h,depth,img,px;
 const frustum=new Frustum();
 const v=new Vector3(),n=new Vector3(),mv=new Matrix4(),normal=new Matrix3();
 let focal;
 function triangle(a,b,c,tex){
  const ax=a.x,ay=a.y,dx=b.x-ax,dy=b.y-ay,ex=c.x-ax,ey=c.y-ay;
  const det=dx*ey-dy*ex;if(det>-.0001)return;
  const x0=Math.max(0,Math.ceil(Math.min(ax,b.x,c.x))),x1=Math.min(w-1,Math.floor(Math.max(ax,b.x,c.x)));
  const y0=Math.max(0,Math.ceil(Math.min(ay,b.y,c.y))),y1=Math.min(h-1,Math.floor(Math.max(ay,b.y,c.y)));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const j=((x-ax)*ey-(y-ay)*ex)/det;if(j<0||j>1)continue;
   const k=((y-ay)*dx-(x-ax)*dy)/det,i=1-j-k;if(k<0||i<0)continue;
   const p=y*w+x,z=i*a.z+j*b.z+k*c.z;if(depth[p]>=z)continue;
   depth[p]=z;
   let r=a.r*i+b.r*j+c.r*k,g=a.g*i+b.g*j+c.g*k,bv=a.b*i+b.b*j+c.b*k;
   if(tex){
    let u=(i*a.u+j*b.u+k*c.u)/z,t=(i*a.v+j*b.v+k*c.v)/z;
    u-=Math.floor(u);t-=Math.floor(t);
    const q=4*(Math.min(tex.width-1,Math.max(0,u*tex.width|0))+tex.width*Math.min(tex.height-1,Math.max(0,(1-t)*tex.height|0)));
    r*=tex.data[q]/255;g*=tex.data[q+1]/255;bv*=tex.data[q+2]/255
   }
   px[p*4]=r;px[p*4+1]=g;px[p*4+2]=bv;
  }
 }
 function project(p){
  const d=1/p.Z;
  return {x:w*.5+focal*p.X*d,y:h*.5-focal*p.Y*d,z:d,u:p.U*d,v:p.V*d,r:p.r,g:p.g,b:p.b}
 }
 function clipped(a,b,c,tex){
  const poly=[];
  for(const [p,q] of [[a,b],[b,c],[c,a]]){
   if(p.Z>=.06)poly.push(p);
   if((p.Z>=.06)!==(q.Z>=.06)){
    const t=(.06-p.Z)/(q.Z-p.Z),r={};
    for(const key of ['X','Y','Z','U','V','r','g','b'])r[key]=p[key]+t*(q[key]-p[key]);
    poly.push(r)
   }
  }
  for(let j=2;j<poly.length;j++)triangle(project(poly[0]),project(poly[j-1]),project(poly[j]),tex)
 }
 return {
 shadowMap:{},setPixelRatio(v){dpr=v},
 setSize(x,y){
  w=canvas.width=Math.floor(x*dpr);h=canvas.height=Math.floor(y*dpr);
  depth=new Float32Array(w*h);img=ctx.createImageData(w,h);px=img.data
 },
 render(scene,camera){
  camera.updateMatrixWorld();scene.updateMatrixWorld();depth.fill(0);frustum.setFromProjectionMatrix(mv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  focal=h*.5*camera.projectionMatrix.elements[5];
  const bg=scene.background.getHex();
  new Uint32Array(px.buffer).fill(0xff000000|((bg&255)<<16)|(bg&65280)|(bg>>16));
  const strength=.48+scene.environmentIntensity*.64;
  scene.traverseVisible(o=>{
   if(!o.isMesh)return;
   if(!frustum.intersectsObject(o))return;
   const mat=o.material,geo=o.geometry,attributes=geo.attributes,pos=attributes.position,uv=attributes.uv;
   let tex;
   if(mat.map){
    tex=textures.get(mat.map);
    if(!tex){
     let c=mat.map.image;
     if(!c.getContext){
      const temp=document.createElement('canvas');temp.width=Math.min(1024,c.width);temp.height=temp.width*c.height/c.width;
      const paint=temp.getContext('2d');paint.drawImage(c,0,0,temp.width,temp.height);c=temp
     }
     tex=c.getContext('2d').getImageData(0,0,c.width,c.height);textures.set(mat.map,tex)
    }
   }
   mv.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);
   normal.getNormalMatrix(mv);
   const hex=mat.color.getHex(),R=hex>>16,G=(hex>>8)&255,B=hex&255,points=[];
   for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(mv);
    n.fromBufferAttribute(attributes.normal,i).applyNormalMatrix(normal);
    const lambert=Math.max(0,n.x*.49+n.y*.71+n.z*.51);
    const spec=mat.isMeshBasicMaterial?0:Math.pow(Math.max(0,n.x*.27+n.y*.41+n.z*.87),18)*(18+175*mat.metalness);
    const light=mat.isMeshBasicMaterial?1:strength*(.66+.85*lambert+.13*n.y)+.07;
    const pt={X:v.x,Y:v.y,Z:-v.z,U:uv.getX(i),V:uv.getY(i),r:R*light+spec,g:G*light+spec,b:B*light+spec};
    pt.screen=pt.Z>.06?project(pt):null;points.push(pt)
   }
   const ix=geo.index?.array;
   for(let i=0;i<(ix?ix.length:pos.count);i+=3){
    const a=points[ix?ix[i]:i],b=points[ix?ix[i+1]:i+1],c=points[ix?ix[i+2]:i+2];
    if(a.screen&&b.screen&&c.screen)triangle(a.screen,b.screen,c.screen,tex);
    else if(a.screen||b.screen||c.screen)clipped(a,b,c,tex)
   }
  });
  ctx.putImageData(img,0,0)
 }}
}
