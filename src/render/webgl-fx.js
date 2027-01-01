const VERTEX_SHADER = `
attribute vec2 a_position;
attribute float a_size;
attribute float a_alpha;
attribute vec3 a_color;
uniform vec2 u_resolution;
varying float v_alpha;
varying vec3 v_color;
void main() {
  vec2 zeroToOne = a_position / u_resolution;
  vec2 clip = zeroToOne * 2.0 - 1.0;
  gl_Position = vec4(clip * vec2(1.0, -1.0), 0.0, 1.0);
  gl_PointSize = a_size;
  v_alpha = a_alpha;
  v_color = a_color;
}`;
const FRAGMENT_SHADER = `
precision mediump float;
varying float v_alpha;
varying vec3 v_color;
void main() {
  vec2 p = gl_PointCoord - vec2(0.5);
  float d = length(p);
  float alpha = smoothstep(0.5, 0.08, d) * v_alpha;
  gl_FragColor = vec4(v_color, alpha);
}`;
const COLORS = {
  jade:[0.30,1.0,0.70], turquoise:[0.25,0.85,1.0], ruby:[1.0,0.25,0.38],
  amber:[1.0,0.78,0.25], amethyst:[0.72,0.40,1.0], sunstone:[1.0,0.48,0.16]
};
function compile(gl, type, source) {
  const shader=gl.createShader(type); gl.shaderSource(shader,source); gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){ gl.deleteShader(shader); return null; }
  return shader;
}
export class WebGLBoardFX {
  constructor(canvas) {
    this.canvas=canvas; this.gl=null; this.program=null; this.buffer=null; this.particles=[];
    if(!canvas) return;
    try {
      const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false}) ||
        canvas.getContext("experimental-webgl",{alpha:true});
      if(!gl) return;
      const vs=compile(gl,gl.VERTEX_SHADER,VERTEX_SHADER), fs=compile(gl,gl.FRAGMENT_SHADER,FRAGMENT_SHADER);
      if(!vs||!fs) return;
      const program=gl.createProgram(); gl.attachShader(program,vs); gl.attachShader(program,fs); gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
      this.gl=gl; this.program=program; this.buffer=gl.createBuffer();
      this.locations={
        position:gl.getAttribLocation(program,"a_position"), size:gl.getAttribLocation(program,"a_size"),
        alpha:gl.getAttribLocation(program,"a_alpha"), color:gl.getAttribLocation(program,"a_color"),
        resolution:gl.getUniformLocation(program,"u_resolution")
      };
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    } catch { this.gl=null; }
  }
  resize(width,height,dpr=1) {
    if(!this.canvas||!this.gl) return;
    const ratio=Math.min(Math.max(1,dpr||1),2);
    const w=Math.max(1,Math.round(width*ratio)), h=Math.max(1,Math.round(height*ratio));
    if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}
    this.width=width; this.height=height; this.dpr=ratio;
    this.gl.viewport(0,0,w,h);
  }
  triggerBurst(x,y,type="amber",count=14) {
    const color=COLORS[type]||COLORS.amber;
    for(let i=0;i<Math.min(count,40);i++){
      const a=Math.random()*Math.PI*2, speed=35+Math.random()*125;
      this.particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:.35+Math.random()*.3,max:.65,size:5+Math.random()*9,color});
    }
    if(this.particles.length>360) this.particles.splice(0,this.particles.length-360);
  }
  render(dt=0,paused=false) {
    const gl=this.gl; if(!gl||!this.width||!this.height) return;
    if(!paused) for(let i=this.particles.length-1;i>=0;i--){
      const p=this.particles[i]; p.life-=Math.min(.05,dt||0);
      if(p.life<=0){this.particles.splice(i,1);continue;}
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=90*dt;
    }
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    if(!this.particles.length) return;
    const data=new Float32Array(this.particles.length*7);
    this.particles.forEach((p,i)=>{
      const o=i*7; data[o]=p.x*this.dpr; data[o+1]=p.y*this.dpr;
      data[o+2]=p.size*this.dpr; data[o+3]=Math.max(0,p.life/p.max);
      data[o+4]=p.color[0]; data[o+5]=p.color[1]; data[o+6]=p.color[2];
    });
    gl.useProgram(this.program); gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer); gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
    const stride=7*4, L=this.locations;
    gl.enableVertexAttribArray(L.position); gl.vertexAttribPointer(L.position,2,gl.FLOAT,false,stride,0);
    gl.enableVertexAttribArray(L.size); gl.vertexAttribPointer(L.size,1,gl.FLOAT,false,stride,8);
    gl.enableVertexAttribArray(L.alpha); gl.vertexAttribPointer(L.alpha,1,gl.FLOAT,false,stride,12);
    gl.enableVertexAttribArray(L.color); gl.vertexAttribPointer(L.color,3,gl.FLOAT,false,stride,16);
    gl.uniform2f(L.resolution,this.canvas.width,this.canvas.height);
    gl.drawArrays(gl.POINTS,0,this.particles.length);
  }
}
