// Fixed world in altar units. X right, Y up, Z towards the local seat.
// A single view transform projects the mesh, the shield anchors and the DOM cards.
(function () {
  "use strict";

  const rad = Math.PI / 180, tau = 2 * Math.PI;
  const rx = 4.62, rz = 3.82, floor = -1.92;
  function view(w, h, choice, duel) {
    const portrait = w < h * 0.99;
    const yaw = rad * (portrait ? -2 + 3.6 * choice + 2.5 * duel : -5 + 8 * choice + 6 * duel);
    const elevation = rad * (portrait ? 62 - 12 * choice + 5 * duel : 42 - 12 * choice + 4 * duel);
    const distance = 14.9 - 1.67 * choice - 1.15 * duel;
    const lens = Math.min(w * (portrait ? 1.37 : 1.23), h * 1.77);
    const cx = w / 2, cy = h * (portrait ? 0.432 - 0.018 * choice : 0.393 - 0.037 * choice - 0.005 * duel);
    const sy = Math.sin(yaw), cyaw = Math.cos(yaw), se = Math.sin(elevation), ce = Math.cos(elevation);
    const target = [0, 0, 0.32 * choice];
    const right = [cyaw, 0, -sy], down = [se * sy, -ce, se * cyaw], back = [ce * sy, se, ce * cyaw];
    const eye = target.map((v, i) => v + distance * back[i]);
    function homogeneous(p) {
      const x = p[0] - target[0], y = p[1], z = p[2] - target[2];
      const q = sy * x + cyaw * z, depth = distance - ce * q - se * y;
      return [cx * depth + lens * (cyaw * x - sy * z), cy * depth + lens * (se * q - ce * y), depth];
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
  function architecture() {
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
    const dark=0x191e25, stone=0x545b62, light=0x878d90, edge=0x989fa2, metal=0xc5a777;
    // Floor, two low rings of stairs, then the foot and recessed neck of the altar.
    quad([-40,floor,-40],[-40,floor,40],[40,floor,40],[40,floor,-40],0x414650,1);
    lathe(0,0,[[6.3,floor,0x292e33],[6.3,-1.8,0x797d80],[6.24,-1.76,0x51555b,1],
      [5.86,-1.76,dark],[5.86,-1.67,0x898e95],[5.8,-1.63,0x555a60,1],[0,-1.63]],128,0.94);
    lathe(0,0,[[4.04,-1.64,0x353c40],[4.04,-1.48,light],[3.94,-1.39,stone],[3.83,-1.39,0x464e52],
      [3.8,-1.22,light],[3.65,-1.12,dark],[3.56,-1.12,0x393f46],[3.56,-0.9,0x242831],
      [3.86,-0.72,dark],[3.86,-0.64,stone],[4.26,-0.56,stone],[0,-0.56]],112,rz/rx);
    lathe(0,0,[[4.32,-0.63,0x292e35],[4.49,-0.54,stone],[4.51,-0.48,dark],[4.51,-0.43,0x646b70],
      [rx,-0.36,0x484f55],[rx,-0.116,0x8c9393],[4.55,-0.054,0x5f6669],
      [4.37,-0.054,0x262c33],[4.34,-0.067,metal,2],[4.29,-0.067,dark],
      [4.25,-0.067,edge],[4.21,0,0x454d53],[4.04,0,0x1b2428],[4.024,0,0x4c5a5e,3],[0,0]],160,rz/rx);
    // Shallow radial cuts, just on the outer stones. The middle stays clear.
    for(let i=0;i<32;i++) {
      const a=tau*i/32, pt=(r,t)=>[r*Math.cos(t),-0.052,r*rz/rx*Math.sin(t)];
      quad(pt(4.37,a),pt(4.37,a+0.003),pt(4.55,a+0.003),pt(4.55,a),0x242a2c);
    }
    function pillar(x,z,outer) {
      const s=outer ? 1.16 : 1, foot=outer ? -1.94 : floor;
      const base=outer ? 0x383e48 : 0x535b64;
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
      vec3 radiance=vec3(.33,.39,.46)+max(0.,dot(n,light))*vec3(.82,.72,.58)
                    +max(0.,dot(n,fill))*vec3(.21,.27,.37);
      float farLight=1.-smoothstep(5.,14.,length(p.xz))*.68;
      vec3 c=color*radiance*farLight;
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
        c*=.63+pow(spec,16.)*.88;
      } else if(tag>2.5 && tag<3.5) {
        // Broad reflected light on the untextured playing surface.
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
      c+=vec3(.52,.263,.082)*torch;
      if(tag>3.5) c=color;
      gl_FragColor=vec4(c,1.);
    }`;
  function create(canvas) {
    const gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:true});
    if(!gl) throw new Error('Для просторового прототипу увімкніть WebGL у браузері.');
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
    const mesh=architecture();
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
    ['position','normal','tint','kind'].forEach((name,i)=>{
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,i===3?1:3,gl.FLOAT,false,40,i*12);
    });
    const uniforms=['eye','right','down','back','framing'].map(k=>gl.getUniformLocation(program,k));
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(.041,.05,.066,1);
    return function draw(camera) {
      const {w,h,eye,right,down,back,lens,cx,cy}=camera;
      const scale=Math.min(devicePixelRatio,2,Math.sqrt(2400000/(w*h)));
      if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
        canvas.width=Math.round(w*scale);
        canvas.height=Math.round(h*scale);
        gl.viewport(0,0,canvas.width,canvas.height);
      }
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      [eye,right,down,back].forEach((v,i)=>gl.uniform3fv(uniforms[i],v));
      gl.uniform4f(uniforms[4],2*lens/w,2*lens/h,2*cx/w-1,1-2*cy/h);
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/10);
    };
  }
  window.DCARD_SCENE = {view,create,rx,rz};
})();
