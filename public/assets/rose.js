// One sheet for each petal. The spiral follows the golden angle, from the bud to the open corolla.
export function mesh(cols = 88, rows = 44) {
  const count = 22, stride = cols + 1;
  const vertices = new Float32Array(count * stride * (rows + 1) * 9);
  const Index = vertices.length / 9 > 65535 ? Uint32Array : Uint16Array;
  const elements = new Index(6 * count * rows * cols);
  const {cos, sin, sqrt, PI} = Math;
  let v = 0, e = 0;
  for (let petal = 0; petal < count; petal++) {
    const turn = petal * 2.39996323;
    const k = (petal + 1) / count;
    const size = .011 + .825 * k;
    const height = .59 + .19*k - .61*k*k + .025 * sin(turn * 8);
    function surface(x, y) {
      const t = x * 2 - 1;
      const arc = turn + t * (1.87 - .59*k) * (.97 + .03*y) + .18 * y;
      const edge = .13 + .87 * sqrt(Math.max(0,1-t*t));
      const lip = y * y * y * y, wave = sin(7*t + turn * 2);
      const r = size * (.015 + .87 * (1 - (1-y)**2.68) + (.107 + .18*k) * lip) *
         (.97 - .17*t*t + .12*t + .039*wave*y - .45*(1-edge)**2);
      const z = -.47 + height * (1-(1-y)**2) + .42*y - (.06+.13*k)*lip
         + y * ((.41+.26*k)*(edge-1) - .051*t + .051*(k+.23)*wave*y);
      return [cos(arc) * r, sin(arc) * r, z];
    }
    const offset = v / 9;
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const x = .5 - .5 * cos(i * PI / cols), y = j / rows;
      const [px,py,pz] = surface(x,y);
      vertices[v] = px;
      vertices[v+1] = py;
      vertices[v+2] = pz;
      vertices[v+6] = x;
      vertices[v+7] = y;
      vertices[v+8] = k;
      v += 9;
      if (j === rows || i === cols) continue;
      const f = offset + j * stride + i;
      elements[e++] = f;
      elements[e++] = f+1;
      elements[e++] = f+stride;
      elements[e++] = f+1;
      elements[e++] = f+1+stride;
      elements[e++] = f+stride;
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
uniform vec4 drift;
uniform vec2 lens;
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
  float bloom=pose.w*.07*param.z;
  P.xy *= 1.+bloom;
  P.z -= bloom*param.y;
  P.xy=rot(pose.z)*P.xy; N.xy=rot(pose.z)*N.xy;
  P.yz=rot(pose.x)*P.yz; N.yz=rot(pose.x)*N.yz;
  P.xz=rot(pose.y)*P.xz; N.xz=rot(pose.y)*N.xz;
  if(drift.w>0.) P=P*drift.w+drift.xyz;
  gl_Position=vec4(P.xy*.90*lens,-P.z*.7,1.-.09*P.z);
}`;
export const fragment = `#version 300 es
precision highp float;
in vec3 P;
in vec3 N;
in vec3 uv;
uniform float palette;
uniform vec4 drift;
uniform float pulse;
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
  if(drift.w>0.){
    float rim=min(min(t,1.-t),.5-.5*abs(x));
    col=col*(.83+.24*t)+dye*(.13+.14*v)+ice*(.83*line(rim,.018)+.24*line(rim-.04,.012));
    col+=mix(ice,dye,.4)*line(r.y-.5*r.x+.32,.052)*.68;
  }
  if(pulse>0. && pulse<1.){
    float crest=length(P.xy)-1.65*pulse;
    col+=(dye*.45+ice*.26)*line(crest,.105)+ice*.4*line(crest,.022);
  }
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


// A curled, heart-shaped petal with a rolled edge. Reuse its mesh for every
// drifting sheet, so the rose and the scattered glass share one depth buffer.
function withPetal([flower, triangles]) {
  const cols=32, rows=18, start=flower.length/9;
  const vertices=new Float32Array(flower.length+(cols+1)*(rows+1)*9);
  vertices.set(flower);
  const elements=new triangles.constructor(triangles.length+6*rows*cols);
  elements.set(triangles);
  let e=triangles.length;
  function sheet(s,t) {
    const x=(s*2-1), f=Math.sin(Math.PI*t*.84);
    const width=.05+.71*Math.pow(Math.max(.00001,f),.76);
    const tip=t**4;
    return [x*width+.13*t*t,
      1.8*t-.91-.35*x*x*tip-.1*Math.exp(-32*x*x)*tip,
      .43*x*x*width+.18*x*t+.52*t*t-.64*tip+.055*Math.sin(x*7+.5)*tip];
  }
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,id=start+j*(cols+1)+i;
    const a=sheet(u,v),b=sheet(u+.001,v),c=sheet(u,v+.001);
    const [x,y,z]=b.map((p,k)=>p-a[k]),[l,m,n]=c.map((p,k)=>p-a[k]);
    const normal=[y*n-z*m,z*l-x*n,x*m-y*l],len=Math.hypot(...normal)||1;
    vertices.set([...a,...normal.map(q=>q/len),u,v,.88],id*9);
    if(i<cols&&j<rows){
      const next=id+cols+1;
      elements.set([id,id+1,next,id+1,next+1,next],e);
      e+=6;
    }
  }
  return [vertices,elements];
}

// Coordinates are in the flower's local frame, positive Y up.
const garden=[
  [-.82,.64,.14],[-.43,.94,.068],[.79,.77,.097],[1.02,.12,.061],
  [.88,-.57,.156],[.53,-.90,.055],[-.69,-.8,.103],[-1.03,-.39,.157],[-1.12,.2,.042]
];

// A small, self-contained WebGL pass. Keep the matching still underneath the canvas
// until the first frame is ready and whenever the browser reclaims the context.
export function renderer(canvas) {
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const mobile = canvas.clientWidth < 520;
  const flower = mobile ? mesh(52,26) : mesh(68,34);
  const count=flower[1].length;
  const [vertices,elements]=withPetal(flower);
  const kind=elements.BYTES_PER_ELEMENT===2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT;
  const drift=gl.getUniformLocation(program,'drift'), lens=gl.getUniformLocation(program,'lens');
  const pulse=gl.getUniformLocation(program,'pulse');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, elements, gl.STATIC_DRAW);
  for (let i=0; i<3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
  }
  gl.enable(gl.DEPTH_TEST);
  const angles = gl.getUniformLocation(program, 'pose');
  const tone = gl.getUniformLocation(program, 'palette');
  const progress = gl.getUniformLocation(program, 'unfolding');
  let quality = 1, wide = false, compact = false;
  function resize() {
    const side=canvas.parentElement.clientWidth;
    if(!side) return;
    wide=innerWidth>760;
    compact=wide && innerWidth<=1180;
    const ratio=wide?1.32:1;
    const w=Math.round(Math.min(mobile?790:1152,side*Math.min(devicePixelRatio,1.9))*quality);
    const width=Math.round(w*ratio);
    canvas.style.width=ratio*100+'%';
    canvas.style.left=(1-ratio)*50+'%';
    gl.uniform2f(lens,1/ratio,1);
    if(width!==canvas.width||w!==canvas.height){
      canvas.width=width; canvas.height=w;
      gl.viewport(0,0,width,w);
    }
  }
  resize();
  return {
    resize,
    economize() {
      if (quality <= .7) return;
      quality = .7;
      resize();
    },
    draw(x,y,z,open,shade,phase=1,time=0,spin=0,scroll=0,burst=1,arrival=1) {
      gl.uniform1f(progress,phase);
      gl.uniform4f(angles,x,y,z,open);
      gl.uniform1f(tone,shade);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(drift,0,0,0,0);
      gl.uniform1f(pulse,Math.min(1,burst*1.7));
      gl.drawElements(gl.TRIANGLES,count,kind,0);
      if(phase<1 || arrival<=0) return;
      const {sin,cos}=Math;
      const drawSheet=(a,b,c,s,rx,ry,rz)=>{
        gl.uniform4f(drift,a,b,c,s);
        gl.uniform4f(angles,rx,ry,rz,0);
        gl.drawElements(gl.TRIANGLES,elements.length-count,kind,count*elements.BYTES_PER_ELEMENT);
      };
      const wave=sin(burst*Math.PI);
      const travel=1-(1-arrival)**3;
      for(let i=0;i<garden.length;i++){
        const [u,v,s]=garden[i],t=time*(.34+i*.019)+i*4.12;
        const depth=.35*sin(t)+.15;
        const reach=(.64+.36*travel)*(1+.12*wave);
        const angle=.066*sin(t)+.13*sin(spin)+.41*(1-travel)+scroll*.24;
        const a=(u*cos(angle)-v*sin(angle))*reach+.045*cos(t)+(y-.26)*depth;
        const b=(v*cos(angle)+u*sin(angle))*reach+.05*sin(t)+scroll*(depth-.36)-(x+.31)*depth;
        const size=s*travel*(1+depth*.28);
        const lim=1.09-depth*.1-size*1.14;
        const side=compact?lim-.05:wide?lim+.24:lim;
        drawSheet(Math.max(-side,Math.min(side,a)),Math.max(-lim,Math.min(lim,b)),depth,size,.75*sin(t)+wave*2,.79*cos(t*.62)+spin,-i*2.4+.68*sin(t)+spin*.45+wave);
      }
      if(burst<1){
        for(let i=0;i<10;i++){
          const a=i*2.39996+spin*.35+burst*.89;
          const radius=.32+burst*(.83+.19*(i%3));
          drawSheet(radius*cos(a),radius*sin(a)-burst**2*.22,.68+.13*sin(i),
            (.046+.016*(i%4))*wave*Math.max(0,Math.min(1,(1.05-radius)*6)),i+burst*4,2*i-burst*5,a-1.6+burst);
        }
      }
    }
  };
}
