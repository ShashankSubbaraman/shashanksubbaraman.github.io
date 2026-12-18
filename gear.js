// Original STEP geometry. Reuse the complete 32T planet at all three pin positions.
function gearbox(T){
 const canvas=$('gears'), renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const world=new T.Scene(),camera=new T.OrthographicCamera(),body=new T.Group(),orbit=new T.Group()
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
 camera.position.z=600
 world.add(body,new T.HemisphereLight(0xffffff,0xc0ceee,.74))
 body.add(orbit)
 for(const [x,y,z,c] of [[2,4,5,0xffedd4],[-4,1,-4,0x99cfff]]){
  const key=new T.DirectionalLight(c,.72);key.position.set(x,y,z);world.add(key)
 }
 const meshes=gearboxParts.map((data,i)=>{
  const raw=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(raw.buffer),n=>n/250),3))
  geo.computeVertexNormals()
  return new T.Mesh(geo,new T.MeshStandardMaterial({color:[0x91a2b8,0xff7426,0x445471,0x4cb4bf][i],metalness:.22,roughness:.45,side:T.DoubleSide}))
 })
 const [planet,sun,ring,carrier]=meshes
 body.add(sun,ring);orbit.add(carrier)
 const x=42.1909,y=-22.8894
 planet.geometry.translate(-x,-y,0)
 const planets=[0,1,2].map(n=>{
  const pin=new T.Group(),gear=planet.clone()
  pin.rotation.z=n*2*Math.PI/3;gear.position.set(x,y,0);pin.add(gear);orbit.add(pin)
  return gear
 })
 function marker(parent,x,y,z){
  const dot=new T.Mesh(new T.CylinderGeometry(2,2,.8,24),new T.MeshBasicMaterial({color:0x111620}))
  dot.rotation.x=Math.PI/2;dot.position.set(x,y,z);parent.add(dot)
 }
 planets.forEach(p=>marker(p,0,18,-.3));marker(sun,10,0,-.3)
 const render=()=>renderer.render(world,camera)
 function update(){
  const turn=Number($('turn').value),theta=turn*Math.PI/180
  sun.rotation.z=theta;orbit.rotation.z=theta/6
  planets.forEach(p=>p.rotation.z=-(theta-orbit.rotation.z)*16/32)
  $('inputAngle').textContent=turn+'°'
  $('outputAngle').textContent=Math.round(turn/6)+'°'
  render()
 }
 function reset(){body.rotation.set(-.35,Math.PI-.23,.03,'YXZ');$('turn').value=0;update()}
 $('turn').oninput=update;$('gearReset').onclick=reset
 $('reverse').onclick=()=>{body.rotation.y+=Math.PI;render()}
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){body.rotation.y+=e.movementX*.012;body.rotation.x+=e.movementY*.012;render()}}
 new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight,k=Math.max(265/h,236/w)
  Object.assign(camera,{left:-w*k/2,right:w*k/2,top:h*k*.46,bottom:-h*k*.54})
  camera.updateProjectionMatrix();renderer.setSize(w,h,false);render()
 }).observe(canvas)
 reset()
}
nearModel('gears','gear-data.js',()=>gearbox(THREE),()=>{$('gearView').innerHTML='<img src="assets/gears.jpg" alt="Planetary gearbox" style="width:100%;height:100%;object-fit:contain">';$('angles').hidden=true})
