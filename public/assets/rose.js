// One sheet for each petal. The spiral follows the golden angle, from the bud to the open corolla.
export function mesh(cols = 88, rows = 44, spread = false, positionsOnly = false) {
  const count = 22, stride = cols + 1;
  const vertices = new Float32Array(count * stride * (rows + 1) * 9);
  const Index = vertices.length / 9 > 65535 ? Uint32Array : Uint16Array;
  const elements = positionsOnly ? null : new Index(6 * count * rows * cols);
  const {cos, sin, sqrt, PI} = Math;
  // Column terms are shared by all rows, with exactly the original sampling.
  const columns = Array.from({length:cols+1},(_,i)=>{
    const x = .5 - .5 * cos(i * PI / cols), t = 2*x-1;
    return {x,t,edge:.13+.87*sqrt(Math.max(0,1-t*t))};
  });
  const waves = new Float64Array(cols+1);
  let v = 0, e = 0;
  for (let petal = 0; petal < count; petal++) {
    const turn = petal * 2.39996323;
    const k = (petal + 1) / count;
    const size = .011 + .825 * k;
    const height = .59 + .19*k - .61*k*k + .025 * sin(turn * 8);
    for(let i=0;i<=cols;i++)waves[i]=sin(7*columns[i].t+turn*2);
    function surface(i, y, power) {
      const {t,edge} = columns[i];
      const arc = turn + t * (1.87 - .59*k) * (.97 + .03*y) + .18 * y;
      const lip = y * y * y * y, wave = waves[i];
      const r = size * (.015 + .87 * power + (.107 + .18*k) * lip) *
         (.97 - .17*t*t + .12*t + .039*wave*y - .45*(1-edge)**2);
      const z = -.47 + height * (1-(1-y)**2) + .42*y - (.06+.13*k)*lip
         + y * ((.41+.26*k)*(edge-1) - .051*t + .051*(k+.23)*wave*y);
      // Same sheet, same vertex indices and UVs at both ends of the opening.
      if (!spread) return [cos(arc) * r, sin(arc) * r, z];
      if (petal<17) {
        const a=arc+.28*(1-k);
        const scale=.68+.1*k;
        return [cos(a)*r*scale,sin(a)*r*scale,z*.80+.12];
      }
      // Loosen the spiral from the stem out. Keep the asymmetry and rolled
      // lip of each of the five outermost petals in their golden-angle order.
      const slot=[4,2,0,3,1][petal-17];
      const axis=PI/2-slot*2*PI/5;
      const a=axis+t*(.74-.135*y)+.19*(1-y)+.045*wave*y;
      const radius=(.02+.96*(1-(1-y)**2)+.09*lip)
        *(.97-.14*t*t+.052*t+.028*wave-.32*(1-edge)**2);
      const depth=-.47+.73*(1-(1-y)**2)-.32*y+.16*lip
        +y*(.34*(edge-1)-.08*t+.049*wave*y)+.025*sin(turn*8);
      return [cos(a)*radius,sin(a)*radius,depth];
    }
    const offset = v / 9;
    for(let j=0;j<=rows;j++){
     const y=j/rows,power=1-(1-y)**2.68;
     for(let i=0;i<=cols;i++){
      const x=columns[i].x;
      const [px,py,pz] = surface(i,y,power);
      vertices[v] = px;
      vertices[v+1] = py;
      vertices[v+2] = pz;
      vertices[v+6] = x;
      vertices[v+7] = y;
      vertices[v+8] = k;
      v += 9;
      if (positionsOnly || j === rows || i === cols) continue;
      const f = offset + j * stride + i;
      elements[e++] = f;
      elements[e++] = f+1;
      elements[e++] = f+stride;
      elements[e++] = f+1;
      elements[e++] = f+1+stride;
      elements[e++] = f+stride;
     }
    }
    // Smooth normals from neighbouring samples, without re-evaluating the surface.
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const f = (offset + j*stride + i)*9;
      const l = i ? f-9 : f, r = i===cols ? f : f+9;
      const d = j ? f-9*stride : f, u = j===rows ? f : f+9*stride;
      const ax=vertices[r]-vertices[l], ay=vertices[r+1]-vertices[l+1], az=vertices[r+2]-vertices[l+2];
      const bx=vertices[u]-vertices[d], by=vertices[u+1]-vertices[d+1], bz=vertices[u+2]-vertices[d+2];
      const nx = ay*bz-az*by, ny = az*bx-ax*bz, nz = ax*by-ay*bx;
      const length = sqrt(nx*nx+ny*ny+nz*nz) || 1;
      vertices[f+3] = nx/length;
      vertices[f+4] = ny/length;
      vertices[f+5] = nz/length;
    }
  }
  return [vertices,elements];
}
export const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 param;
uniform vec4 pose;
layout(location=3) in vec3 spreadPosition;
layout(location=4) in vec3 spreadNormal;
uniform vec4 iris; // aperture, camera X, camera Y, dolly
out vec3 P;
out vec3 N;
out vec3 uv;
mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
uniform highp float unfolding;
// The eight last sheets sit within 13 degrees of the eight arms of the logo.
// Start with the exact ellipse dimensions in the favicon's coordinate system.
// Across a sheet, y initially traces a polished half tube. Its inner edge
// contracts to the stem while its outer edge rolls out into the petal lip.
void unfold(inout vec3 p, inout vec3 n){
  float k=param.z, t=param.y, x=param.x*2.-1.;
  float j=floor(k*22.+.5)-1.;
  float u=unfolding;
  if(j<14.){
    float bud=smoothstep(.22+.23*k,.69+.26*k,u);
    p.xy=rot((1.-bud)*1.12)*p.xy*bud;
    p.z=p.z*bud-.09*(1.-bud)+.12*sin(3.14159*bud)*t;
    return;
  }
  float turn=j*2.39996323;
  float slot=floor(turn/.78539816+.5)*.78539816;
  float roll=smoothstep(.08,.84,u);
  float grow=smoothstep(.22+.09*(k-.65),.74+.26*k,u);
  float arch=sin(3.14159*grow);
  float phase=3.14159265*x;
  vec2 path=vec2(cos(phase),sin(phase));
  vec2 outward=normalize(path*vec2(6.4,11.1));
  float across=(t-.5)*3.14159265;
  vec2 oval=vec2(7.6,0.)+vec2(11.1,6.4)*path;
  float width=.775+1.6*roll;
  vec2 ring=(oval+width*sin(across)*outward)/20.;
  vec3 from=vec3(rot(slot)*ring,(width*cos(across)-.775)/20.);
  from.z+=roll*(.09*sin(2.*phase+turn)+.05*cos(turn))+.24*arch*(t-.45);
  from.xy=rot(-.34*arch*(1.-t)+.19*arch*x)*from.xy;
  vec3 roundN=vec3(rot(slot)*outward*sin(across),cos(across));
  vec3 end=p;
  end.xy*=1.-.33*arch;
  end.z+=.28*arch*t;
  p=mix(from,end,grow);
  // Keep the two-sided glass lit on the same side as the rounded wire.
  if(dot(roundN,n)<0.)n=-n;
  n=normalize(mix(roundN,n,grow));
}
void main(){
  P=position; N=normal; uv=param;
  if(unfolding<1.) unfold(P,N);
  if(iris.x>0.){
    float f=smoothstep(.15*(1.-param.z),1.-.12*param.z,iris.x);
    P=mix(P,spreadPosition,f);
    N=normalize(mix(N,spreadNormal,f));
    float arch=sin(f*3.14159265)*param.y*param.z;
    P.z+=.14*arch;
    P.xy=rot(.16*arch)*P.xy;
  }
  float bloom=pose.w*.07*param.z;
  P.xy *= 1.+bloom;
  P.z -= bloom*param.y;
  P.xy=rot(pose.z)*P.xy; N.xy=rot(pose.z)*N.xy;
  P.yz=rot(pose.x)*P.yz; N.yz=rot(pose.x)*N.yz;
  P.xz=rot(pose.y)*P.xz; N.xz=rot(pose.y)*N.xz;
  float zoom=1.+iris.w*3.7;
  vec2 aim=iris.yz*iris.w;
  float perspective=1.-(.09+.46*iris.w)*P.z;
  gl_Position=vec4((P.xy-aim)*.90*zoom,-P.z*.46,perspective);
}`;
export const fragment = `#version 300 es
precision highp float;
in vec3 P;
in vec3 N;
in vec3 uv;
uniform float palette;
uniform highp vec4 iris;
uniform highp float unfolding;
out vec4 color;
float line(float d,float w){float v=d/w;return 1./(1.+v*v);}
void main(){
  float x=uv.x*2.-1., t=uv.y, k=uv.z;
  vec3 n=normalize(N);
  vec3 view=normalize(vec3(-P.xy*.09,1.));
  if(dot(n,view)<0.)n=-n;
  float fres=pow(max(0.,1.-dot(n,view)),3.);
  vec3 r=reflect(-view,n);
  float hue=clamp(.44+.73*P.x-.48*P.y+.44*r.z-.38*r.y+.15*sin(8.*k+x*2.),0.,1.);
  vec3 pink = vec3(1.,.29,.58), purple=vec3(.46,.22,.96);
  vec3 dye=mix(pink,purple,hue);
  vec3 ice=mix(vec3(1.,.8,.74),vec3(.55,.65,1.),hue);
  float occ = smoothstep(.21,.98,t);
  // Long softboxes and their sharp reflections in the bevels.
  float a=dot(r,vec3(-.25,.84,.48));
  float b=dot(r,vec3(.72,.22,-.65));
  float c=dot(r,vec3(-.82,.52,-.23));
  float q=r.y+.2*r.x*r.x-.24*r.z;
  float flare = .74*line(a-.74,.135)+.48*line(b+.45,.14)+.49*line(c+.43,.128);
  vec3 col = vec3(.022,.005,.044)+dye*(.058+.099*n.y+.038*occ);
  col+=dye*flare;
  col+=ice*(.83*line(a-.77,.055)+.51*line(b+.62,.056)+.46*line(c+.42,.048));
  col+=vec3(1.,.92,.98)*(.75*line(a-.8,.008)+.71*line(q+.68,.009)+.49*line(b+.67,.016));
  col+=ice*(.36*line(a-.57,.012)+.23*line(b+.37,.023));
  // Secondary reflections follow the grain and curl of each petal.
  float inside = t+.16*x*x-.085*sin(6.*x+7.*k)+.023*sin(17.*x);
  float v = dot(view,n);
  float streak=inside+.21*v+.084*q;
  float u = inside+.07*v;
  col*=.09+.91*occ*occ;
  col+=dye*.28*line(u-.76,.068);
  col+=ice*.32*line(streak-.943,.016);
  col+=ice*.26*line(streak-.912,.004);
  col+=vec3(.47,.18,.9)*.28*line(streak-.846,.03);
  col+=vec3(1.,.21,.34)*.27*line(u-.843,.02);
  col+=ice*.23*line(u-.735,.008);
  col+=dye*.16*line(u-.661,.03);
  col+=fres*(.24*ice+.41*dye);
  float d=1.-t;
  col = col*(.95-.68*line(d-.018,.011)) + dye*.29*line(d,.046);
  col+=ice*(.33+.67*flare)*line(d-.031,.004);
  col+=vec3(1.,.9,.95)*line(d,.007);
  col+=smoothstep(.72,1.,t)*(.98-k)*(.24+.31*ice)*dye;
  col = col * (.61+.35*occ);
  col = pow(max(vec3(.002),col),vec3(1.11,1.12,1.06));
  if(k>.78) col+=iris.x*(.10*dye+.34*ice*line(streak-.834,.022)+.25*dye*line(t-.88,.07));
  float grain = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  col+=.036*(grain-.5);
  vec3 ocean = vec3(col.b*.70,col.g*.56+col.r*.54,col.r*.25+col.b*.84);
  vec3 sun = vec3(col.r*.72+col.b*.54,col.g*.62+col.r*.34,col.b*.43+col.g*.18);
  col = mix(mix(col,ocean,clamp(palette,0.,1.)),sun,max(0.,palette-1.));
  if(unfolding<1.){
    float wire=1.-smoothstep(.20,.74,unfolding);
    float sweep=line(P.x-.33*P.y+1.45-5.8*unfolding,.115);
    vec3 pearl=vec3(1.,.694,.839);
    vec3 metal=pearl*(.3+.42*max(n.z,0.)+.32*n.y)+col*.42;
    metal+=vec3(.69,.46,1.)*line(r.y+.35,.24)+ice*(.82*line(r.x-.2,.09)+sweep);
    col=mix(col,mix(pearl,metal,smoothstep(.0,.21,unfolding)),wire);
    col+=vec3(.94,.49,.79)*sweep*.23*wire;
  }
  color=vec4(col,1.);
}`;

// A small, self-contained WebGL pass. Keep the matching still underneath the canvas
// until the first frame is ready and whenever the browser reclaims the context.
export function renderer(canvas, width=canvas.clientWidth, density=globalThis.devicePixelRatio || 1) {
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'});
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  // Let shader compilation overlap the CPU work for the closed rose.
  const mobile = width < 520;
  const [vertices, elements] = mobile ? mesh(52,26) : mesh(68,34);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elements, gl.STATIC_DRAW);
  for (let i=0; i<3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
  }
  let spreadReady=false;
  function prepareSpread(){
    if(spreadReady || gl.isContextLost() || !gl.isProgram(program))return;
    const [spread]=mobile ? mesh(52,26,true,true) : mesh(68,34,true,true);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,spread,gl.STATIC_DRAW);
    for(let i=0;i<2;i++){
      gl.enableVertexAttribArray(i+3);
      gl.vertexAttribPointer(i+3,3,gl.FLOAT,false,36,i*12);
    }
    spreadReady=true;
  }
  const iris=gl.getUniformLocation(program,'iris');
  gl.enable(gl.DEPTH_TEST);
  const angles = gl.getUniformLocation(program, 'pose');
  const tone = gl.getUniformLocation(program, 'palette');
  const progress = gl.getUniformLocation(program, 'unfolding');
  // Never block the browser on a slow GPU. When animating continuously,
  // skip obsolete intermediate poses instead of queuing stale frames.
  const pending=[];
  function backlogged(max){
    while(pending.length){
      if(gl.clientWaitSync(pending[0],0,0)===gl.TIMEOUT_EXPIRED)break;
      gl.deleteSync(pending.shift());
    }
    return pending.length>=max;
  }
  let quality = 1;
  function resize(view=canvas.clientWidth ?? width, dpr=globalThis.devicePixelRatio || density) {
    width=view;density=dpr;
    const w = Math.round(Math.min(mobile ? 790 : 1152, width * Math.min(density,1.9))*quality);
    if ((w !== canvas.width || w !== canvas.height) && w > 0) {
      canvas.width = canvas.height = w;
      gl.viewport(0,0,w,w);
    }
  }
  resize();
  return {
    resize, prepareSpread,
    waitForFrame(done){
      const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      if(!sync){done();return}
      gl.flush();
      function check(){
        if(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED){setTimeout(check,4);return}
        gl.deleteSync(sync);done();
      }
      check();
    },
    economize() {
      if (quality <= .7) return;
      quality = .7;
      resize();
    },
    draw(x,y,z,open,shade,phase=1,aperture=0,cx=0,cy=0,zoom=0,continuous=false) {
      const paced=phase<1||continuous;
      if(paced&&backlogged(mobile||phase===1?2:1))return;
      if(aperture>0)prepareSpread();
      gl.uniform4f(iris,aperture,cx,cy,zoom);
      gl.uniform1f(progress,phase);
      gl.uniform4f(angles,x,y,z,open);
      gl.uniform1f(tone,shade);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // Before its bud starts to unfold, an inner sheet is a line with
      // zero area. Its vertices cannot contribute to this frame.
      const bytes=elements.BYTES_PER_ELEMENT;
      const hidden=phase<.22?14:0;
      const first=hidden*(elements.length/22);
      gl.drawElements(gl.TRIANGLES,elements.length-first,bytes===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,first*bytes);
      if(paced){
        const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
        if(fence)pending.push(fence);
      }
    }
  };
}

// A single rendering implementation for the page and the dedicated worker.
// Waiting for a fence here keeps the browser thread available for gestures.
if(typeof DedicatedWorkerGlobalScope!=='undefined' && self instanceof DedicatedWorkerGlobalScope){
  let rose;
  self.onmessage=({data})=>{
    if(data.canvas){
      data.canvas.addEventListener('webglcontextlost',()=>self.postMessage('lost'));
      rose=renderer(data.canvas,data.width,data.dpr);
      self.postMessage(rose?'ready':'unsupported');
    }else if(data.size){
      rose.resize(...data.size);
    }else if(data.draw){
      rose.draw(...data.draw);
      rose.waitForFrame(()=>self.postMessage('drawn'));
    }else if(data==='spread')rose.prepareSpread();
    else if(data==='economize')rose.economize();
  };
}
