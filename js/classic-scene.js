// Fixed world in altar units. X right, Y up, Z towards the local seat.
// A single view transform projects the mesh, the shield anchors and the DOM cards.
(function () {
  "use strict";

  const rad = Math.PI / 180, tau = 2 * Math.PI;
  const rx = 4.62, rz = 3.82, floor = -1.92;
  function view(w, h, choice = 0, layout = null) {
    const portrait = w < h * 0.99;
    // Dolly along the same optical axis. The altar origin always projects to (cx, cy).
    const elevation = rad * (layout ? 63 : portrait ? 59 : 50);
    const distance = 14.9 * (1 - (portrait ? .01 : .02) * choice);
    const lens = layout?.lens ?? Math.min(w * (portrait ? 1.38 : 1.24), h * 1.82);
    const cx = w / 2, cy = layout?.cy ?? h * (portrait ? .424 : .389);
    const se = Math.sin(elevation), ce = Math.cos(elevation);
    const right = [1, 0, 0], down = [0, -ce, se], back = [0, se, ce];
    const eye = [0, distance * se, distance * ce];
    function homogeneous(p) {
      const [x, y, z] = p;
      const depth = distance - ce * z - se * y;
      return [cx * depth + lens * x, cy * depth + lens * (se * z - ce * y), depth];
    }
    function project(p) {
      const [x, y, d] = homogeneous(p);
      return [x / d, y / d, d];
    }
    function unproject(x, y, d) {
      return eye.map((v, i) => v + d * ((x - cx) * right[i] / lens + (y - cy) * down[i] / lens - back[i]));
    }
    // Homography of a card plane keeps all four corners in perspective, including mid-flip.
    function plane(center, axisX, axisY, width, height) {
      const corner = (a, b) => homogeneous(center.map((v,i) => v + a * axisX[i] + b * axisY[i]));
      const p = corner(-0.5,-0.5), u = corner(0.5,-0.5), v = corner(-0.5,0.5);
      const col = (a, len) => [(a[0]-p[0])/len,(a[1]-p[1])/len,0,(a[2]-p[2])/len];
      return 'matrix3d(' + [...col(u,width), ...col(v,height), 0,0,1,0, p[0],p[1],0,p[2]].join(',') + ')';
    }
    return {w,h,portrait,eye,right,down,back,cx,cy,lens,project,unproject,plane};
  }

  // A profile is a series of [radius, elevation, finish of the strip above it].
  // The same lathe builds mouldings, plinths, shafts, and the elliptical stone slab.
  function architecture(low) {
    const data = [];
    function triangle(a,b,c,color,kind) {
      const u = b.map((v,i) => v-a[i]), v = c.map((x,i) => x-a[i]);
      const n = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const length = Math.hypot(...n);
      if (length < 0.000001) return;
      const normal = n.map(x => x/length);
      const rgb = [color>>16,(color>>8)&255,color&255].map(x => x/255);
      for (const p of [a,b,c]) data.push(...p,...normal,...rgb,kind);
    }
    function quad(a,b,c,d,color,kind=0) {
      triangle(a,b,d,color,kind);
      triangle(b,c,d,color,kind);
    }
    function lathe(x,z,profile,sides=64,scaleZ=1,kind=0,fluting=0) {
      if(low && sides>=32) sides=Math.max(16,sides/2);
      const ring = ([r,y],j) => {
        const t = tau * (j + (sides===4 ? 0.5 : 0)) / sides;
        const s = r * (j%2 ? 1-fluting : 1);
        return [x+Math.cos(t)*s,y,z+Math.sin(t)*s*scaleZ];
      };
      for (let j=0;j<sides;j++) {
        for (let i=1;i<profile.length;i++) {
          const lo=profile[i-1], hi=profile[i];
          quad(ring(lo,j),ring(hi,j),ring(hi,j+1),ring(lo,j+1),lo[2],lo[3] ?? kind);
        }
      }
    }
    const dark=0x191e25, stone=0x545b62, light=0x8e805f, edge=0xe4c18a, metal=0xc5a777;
    // Floor, two low rings of stairs, then the foot and recessed neck of the altar.
    quad([-40,floor,-40],[-40,floor,40],[40,floor,40],[40,floor,-40],0x262930,1);
    lathe(0,0,[[6.3,floor,0x292e33],[6.3,-1.8,0x797d80],[6.24,-1.76,0x51555b,1],
      [5.86,-1.76,dark],[5.86,-1.67,0x898e95],[5.8,-1.63,0x27292f,1],[0,-1.63]],128,0.94);
    lathe(0,0,[[4.04,-1.64,0x353c40],[4.04,-1.48,light],[3.94,-1.39,stone],[3.83,-1.39,0x464e52],
      [3.8,-1.22,light],[3.65,-1.12,dark],[3.56,-1.12,0x393f46],[3.56,-0.9,0x242831],
      [3.86,-0.72,dark],[3.86,-0.64,stone],[4.26,-0.56,stone],[0,-0.56]],112,rz/rx);
    lathe(0,0,[[4.32,-0.63,0x292e35],[4.49,-0.54,stone],[4.51,-0.48,dark],[4.51,-0.43,0x805931],
      [rx,-0.36,0x14212b],[rx,-0.18,0x8c5021,2],[rx,-0.14,0xe5a854,2],
      [rx,-0.116,0xeabc6a,2],[4.55,-0.054,0x352a26],
      [4.37,-0.054,0x262c33],[4.34,-0.067,metal,2],[4.29,-0.067,dark],
      [4.25,-0.067,edge,2],[4.21,0,0x122731],[4.04,0,0x886238,2],[4.024,0,0x0b4346,3],[0,0]],160,rz/rx);
    // Shallow radial cuts, just on the outer stones. The middle stays clear.
    for(let i=0;i<32;i++) {
      const a=tau*i/32, pt=(r,t)=>[r*Math.cos(t),-0.052,r*rz/rx*Math.sin(t)];
      quad(pt(4.37,a),pt(4.37,a+0.003),pt(4.55,a+0.003),pt(4.55,a),0x242a2c);
    }
    function pillar(x,z,outer) {
      const s=outer ? 1.16 : 1, foot=outer ? -1.94 : floor;
      const base=outer ? 0x383e48 : 0x414650;
      lathe(x,z,[[1.01*s,foot,dark],[1.01*s,-1.67,stone],[0.93*s,-1.6,base],[0,-1.6]],4);
      lathe(x,z,[[0.69*s,-1.6,0x333942],[0.69*s,-1.44,light],[0.65*s,-1.38,base],[0.56*s,-1.38,dark],
        [0.56*s,-1.31,stone],[0.62*s,-1.25,light],[0.62*s,-1.2,stone],[0.51*s,-1.12,dark],[0,-1.12]],36);
      lathe(x,z,[[0.5*s,-1.14,base],[0.405*s,4.35]],40,1,0,0.05);
      lathe(x,z,[[0.44*s,4.24,light],[0.44*s,4.32,dark],[0.43*s,4.39,stone],
        [0.64*s,4.65,base],[0.64*s,4.78,base],[0,4.78]],32);
      lathe(x,z,[[1.02*s,4.76,base],[1.02*s,5.02,stone],[0,5.02]],4);
      if (outer || z>1) return;
      // A bracket enters the shaft. A simple solid flame marks the warm light source.
      const r=Math.hypot(x,z), dx=-x/r, dz=-z/r;
      const anchor=(t,y,o)=>[x+dx*t-dz*o,y,z+dz*t+dx*o];
      quad(anchor(0.33,0.05,0),anchor(0.94,0.68,0),anchor(0.94,0.85,0),anchor(0.33,0.32,0),0x322d29);
      lathe(x+dx*0.89,z+dz*0.89,[[0.07,0.54,0x58493a],[0.26,0.81,metal,2],[0.26,0.91,dark],
        [0.18,0.91,0xffbc63,4],[0.12,1.19,0xffdf94,4],[0,1.42]],9);
    }
    for(const side of [-1,1]) {
      for(const z of [-12,-8,-4,0,4]) pillar(9.35*side,z,true);
      for(const x of [1.85,5.6]) pillar(x*side,-11.5,true);
      for(const z of [-6.6,-2.2,2.65]) pillar(6.74*side,z,false);
      pillar(2.55*side,-7.25,false);
    }
    // Recessed stone nave, arch voussoirs and steps behind the seats.
    for (const x of [-5.1,0,5.1]) {
      const arc=(r,t,z)=>[x+r*Math.cos(t),.55+r*Math.sin(t),z];
      for(let i=0;i<18;i++) {
        const a=i*Math.PI/18, b=a+Math.PI/18-.006;
        quad(arc(2,a,-7.25),arc(2.52,a,-7.25),arc(2.52,b,-7.25),arc(2,b,-7.25),stone);
        quad(arc(2,a,-7.25),arc(2,b,-7.25),arc(2,b,-7.85),arc(2,a,-7.85),dark);
      }
    }
    for(let i=0;i<7;i++) {
      const z=-7.6-i*.45, y=floor+i*.18;
      quad([-7,y,z],[7,y,z],[7,y+.18,z],[-7,y+.18,z],0x25232a);
      quad([-7,y+.18,z],[7,y+.18,z],[7,y+.18,z-.45],[-7,y+.18,z-.45],stone);
    }
    quad([-16,floor,-13],[16,floor,-13],[16,9,-13],[-16,9,-13],0x10151e);
    for(const side of [-1,1]){
      const x=side*4.85;
      lathe(x,-4.65,[[.65,floor,dark],[.65,-1.65,stone],[.47,-1.45,stone],[.41,-.4,metal,2],[.61,-.34,dark],[.56,-.16,stone],[0,-.16]],8);
    }
    return new Float32Array(data);
  }

  const vertex = `
    attribute vec3 position, normal, tint;
    attribute float kind;
    uniform vec3 eye, right, down, back;
    uniform vec4 framing;
    varying vec3 p,n,color;
    varying float tag;
    void main(){
      vec3 d=position-eye;
      float z=-dot(back,d);
      vec2 clip=vec2(dot(right,d),-dot(down,d))*framing.xy+framing.zw*z;
      gl_Position=vec4(clip,1.005*z-.4,z);
      p=position; n=normal; color=tint; tag=kind;
    }`;
  const fragment = `
    precision highp float;
    varying vec3 p,n,color;
    varying float tag;
    uniform vec3 eye;
    uniform float quality;
    float noise(vec2 p) {
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      vec4 k=fract(vec4(i.x,i.x+1.,i.x,i.x+1.)*.11369+vec4(i.yy,i.yy+1.)*.13787);
      k=fract((k+13.3)*k*43.21);
      return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);
    }
    float band(float r,float mid,float feather) {
      return 1.-smoothstep(0.,feather,abs(r-mid));
    }
    float flame(vec2 center) {
      vec3 d=p-vec3(center.x,1.13,center.y);
      return max(dot(normalize(-d),n),0.)/(.19+dot(d,d));
    }
    void main() {
      vec2 a=abs(p.xz);
      float r=length(vec2(p.x,p.z*1.20942));
      vec3 light=normalize(vec3(-.61,.98,-.37));
      vec3 fill=normalize(vec3(.9,.45,.2));
      vec3 v=normalize(eye-p);
      vec3 radiance=vec3(.36,.46,.54)+max(0.,dot(n,light))*vec3(.84,.72,.58)
                    +max(0.,dot(n,fill))*vec3(.21,.27,.37);
      float farLight=1.-smoothstep(5.,14.,length(p.xz))*.68;
      vec3 c=color*radiance*farLight;
      vec2 uv=p.xz+p.y*vec2(.37,1.2);
      float grain=noise(uv*3.7);
      float cloudy=noise(uv*.84)+grain*.25;
      float vein=0.;
      float mineral=0.;
      if(quality>1.5){
        // Domain-warped mineral grain drives albedo, surface roughness and normals.
        vec2 warp=vec2(cloudy,noise(uv*.75+1.9));
        mineral=noise(uv*6.8+warp*4.)*.7+noise(uv*64.)*.3-.5;
      }
      if(quality>.5){
        float field=dot(uv,vec2(.42,-.33))+.73*cloudy+.05*noise(uv*15.);
        vein=band(fract(field),.5,.014)+.27*band(fract(field*2.1),.3,.02);
        c*=.88+.18*cloudy+.1*grain;
        c+=vec3(.09,.092,.089)*vein*farLight;
      }
      float spec=max(0.,dot(normalize(v+light),n));
      if(tag>.5 && tag<1.5) {
        vec2 grid=abs(fract((p.xz+.9)/1.8)-.5);
        float joint=min(grid.x,grid.y);
        float gap=1.-smoothstep(.003,.009,joint);
        c*=.68+.13*band(joint,.014,.007)-.31*gap;
        c*=.19+.81*smoothstep(3.9,5.7,length((p.xz-vec2(.38,.25))*vec2(1.,1.2)));
        c*=.44+.56*smoothstep(.56,1.22,length(vec2(a.x-6.74,min(abs(p.z+6.6),min(abs(p.z+2.2),abs(p.z-2.65))))));
        c*=.48+.52*smoothstep(.45,1.17,length(vec2(a.x-2.55,p.z+7.25)));
        c*=1.-.4*band(length(p.xz*vec2(1.,1.064)),5.88,.1);
      } else if(tag>1.5 && tag<2.5) {
        float polish=.55+.45*cos(atan(p.z,p.x)*5.+.55);
        c*=vec3(1.05,.85,.59)*(.87+.28*polish+.19*mineral);
        c+=vec3(.47,.25,.068)*pow(spec,16.);
      } else if(tag>2.5 && tag<3.5) {
        // Concentric channels and a Greek key, engraved in altar space.
        float theta=atan(p.z*1.20942,p.x);
        vec2 cell=vec2(fract(theta*10.185916),clamp((r-3.51)*3.46,0.,1.));
        float key=max(band(cell.y,.22,.06)*step(.24,cell.x),band(cell.y,.8,.06)*step(cell.x,.76));
        key=max(key,band(cell.x,.24,.038)*step(.22,cell.y)*step(cell.y,.55));
        key=max(key,band(cell.x,.76,.038)*step(.49,cell.y)*step(cell.y,.8));
        key=max(key,band(cell.y,.52,.054)*step(.24,cell.x)*step(cell.x,.76));
        float inlay=max(key,max(band(r,3.49,.018),band(r,3.84,.02)));
        c+=vec3(.006,.065,.057)*(1.-smoothstep(0.,3.6,r));
        c+=vec3(.016,.099,.085)*(mineral+.32*vein);
        c*=1.-.35*smoothstep(3.25,3.56,r);
        c=mix(c,vec3(.96,.51,.14),.83*inlay);
        c*=.97-.27*smoothstep(2.4,4.05,r);
        c+=vec3(.115,.106,.084)*pow(spec,19.);
        c+=vec3(.018,.037,.05)*max(0.,1.-length(p.xz-vec2(2.5,-1.))/4.);
        c*=1.-.28*band(r,3.85,.026)+.16*band(r,3.82,.016);
      } else if(tag<.5) {
        c+=vec3(.075,.068,.058)*pow(spec,12.);
        if(r<4.5 && p.y<-.6) c*=.31+.6*smoothstep(.6,1.65,-p.y);
      }
      float side=sign(p.x);
      float torch=flame(vec2(5.89*side,-1.92))+flame(vec2(2.25*side,-6.41))+flame(vec2(6.1*side,-5.97));
      c+=vec3(.72,.31,.078)*torch;
      if(tag<.5 && r>5.1){
        float grazing=max(0.,dot(n,normalize(vec3(-side,.24,.28))));
        c+=vec3(.16,.065,.019)*grazing*exp(-.45*abs(p.y-.86));
      }
      // GGX distribution, Schlick Fresnel and Smith visibility.
      if(quality>.5) {
        float metal=tag>1.5&&tag<2.5?.88:0.;
        float rough=clamp((tag>2.5?.29:metal>.5?.32:.59)+.085*grain+.12*mineral-.04*vein,.21,.78);
        vec3 N=normalize(n+vec3(grain-.5+mineral,0.,cloudy-.6-mineral)*.062);
        vec3 H=normalize(light+v);
        float nv=max(.001,dot(N,v)),nl=max(.001,dot(N,light)),nh=max(0.,dot(N,H));
        float a2=pow(rough,4.), k=pow(rough+1.,2.)*.125;
        float D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.));
        float G=nv*nl/((nv*(1.-k)+k)*(nl*(1.-k)+k));
        vec3 F0=mix(vec3(.04),color,metal);
        vec3 F=F0+(1.-F0)*pow(1.-max(0.,dot(H,v)),5.);
        c+=min(vec3(.25),F*D*G/(4.*nv))*.44*farLight;
        c+=vec3(.09,.16,.18)*pow(1.-nv,4.)*farLight;
      }
      if(tag>3.5) c=color*1.4;
      if(quality>.5) {
        float fog=smoothstep(5.4,13.,length(p.xz))*exp(-max(p.y+1.,0.)*.3);
        float shafts=pow(.5+.5*sin(p.x*2.65+p.y*.8+p.z*.28),6.);
        if(quality>1.5 && r>5.2){
          // Integrate low mist and light shafts along the visible section of the ray.
          float depth=min(8.,length(eye-p));
          float sum=0.;
          for(int i=0;i<6;++i){
            vec3 s=p+v*((float(i)+.5)*depth/6.);
            float density=exp(-max(0.,s.y+.65)*.67)*smoothstep(4.75,8.5,length(s.xz));
            float beam=pow(.5+.5*cos(s.x*3.2+s.z*.47+s.y*.69),8.);
            sum+=density*(.45+beam);
          }
          fog=clamp(.58*fog+sum*depth*.035,0.,1.);
        }
        c=mix(c,vec3(.079,.172,.201)+shafts*vec3(.08,.107,.12),fog*.64);
      }
      // Grade the stone and torch-lit geometry before filmic tone mapping.
      c*=vec3(.92,.84,.81);
      if(tag>2.5&&tag<3.5)c*=vec3(.81,.87,.91);
      if(tag<1.5&&r>4.7)c*=.73;
      c=max(vec3(0.),c);
      float luma=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(luma),c,1.09);
      c=max(c,vec3(0.));
      if(tag>3.5)c=vec3(2.,1.25,.35);
      c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
      gl_FragColor=vec4(c,1.);
    }`;
  // Only filter the geometry canvas. Text, pips and portraits never enter this pass.
  function makeBloom(gl) {
    const program=gl.createProgram();
    const sources=[
      [gl.VERTEX_SHADER,`attribute vec2 pos; varying vec2 uv;
        void main(){uv=.5*(pos+1.);gl_Position=vec4(pos,0.,1.);}`],
      [gl.FRAGMENT_SHADER,`precision mediump float;
        varying vec2 uv; uniform sampler2D imageTex; uniform vec2 stepUV; uniform float threshold;
        vec3 sampleLight(float offset) {
          vec3 light=texture2D(imageTex,uv+stepUV*offset).rgb;
          return light*mix(1.,smoothstep(.64,.94,max(light.r,max(light.g,light.b))),threshold);
        }
        void main(){
          vec3 c=.228*sampleLight(0.)+.316*(sampleLight(1.38)+sampleLight(-1.38))
            +.070*(sampleLight(3.23)+sampleLight(-3.23));
          gl_FragColor=vec4(c*mix(.31,1.,threshold),0.);
        }`]
    ];
    for(const [type,src] of sources){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
      gl.deleteProgram(program);
      return null;
    }
    const coords=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,coords);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,"pos");
    const step=gl.getUniformLocation(program,"stepUV"),threshold=gl.getUniformLocation(program,"threshold");
    const fbo=gl.createFramebuffer(), src=gl.createTexture(),ping=gl.createTexture();
    let width=0,height=0;
    function allocate(texture,w,h){
      gl.bindTexture(gl.TEXTURE_2D,texture);
      // The opaque default framebuffer can only be copied to a matching RGB texture.
      const format=texture===src?gl.RGB:gl.RGBA;
      gl.texImage2D(gl.TEXTURE_2D,0,format,w,h,0,format,gl.UNSIGNED_BYTE,null);
      for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
      for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
    }
    function apply(w,h){
      const x=Math.ceil(w/4),y=Math.ceil(h/4);
      if(width!==w||height!==h){
        allocate(src,w,h);
        allocate(ping,x,y);
        width=w;height=h;
      }
      gl.bindTexture(gl.TEXTURE_2D,src);
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
      gl.useProgram(program);
      gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER,coords);
      gl.enableVertexAttribArray(pos);
      gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ping,0);
      gl.viewport(0,0,x,y);
      gl.uniform2f(step,1/x,0);
      gl.uniform1f(threshold,1);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,w,h);
      gl.bindTexture(gl.TEXTURE_2D,ping);
      gl.uniform2f(step,0,1/y);
      gl.uniform1f(threshold,0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.disableVertexAttribArray(pos);
    }
    function dispose(){
      gl.deleteTexture(src);gl.deleteTexture(ping);
      gl.deleteFramebuffer(fbo);gl.deleteBuffer(coords);gl.deleteProgram(program);
    }
    return {apply,dispose};
  }
  function create(canvas,low) {
    const gl=canvas.getContext('webgl',{antialias:!low,alpha:false,preserveDrawingBuffer:true});
    if(!gl) throw new Error('WebGL недоступний.');
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    let coarse=low;
    let mesh=architecture(coarse);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
    const attrs=['position','normal','tint','kind'].map(name=>gl.getAttribLocation(program,name));
    let bloom;
    function bindScene(){
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      attrs.forEach((loc,i)=>{
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc,i===3?1:3,gl.FLOAT,false,40,i*12);
      });
    }
    bindScene();
    const uniforms=['eye','right','down','back','framing'].map(k=>gl.getUniformLocation(program,k));
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(.041,.05,.066,1);
    const quality=gl.getUniformLocation(program,'quality');
    function draw(camera,level) {
      if(coarse!==(level===0)){
        coarse=level===0;
        mesh=architecture(coarse);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
      }
      gl.uniform1f(quality,level);
      const {w,h,eye,right,down,back,lens,cx,cy}=camera;
      const scale=Math.min(devicePixelRatio,2,Math.sqrt([850000,1450000,2400000][level]/(w*h)));
      if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
        canvas.width=Math.round(w*scale);
        canvas.height=Math.round(h*scale);
        gl.viewport(0,0,canvas.width,canvas.height);
      }
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      [eye,right,down,back].forEach((v,i)=>gl.uniform3fv(uniforms[i],v));
      gl.uniform4f(uniforms[4],2*lens/w,2*lens/h,2*cx/w-1,1-2*cy/h);
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/10);
      if(level===2&&SETTINGS.blurGlow&&!document.body.matches(".gfx-no-glow,.perf-no-blur")){
        if(bloom===undefined)bloom=makeBloom(gl);
        bloom?.apply(canvas.width,canvas.height);
        bindScene();
      }else if(bloom){
        bloom.dispose();
        bloom=undefined;
      }
    }
    draw.dispose=()=>{
      bloom?.dispose();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
    return draw;
  }
  window.DCARD_CLASSIC_SCENE = {view,create,rx,rz};
})();
