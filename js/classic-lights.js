// One transparent point batch lets the temple stay cached while the flames move.
(function(){
  "use strict";
  const vs=`
    attribute vec4 seed;
    uniform vec2 viewport;
    uniform vec3 fires[4];
    uniform vec2 impact;
    uniform float clock,age,glow,density;
    varying vec4 tint;
    varying float mode;
    void main(){
      float id=seed.x,t=fract(seed.z+clock*(.055+.06*seed.y));
      vec2 p=vec2(seed.w,.89-t*.93);
      float radius=2.+seed.y*2.;
      mode=0.;
      vec3 mote=mix(vec3(.26,.88,.81),vec3(1.,.76,.32),step(.38,seed.y));
      tint=vec4(mote,.42*sin(t*3.14159));
      p.x+=.026*sin(clock*.44+id);
      if(id<36.){
        int index=int(mod(id,4.));
        vec3 fire=fires[index];
        p=fire.xy;
        float f=.91+.07*sin(clock*9.+float(index))+.04*sin(clock*17.+float(index));
        radius=fire.z*f;
        tint=vec4(1.,.45,.09,.40*glow);
        mode=1.;
        if(id>=4.&&id<8.){
          mode=2.;
          radius*=.34;
          tint=vec4(1.,.65,.18,.92);
        }else if(id>=8.){
          mode=0.;
          t=fract(seed.z+clock*.69);
          p+=vec2(.012*sin(clock*2.+id)*t,-.12*t);
          radius=2.6;
          tint=vec4(1.,.69,.27,(1.-t)*density);
        }
      }else if(id<60.){
        float a=seed.z*6.283185;
        p=impact+vec2(cos(a),sin(a))*(.06+.1*seed.w)*age*viewport.y/viewport;
        p.y+=age*age*.085;
        radius=3.+seed.y*4.;
        tint=vec4(mote,max(0.,1.-age)*density);
        if(id==36.){
          p=impact;
          mode=1.;
          radius=viewport.y*(.14+.18*min(age,1.));
          tint=vec4(.36,1.,.84,.43*glow*max(0.,1.-age*1.8));
        }
      }else if(id>60.+density*80.) tint.a=0.;
      gl_PointSize=radius;
      gl_Position=vec4(p*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
    }`;
  const fs=`
    precision mediump float;
    varying vec4 tint;
    varying float mode;
    void main(){
      vec2 q=gl_PointCoord*2.-1.;
      if(mode>1.5)q.x*=2.4+q.y*-1.3;
      float fade=1.-smoothstep(0.,1.,length(q));
      float alpha=fade*tint.a;
      if(mode==1.)alpha*=fade;
      gl_FragColor=vec4(tint.rgb*alpha,alpha);
    }`;
  window.DCARD_CLASSIC_LIGHTS=function(stage){
    const canvas=document.createElement("canvas");
    const gl=canvas.getContext("webgl",{alpha:true,depth:false,antialias:false});
    if(!gl)return null;
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
      console.warn(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    canvas.id="classic-lights";
    canvas.setAttribute("aria-hidden","true");
    stage.prepend(canvas);
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    const buffer=gl.createBuffer(),seeds=new Float32Array(140*4);
    for(let i=0;i<140;i++)seeds.set([i,(i*37%137)/137,(i*79%139)/139,(i*83%149)/149],i*4);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,seeds,gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(program,"seed");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,4,gl.FLOAT,false,16,0);
    const uniform=name=>gl.getUniformLocation(program,name);
    const clock=uniform("clock"),age=uniform("age"),point=uniform("impact");
    const glow=uniform("glow"),density=uniform("density"),fires=uniform("fires[0]"),viewport=uniform("viewport");
    const anchors=[[-5.89,1.1,-1.92],[5.89,1.1,-1.92],[-2.25,1.1,-6.41],[2.25,1.1,-6.41]];
    let camera,loop,hit=null,seconds=0,struck=-10;
    function tick(now,dt){
      if(isPaused)return;
      seconds+=dt;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(clock,seconds);
      gl.uniform1f(age,(seconds-struck)/.46);
      if(hit){
        const [x,y]=camera.project(hit);
        gl.uniform2f(point,x/camera.w,y/camera.h);
        if(seconds-struck>.5)hit=null;
      }
      gl.drawArrays(gl.POINTS,0,140);
    }
    function project(view){
      camera=view;
      canvas.hidden=SETTINGS.preset==="low"||SETTINGS.vfxLevel==="minimal"||
        document.body.matches(".perf-no-arena-anim,.gfx-no-particles")||
        matchMedia("(prefers-reduced-motion: reduce)").matches;
      if(canvas.hidden){loop?.stop();loop=null;return;}
      const w=Math.ceil(view.w*.75), h=Math.ceil(view.h*.75);
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
      gl.uniform2f(viewport,w,h);
      gl.uniform3fv(fires,anchors.flatMap(p=>{
        const [x,y,d]=view.project(p);
        return [x/view.w,y/view.h,1.8*view.lens/d];
      }));
      gl.uniform1f(density,SETTINGS.vfxLevel==="full"?1:.36);
      gl.uniform1f(glow,SETTINGS.blurGlow&&!document.body.matches(".gfx-no-glow,.perf-no-blur")?1:0);
      loop ||= FrameLimiter.loop(tick);
    }
    function dispose(){
      loop?.stop();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    return {project,dispose,spark(p){hit=p;struck=seconds;}};
  };
})();

