import * as T from './assets/three.module.js'
const stage=document.querySelector('.model'), control=document.querySelector('.rotate')
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
const scene=new T.Scene(), camera=new T.OrthographicCamera(-3.94,3.94,3.94,-3.94,.1,40)
camera.position.z=12
const group=new T.Group()
scene.add(group)
const {sin,cos,PI}=Math, V=T.Vector3
function spine(t){return new V(sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.13*sin(3*t))}
const N=384, points=Array.from({length:N},(_,i)=>spine(i*2*PI/N))
const spread={value:0}
const material=new T.ShaderMaterial({
 uniforms:{spread}, vertexShader:`
 attribute vec3 offset;
 attribute vec3 finish;
 varying vec3 norm, paint;
 uniform float spread;
 void main(){
 norm=normalMatrix*normal; paint=finish;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position+offset*spread,1.);
 }`,
 fragmentShader:`
 varying vec3 norm, paint;
 float strip(float d,float w){return exp(-d*d/w);}
 void main(){
 vec3 n=normalize(norm);
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float y=r.y+.36*r.x-.14*r.z;
 float l=.075+.38*smoothstep(-.18,.91,y)+.17*n.y;
 l+=.9*strip(y-.65,.043)+.51*strip(y+.73,.013)+.25*strip(y+.43,.002);
 l+=.94*strip(r.x+.65*r.y+.86,.01)+.55*strip(r.x-.69,.001);
 l*=.38+.62*smoothstep(-.6,.4,-r.x+.5*r.z);
 float rim=pow(1.-abs(n.z),3.);
 vec3 metal=vec3(.94,.96,1.)*l+vec3(.27,.23,.2)*rim;
 float warm=strip(r.x+r.y*.7-.94,.085)+.48*strip(y+.96,.065);
 metal+=vec3(1.,.305,.08)*warm;
 vec3 copper=vec3(1.,.265,.035)*(.83+l*.48)+vec3(.2,.34,.16)*l*l;
 vec3 color=mix(metal,copper,paint.x)*paint.y*paint.z;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 gl_FragColor=vec4(color+(grain-.5)*.042,1.);
 }`
})
// Sweep a filleted rectangular section around a trefoil, keeping the laminations parallel.
const pos=[],norm=[],finish=[],offset=[],idx=[]
for(let layer=-5;layer<=5;layer++){
 const h=layer*.118, base=pos.length/3, sides=20
 for(let i=0;i<N;i++){
  const p=points[i],t=i*PI*2/N
  const dir=spine(t+.001).sub(spine(t-.001)).normalize()
  const a=new V(-dir.y,dir.x,0).normalize(),b=dir.clone().cross(a)
  const twist=.48*sin(3*t+.4)+.35
  a.applyAxisAngle(dir,twist); b.applyAxisAngle(dir,twist)
  for(let k=0;k<sides;k++){
   const corner=Math.floor(k/5), angle=(corner+(k%5)/4)*PI/2
   const x=(corner===0||corner===3?1:-1),z=corner<2?1:-1
   const pt=p.clone().addScaledVector(a,x*.515+.029*cos(angle)).addScaledVector(b,h+z*.021+.029*sin(angle))
   const n=a.clone().multiplyScalar(cos(angle)).addScaledVector(b,sin(angle))
   pos.push(...pt.toArray()); norm.push(...n.toArray());offset.push(...b.clone().multiplyScalar(h).toArray())
   let ao=1
   for(let j=0;j<N;j+=4){
    const q=points[j],d=q.distanceTo(pt)
    if(d<3.4 && q.z>pt.z+.6 && Math.min(Math.abs(j-i),N-Math.abs(j-i))>25)ao=Math.min(ao,.29+.71*T.MathUtils.smoothstep(d,1.1,3.4))
   }
   finish.push(layer===1||layer===0?1:0,ao,layer*z===5?1:1-.72*Math.abs(sin(angle)))
   const v=base+i*sides,w=base+((i+1)%N)*sides,next=(k+1)%sides
   idx.push(v+k,v+next,w+k,v+next,w+next,w+k)
  }
 }
}
const geo=new T.BufferGeometry()
for(const [name,data] of Object.entries({position:pos,normal:norm,offset,finish}))geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
geo.setIndex(idx);group.add(new T.Mesh(geo,material))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let x=0,y=0,tx=0,ty=0,drag,frame,paused=false,visible=true,vx=0,vy=0,lastT=0,moveT=0
const end=document.querySelector('.return')
let closing=false
function size(){
 const side=Math.min(1500,Math.round(stage.clientWidth*Math.min(2,devicePixelRatio)))
 renderer.setSize(side,side,false)
}
function draw(time=0){
 frame=0
 const live=!reduced.matches&&!paused
 const dt=Math.min(50,lastT?time-lastT:16);lastT=time
 let spinning=false
 if(!drag&&(Math.abs(vx)>.00004||Math.abs(vy)>.00004)){
  tx+=vx*dt;ty+=vy*dt
  const k=Math.pow(.05,dt/1000);vx*=k;vy*=k
  spinning=true
 }
 x+=(tx-x)*(live?.105:1);y+=(ty-y)*(live?.105:1)
 const scroll=!live?0:closing?T.MathUtils.smoothstep(end.getBoundingClientRect().top/innerHeight,.27,1):Math.min(1,scrollY/stage.parentElement.clientHeight)
 spread.value=scroll*scroll*2.8
 group.rotation.set(.17+y+(live?.09*sin(time*.00062):0)+scroll*.75,-.24+x+(live?.14*sin(time*.00042):0),-.32+scroll*.42)
 group.position.y=.21+(live?.055*sin(time*.001):0)
 renderer.render(scene,camera)
 if((live||spinning)&&visible)frame=requestAnimationFrame(draw);else lastT=0
}
function request(){if(!frame)frame=requestAnimationFrame(draw)}
stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,tx,ty];vx=vy=0;moveT=e.timeStamp})
stage.onpointermove=e=>{if(drag){
 const nx=drag[2]+(e.clientX-drag[0])*.009,ny=drag[3]+(e.clientY-drag[1])*.009,d=Math.max(1,e.timeStamp-moveT)
 vx=vx*.5+((nx-tx)/d)*.5;vy=vy*.5+((ny-ty)/d)*.5;moveT=e.timeStamp
 tx=nx;ty=ny;request()}}
stage.onlostpointercapture=e=>{
 drag=null
 if(e.timeStamp-moveT>90)vx=vy=0
 const m=.012;vx=Math.max(-m,Math.min(m,vx));vy=Math.max(-m,Math.min(m,vy))
 request()
}
stage.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();tx+=.22*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));ty+=.22*((e.key==='ArrowDown')-(e.key==='ArrowUp'));request()}}
control.onclick=()=>{paused=!paused;control.setAttribute('aria-pressed',String(paused));control.querySelector('span').textContent=paused?'Resume':'Pause';request()}
control.title='Pause or resume automatic motion';control.setAttribute('aria-label',control.title)
if(reduced.matches)control.hidden=true
size();draw();stage.append(renderer.domElement)
new ResizeObserver(()=>{size();request()}).observe(stage)
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.isIntersecting){
   closing=entry.target===end
   entry.target.append(renderer.domElement)
   visible=true
   request()
  }else if(entry.target.contains(renderer.domElement))visible=false
 }
})
observer.observe(stage)
observer.observe(end)
renderer.domElement.addEventListener('webglcontextlost',()=>renderer.domElement.remove())
