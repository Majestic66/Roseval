// CPU path for browsers with no WebGL2. Project the same meshes with a depth
// buffer, perspective-correct UVs and vertex lighting, at a lower resolution.
import {Frustum,Vector3,Matrix3,Matrix4} from 'three';
export function softwareRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),textures=new WeakMap();
 let dpr=1,w,h,depth,img,px;
 const frustum=new Frustum();
 const v=new Vector3(),n=new Vector3(),mv=new Matrix4(),normal=new Matrix3();
 let focal;
 // A shared vertex buffer sized for the largest mesh, reused on every pass.
 const points=[];
 function point(){
  return {X:0,Y:0,Z:0,U:0,V:0,r:0,g:0,b:0,x:0,y:0,z:0,u:0,v:0}
 }
 const poly=[],edges=[point(),point()];
 function triangle(a,b,c,tex){
  const ax=a.x,ay=a.y,dx=b.x-ax,dy=b.y-ay,ex=c.x-ax,ey=c.y-ay;
  const det=dx*ey-dy*ex;if(det>-.0001)return;
  const x0=Math.max(0,Math.ceil(Math.min(ax,b.x,c.x))),x1=Math.min(w-1,Math.floor(Math.max(ax,b.x,c.x)));
  const y0=Math.max(0,Math.ceil(Math.min(ay,b.y,c.y))),y1=Math.min(h-1,Math.floor(Math.max(ay,b.y,c.y)));
  if(x0>x1||y0>y1)return;
  // Clip broad triangles to each scan line, retaining the exact edge tests.
  const wide=x1-x0>12,ab=dy?dx/dy:0,ac=ey?ex/ey:0,bc=c.y!==b.y?(c.x-b.x)/(c.y-b.y):0;
  for(let y=y0;y<=y1;y++){
   let start=x0,end=x1;
   const off=y-ay;
   if(wide){
    if(dy<0)end=Math.min(end,Math.ceil(ax+off*ab));
    else if(dy>0)start=Math.max(start,Math.floor(ax+off*ab));
    if(ey<0)start=Math.max(start,Math.floor(ax+off*ac));
    else if(ey>0)end=Math.min(end,Math.ceil(ax+off*ac));
    if(c.y<b.y)end=Math.min(end,Math.ceil(b.x+(y-b.y)*bc));
    else if(c.y>b.y)start=Math.max(start,Math.floor(b.x+(y-b.y)*bc));
   }
   for(let x=start;x<=end;x++){
   const j=((x-ax)*ey-off*ex)/det;if(j<0||j>1)continue;
   const k=(off*dx-(x-ax)*dy)/det,i=1-j-k;if(k<0||i<0)continue;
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
 }
 function project(p){
  const d=1/p.Z;
  p.x=w*.5+focal*p.X*d;p.y=h*.5-focal*p.Y*d;p.z=d;p.u=p.U*d;p.v=p.V*d;
  return p
 }
 function clipped(a,b,c,tex){
  let count=0;poly.length=0;
  for(let j=0;j<3;j++){
   const p=j===0?a:j===1?b:c,q=j===0?b:j===1?c:a;
   if(p.Z>=.06)poly.push(p);
   if((p.Z>=.06)!==(q.Z>=.06)){
    const t=(.06-p.Z)/(q.Z-p.Z),r=edges[count++];
    r.X=p.X+t*(q.X-p.X);r.Y=p.Y+t*(q.Y-p.Y);r.Z=p.Z+t*(q.Z-p.Z);
    r.U=p.U+t*(q.U-p.U);r.V=p.V+t*(q.V-p.V);
    r.r=p.r+t*(q.r-p.r);r.g=p.g+t*(q.g-p.g);r.b=p.b+t*(q.b-p.b);
    poly.push(project(r))
   }
  }
  for(let j=2;j<poly.length;j++)triangle(poly[0],poly[j-1],poly[j],tex)
 }
 function readTexture(map){
  let tex=textures.get(map);
    if(!tex){
     let c=map.image;
     if(!c.getContext){
      const temp=document.createElement('canvas');temp.width=Math.min(1024,c.width);temp.height=temp.width*c.height/c.width;
      const paint=temp.getContext('2d');paint.drawImage(c,0,0,temp.width,temp.height);c=temp
     }
     tex=c.getContext('2d').getImageData(0,0,c.width,c.height);textures.set(map,tex);
     if(c!==map.image)c.width=c.height=1
    }
  return tex
 }
 return {
 prepareTexture(map){
  // Readbacks only when there is time between animation frames.
  if('requestIdleCallback' in window)requestIdleCallback(t=>{
   if(t.timeRemaining()>5&&!textures.has(map))readTexture(map)
  })
 },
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
  let sky;
  function raster(o){
   if(!o.isMesh)return;
   if(!frustum.intersectsObject(o))return;
   const mat=o.material,geo=o.geometry,attributes=geo.attributes,pos=attributes.position,uv=attributes.uv;
   const tex=mat.map&&readTexture(mat.map);
   mv.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);
   normal.getNormalMatrix(mv);
   const hex=mat.color.getHex(),R=hex>>16,G=(hex>>8)&255,B=hex&255;
   while(points.length<pos.count)points.push(point());
   for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(mv);
    let spec=0,light=1;
    if(!mat.isMeshBasicMaterial){
     n.fromBufferAttribute(attributes.normal,i).applyNormalMatrix(normal);
     const lambert=Math.max(0,n.x*.49+n.y*.71+n.z*.51);
     const s=Math.max(0,n.x*.27+n.y*.41+n.z*.87),s2=s*s,s4=s2*s2,s8=s4*s4;
     spec=s8*s8*s2*(18+175*mat.metalness);
     light=strength*(.66+.85*lambert+.13*n.y)+.07
    }
    const pt=points[i];
    pt.X=v.x;pt.Y=v.y;pt.Z=-v.z;pt.U=uv.getX(i);pt.V=uv.getY(i);
    pt.r=R*light+spec;pt.g=G*light+spec;pt.b=B*light+spec;
    if(pt.Z>=.06)project(pt)
   }
   const ix=geo.index?.array;
   for(let i=0;i<(ix?ix.length:pos.count);i+=3){
    const a=points[ix?ix[i]:i],b=points[ix?ix[i+1]:i+1],c=points[ix?ix[i+2]:i+2];
    if(a.Z>=.06&&b.Z>=.06&&c.Z>=.06)triangle(a,b,c,tex);
    else if(a.Z>=.06||b.Z>=.06||c.Z>=.06)clipped(a,b,c,tex)
   }
  }
  // Draw the distant sky last so the depth buffer rejects hidden samples.
  scene.traverseVisible(o=>{if(o.userData.panorama)sky=o;else if(o.isMesh)raster(o)});
  if(sky)raster(sky);
  ctx.putImageData(img,0,0)
 }}
}
