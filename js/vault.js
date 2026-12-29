// Геометрія DCARD-Vaults.blend. Завантажуємо лише вибрану рідкість, зокрема через file://.
(function () {
  "use strict";
  const assets = new Map();
  let renderer;

  function register(key, model, packed) {
    const entry = assets.get(key);
    if (!entry) return;
    const bytes = Uint8Array.from(atob(packed), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    new Response(stream).arrayBuffer().then(buffer => {
      model.data = new Uint8Array(buffer);
      entry.resolve(model);
    }, entry.reject);
  }

  function prepare(key) {
    if (!assets.has(key)) {
      const entry = {};
      assets.set(key, entry);
      entry.promise = new Promise((resolve, reject) => {
        entry.resolve = resolve;
        entry.reject = reject;
        if (!window.DecompressionStream) return reject(new Error("Браузер не підтримує gzip"));
        const script = document.createElement("script");
        script.src = "assets/vaults/" + key + ".js?v=1";
        script.onerror = () => {
          script.remove();
          reject(new Error("Не вдалося завантажити скриню " + key));
        };
        script.onload = () => script.remove();
        document.head.appendChild(script);
      }).catch(error => {
        assets.delete(key);
        console.warn(error);
        return null;
      });
    }
    return assets.get(key).promise;
  }

  const vertex = `#version 300 es
  layout(location=0) in vec3 point;
  layout(location=1) in vec3 normal;
  layout(location=2) in float material;
  layout(location=3) in float occlusion;
  uniform vec3 pivot, shift;
  uniform vec4 quaternion;
  uniform vec3 view;
  uniform vec3 motion;
  uniform vec2 anchor;
  uniform vec3 palette[32];
  out vec3 local, position, N, albedo, surface, eye;
  out float ao;
  vec3 spin(vec3 p) {
    return p + 2.*cross(quaternion.xyz,cross(quaternion.xyz,p)+quaternion.w*p);
  }
  vec3 camera(vec3 p) {
    p.yz = mat2(cos(motion.y),sin(motion.y),-sin(motion.y),cos(motion.y))*p.yz;
    p.xy = mat2(cos(motion.x),-sin(motion.x),sin(motion.x),cos(motion.x))*p.xy;
    return vec3(p.x, .96*p.z+.28*p.y, .28*p.z-.96*p.y);
  }
  void main(){
    local=point*.0001;
    position=spin(local-pivot)+pivot+shift;
    vec3 foot=vec3(0.,anchor);
    vec3 c=camera(position-foot)+vec3(sin(motion.x)*anchor.x,.28*cos(motion.x)*anchor.x,-.96*cos(motion.x)*anchor.x);
    float w=1.-c.z/11.;
    gl_Position=vec4(c.xy*view.xy + vec2(0.,view.z+motion.z)*w, -c.z*.14, w);
    N=camera(spin(normal));
    eye=vec3(0.,0.,11.)-c;
    int i=int(material)*2;
    albedo=palette[i];
    surface=palette[i+1];
    ao=occlusion;
    // The broad cap shares its vertex AO with the recessed side seams.
    if(abs(surface.x-.45)<.005 && local.z>1.61 && abs(normal.x)<.45){
      vec3 arc=normalize(vec3(0.,local.y*1.35,.99-.44*abs(local.y)));
      N=camera(spin(arc));
      ao=max(ao,.85);
    }
  }`;

  const fragment = `#version 300 es
  precision highp float;
  in vec3 local, position, N, albedo, surface, eye;
  in float ao;
  uniform vec4 energy;
  uniform vec3 initial, reward;
  uniform sampler2D grain;
  out vec4 color;
  float band(float d,float width){
    float x=d/width;
    return exp(-x*x);
  }
  // Soft boxes in camera space. Parallax keeps long flat facets from reflecting a single value.
  vec3 studio(vec3 r,vec3 p,float rough){
    vec3 q=normalize(r+p*.21);
    float w=rough*rough;
    float light=band(q.y-.48+.24*q.x,.078+w)*smoothstep(.0,.6,-q.z);
    float strip=band(q.x+.65,.036+w)*band(q.y+.24,.4);
    float edge=band(q.x-.78,.028+w)*band(q.y-.16,.65);
    float floorLight=band(q.y+.76,.045+w)*band(q.x+.3,.53);
    return vec3(.052,.049,.065)+vec3(.34,.39,.56)*max(q.y,0.)
      +(vec3(1.,.88,.73)*(light*4.6+strip*2.9+floorLight*1.5)
      +vec3(.76,.85,1.)*edge*4.6)/(1.+w*6.);
  }
  vec3 specular(vec3 n,vec3 v,vec3 l,vec3 f,float a){
    vec3 h=normalize(l+v);
    float nl=max(dot(n,l),0.),nv=max(dot(n,v),.001),nh=max(dot(n,h),0.);
    float d=1.+nh*nh*(a*a-1.);
    float k=a*.5;
    return mix(f,vec3(1.),pow(max(0.,1.-dot(v,h)),5.))*a*a*nl/
      (12.566*d*d*mix(nv,1.,k)*mix(nl,1.,k));
  }
  void main(){
    vec3 n=normalize(N),v=normalize(eye);
    if(dot(n,v)<0.) n=-n;
    vec2 uv=(local.xy+local.z*vec2(.38,1.))*.68;
    float height=texture(grain,uv).r-.5;
    vec3 dx=dFdx(eye),dy=dFdy(eye);
    vec3 a=cross(dy,n),b=cross(n,dx);
    float det=dot(dx,a);
    n=normalize(n+.0016*sign(det)*(a*dFdx(height)+b*dFdy(height))/max(abs(det),1e-7));
    vec3 r=reflect(-v,n);
    float metal=surface.x,rough=clamp(surface.y+.08*height,.14,.85);
    vec3 base=albedo*(.845+height*.74);
    vec3 f=mix(vec3(.04),base,metal);
    vec3 p=vec3(0.,0.,11.)-eye-vec3(0.,1.,0.);
    vec3 key=normalize(vec3(-2.4,4.,2.)-p);
    vec3 rim=normalize(vec3(2.,2.5,-3.)-p);
    vec3 fill=normalize(vec3(3.,1.,1.)-p);
    float sky=smoothstep(.12,2.1,position.z);
    vec3 irradiance=vec3(.19+.22*sky)+vec3(1.,.88,.81)*max(dot(n,key),0.)*2.2
      +vec3(.54,.68,1.)*max(dot(n,fill),0.)*.86;
    vec3 lit=base*(1.-metal)*irradiance;
    lit+=studio(r,p,rough)*mix(f,vec3(1.-rough),pow(1.-clamp(dot(n,v),0.,1.),5.));
    lit+=vec3(1.,.91,.84)*specular(n,v,key,f,rough*rough+.29)*2.5
        +vec3(.72,.84,1.)*specular(n,v,rim,f,rough*rough+.12)*3.;
    float enamel=1.-smoothstep(.001,.015,abs(metal-.45));
    lit+=enamel*(base*(.25+.57*sky)+vec3(.98,.75,.72)*band(r.y-.89+.24*r.x,.088)*max(0.,-r.z));
    lit*=mix(.084,1.,mix(ao*ao,ao,.48*enamel))*(.62+.38*sky);
    float path=abs(position.x)+max(0.,position.y+.92);
    float wave=smoothstep(path-.24,path+.24,energy.y);
    vec3 hue=mix(initial,reward,wave);
    float distanceToSeam=abs(position.z-energy.x);
    float inner=1.-smoothstep(.72,.96,abs(position.y));
    float hot=exp(-distanceToSeam*12.)*.6+exp(-distanceToSeam*90.)*4.8;
    hot*=smoothstep(-1.095,-1.01,position.y);
    if(surface.z>1.5) lit=mix(lit*.4,hue*2.,min(1.,energy.z));
    else if(surface.z>.5) lit+=albedo*.64;
    lit+=hue*hot*energy.z;
    lit+=reward*energy.w*(.05+inner*.63)*smoothstep(.64,1.25,position.z)
      *(1.-smoothstep(1.26,3.6,position.z));
    vec3 x=max(lit*.93,vec3(0.));
    vec3 mapped=x*(1.8*x+.15)/(x*(1.8*x+.73)+.17);
    color=vec4(mix(12.92*mapped,1.055*pow(mapped,vec3(1./2.4))-.055,step(vec3(.0031308),mapped)),1.);
  }`;

  // Fixed procedural pool. The first 16 sprites integrate soft fog ellipsoids behind the mesh.
  const motes = `#version 300 es
  uniform vec4 screen;
  uniform vec3 clock;
  uniform vec3 hue;
  out vec4 tint;
  out float stretch;
  void main(){
    float id=float(gl_VertexID), t=clock.x;
    float a=fract(id*.618034), b=fract(id*.413), c=fract(id*.73205);
    float s=screen.z, floorY=screen.w;
    float beam=smoothstep(2050.,2220.,t)*(1.-smoothstep(2440.,2980.,t));
    float size, depth;
    vec2 xy;
    if(id<16.){
      float x=(a-.5)*4.8;
      xy=vec2(x+.13*sin(t*.002+id),.1+b*.19+c*beam);
      size=1.2+c;
      depth=.4;
      tint=vec4(mix(vec3(.42,.36,.48),hue,beam),(.025*clock.y+.16*beam*exp(-x*x))*smoothstep(420.,620.,t));
      stretch=2.7-beam;
    }else if(t<2050.){
      float p=clamp((t-(t<1720.?420.:1720.)-c*44.)/480.,0.,1.);
      float x=(a<.5?-1.:1.)*(1.22+(1.-pow(1.-p,3.))*(.48+b))-.36;
      xy=vec2(x,-.27-.13*x+p*(1.-p)*(2.*c-.35));
      size=.095+.35*p;
      depth=-.42;
      tint=vec4(1.,.71,.38,.18*(1.-p)*smoothstep(0.,.12,p));
      stretch=1.6;
    }else{
      float p=clamp((t-2050.-c*225.)/(510.+b*450.),0.,1.);
      xy=vec2((a-.5)*(.6+3.*p),clock.z+p*(3.+6.*c));
      size=.07+.24*b*(1.-p);
      depth=a<.3?.3:-.5;
      tint=vec4(mix(hue,vec3(1.,.97,.79),b*b),beam*(1.-p));
      stretch=7.;
    }
    gl_Position=vec4(xy*2.*s/screen.xy+vec2(0.,floorY),depth,1.);
    gl_PointSize=max(1.,s*size);
  }`;
  const mist = `#version 300 es
  precision highp float;
  in vec4 tint;
  in float stretch;
  out vec4 color;
  void main(){
    vec2 d=gl_PointCoord*2.-1.;
    d*=stretch>4.?vec2(stretch,1.):vec2(1.,stretch);
    float opacity=tint.a*pow(max(0.,1.-dot(d,d)),2.5);
    color=vec4(tint.rgb*opacity,opacity);
  }`;
  const triangle = `#version 300 es
  void main(){
    gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
  }`;
  const optics = `#version 300 es
  precision highp float;
  uniform sampler2D frame;
  uniform vec4 lens;
  out vec4 color;
  void main(){
    vec2 px=1./vec2(textureSize(frame,0)), uv=gl_FragCoord.xy*px;
    float speed=lens.x+smoothstep(lens.y,lens.y+.07,uv.y)*lens.z;
    color=texture(frame,uv);
    if(abs(speed)>.1){
      for(int i=1;i<6;i++) color+=texture(frame,uv+vec2(0.,px.y*speed*float(i)*.2));
      color/=6.;
    }
    vec3 halo=vec3(0.);
    for(int i=0;i<12;i++){
      float f=float(i);
      vec3 c=texture(frame,uv+px*vec2(cos(f*2.4),sin(f*2.4))*(1.+f*.68)*lens.w).rgb;
      halo+=c*smoothstep(.78,.99,max(max(c.r,c.g),c.b));
    }
    color.rgb+=halo*.022;
    color.a=min(1.,color.a+max(max(halo.r,halo.g),halo.b)*.018);
  }`;

  function createRenderer() {
    const canvas = document.createElement("canvas");
    canvas.className = "vault-model";
    const gl = canvas.getContext("webgl2", {alpha:true, antialias:true, depth:true});
    if (!gl) return null;
    function link(vertex,fragment){
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      return program;
    }
    const program=link(vertex,fragment), pool=link(motes,mist), post=link(triangle,optics);
    const screen=gl.getUniformLocation(pool,"screen"), clock=gl.getUniformLocation(pool,"clock");
    const hue=gl.getUniformLocation(pool,"hue"), lens=gl.getUniformLocation(post,"lens");
    const frame=gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,frame);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.useProgram(post);
    gl.uniform1i(gl.getUniformLocation(post,"frame"),1);
    gl.activeTexture(gl.TEXTURE0);
    let scale,baseline,particleCount,blur,prior;
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const u = {};
    for (const key of ["pivot","shift","quaternion","view","motion","anchor","palette","energy","initial","reward"]) {
      u[key] = gl.getUniformLocation(program, key);
    }
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,128,128,0,gl.RED,gl.UNSIGNED_BYTE,
      Uint8Array.from(atob(window.DCARD_VAULT_GRAIN), c => c.charCodeAt(0)));
    gl.generateMipmap(gl.TEXTURE_2D);
    const vertices = gl.createBuffer(), indices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    // 12 байтів на вершину: координати, нормаль, матеріал, затінення, вирівнювання.
    gl.vertexAttribPointer(0, 3, gl.SHORT, false, 12, 0);
    gl.vertexAttribPointer(1, 3, gl.BYTE, true, 12, 6);
    gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, false, 12, 9);
    gl.vertexAttribPointer(3, 1, gl.UNSIGNED_BYTE, true, 12, 10);
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    function setModel(model, initial, reward) {
      gl.bufferData(gl.ARRAY_BUFFER, model.data.subarray(0, model.offset), gl.STATIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, model.data.subarray(model.offset), gl.STATIC_DRAW);
      prior=null;
      particleCount=document.body.matches(".gfx-no-particles") ? 0 : 96;
      blur=!document.body.matches(".gfx-no-glow,.perf-no-blur");
      gl.useProgram(pool);
      gl.uniform3fv(hue,reward);
      gl.useProgram(program);
      gl.uniform3fv(u.palette, model.palette.flat());
      const linear=c=>c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4;
      gl.uniform3fv(u.initial, initial.map(linear));
      gl.uniform3fv(u.reward, reward.map(linear));
      gl.uniform2f(u.anchor, model.foot, model.bottom);
    }
    function draw(model, pose, t=0, lite=false) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(u.motion, pose.yaw, pose.pitch, pose.offset);
      gl.uniform4f(u.energy, model.hinge[2], pose.wave, pose.power, pose.flash);
      const release = pose.release;
      if(t<2550) for (const part of model.parts) {
        if (part.center) {
          const [w,x,y,z] = part.rot;
          const qw = 1 + (w - 1) * release;
          const length = Math.hypot(qw,x*release,y*release,z*release);
          const k = release / length;
          gl.uniform4f(u.quaternion,x*k,y*k,z*k,qw/length);
          gl.uniform3fv(u.pivot, part.center);
          gl.uniform3f(u.shift, ...part.move.map(d => d*release));
        } else {
          const half = part === model.parts[1] ? -pose.angle / 2 : 0;
          gl.uniform4f(u.quaternion, Math.sin(half),0,0,Math.cos(half));
          gl.uniform3fv(u.pivot, model.hinge);
          gl.uniform3f(u.shift, 0,0,0);
        }
        gl.drawElements(gl.TRIANGLES, part.count, gl.UNSIGNED_INT, part.start*4);
      }
      const w=canvas.width,h=canvas.height;
      if(blur && !lite && t<2550){
        const dt=Math.max(1,t-(prior?.t??t));
        const drift=prior && (t<420 || t>=2160) ? (prior.offset-pose.offset)*h*3/dt : 0;
        const swing=prior && t>=2000 && t<2150 ? (prior.angle-pose.angle)*scale*7/dt : 0;
        gl.disable(gl.DEPTH_TEST);
        gl.useProgram(post);
        gl.activeTexture(gl.TEXTURE1);
        gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);
        gl.uniform4f(lens,Math.max(-16,Math.min(16,drift)),(1+baseline+pose.offset)*.5+scale/h,swing,scale/105);
        gl.enable(gl.SCISSOR_TEST);
        const half=Math.ceil(scale*2.75);
        gl.scissor(Math.floor(w/2)-half,0,half*2,h);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.disable(gl.SCISSOR_TEST);
        gl.activeTexture(gl.TEXTURE0);
        gl.enable(gl.DEPTH_TEST);
      }
      prior={t,offset:pose.offset,angle:pose.angle};
      if(particleCount && t<3000){
        gl.useProgram(pool);
        gl.uniform4f(screen,w,h,scale,baseline);
        gl.uniform3f(clock,t,pose.power,1.2*Math.pow(Math.min(1,Math.max(0,(2460-t)/300)),3));
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.drawArrays(gl.POINTS,lite?16:0,lite?24:particleCount);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      gl.useProgram(program);
    }
    function resize(w, h, floor, units, ratio) {
      scale=units*ratio;
      baseline=1-2*floor/h;
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3f(u.view, 2*units/w, 2*units/h,baseline);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,canvas.width,canvas.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.activeTexture(gl.TEXTURE0);
    }
    function release() {
      canvas.remove();
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.activeTexture(gl.TEXTURE0);
      canvas.width = canvas.height = 1;
      gl.bufferData(gl.ARRAY_BUFFER, 0, gl.STATIC_DRAW);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, 0, gl.STATIC_DRAW);
    }
    return {gl, canvas, setModel, draw, resize, release};
  }

  function attach(stage, model, initial, reward) {
    if (!renderer || renderer.gl.isContextLost()) renderer = createRenderer();
    if (!renderer) return null;
    renderer.setModel(model, initial, reward);
    stage.appendChild(renderer.canvas);
    return renderer;
  }

  window.DCARD_VAULT = {register, prepare, attach};
})();
