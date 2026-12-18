const T=THREE
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function viewer(id,build){
 const canvas=$(id),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,2000),root=new T.Group()
 scene.add(root,new T.HemisphereLight(0xe1efff,0x505570,.76))
 for(const [color,strength,x,y,z] of [[0xfff2df,.73,4,7,5],[0x82bcff,.91,-4,3,-4],[0xff925b,.32,-4,-2,1]]){
 const light=new T.DirectionalLight(color,strength);light.position.set(x,y,z);scene.add(light)}
 const robot=id==='robot'
 build(root)
 let dragging=false,angle=0,tilt=0,dirty=true,visible=true
 const resize=()=>{cam.aspect=canvas.clientWidth/canvas.clientHeight
 renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
 cam.position.z=(robot?283:268)/Math.min(1,cam.aspect)
 cam.updateProjectionMatrix();dirty=true}
 new ResizeObserver(resize).observe(canvas);resize()
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(canvas)
 canvas.onpointerdown=e=>{dragging=true;canvas.setPointerCapture(e.pointerId)}
 canvas.onlostpointercapture=()=>dragging=false
 canvas.onpointermove=e=>{if(dragging){angle+=e.movementX*.012;tilt+=e.movementY*.01;dirty=true}}
 if(robot){
 $('explode').oninput=()=>{root.children.forEach(m=>m.position.copy(m.offset).multiplyScalar($('explode').value/100));dirty=true}
 $('reset').onclick=()=>{angle=tilt=0;$('explode').value=0;$('explode').oninput()}
 }else addEventListener('scroll',()=>dirty=true)
 function draw(t){
 requestAnimationFrame(draw)
 if(!dirty&&(!visible||robot||reduced))return
 dirty=false
 const shift=reduced?0:Math.min(1,scrollY/innerHeight)
 root.rotation.set((robot?.82:.34)+tilt,angle+(robot?-.82:-.52+shift*.85+(reduced?0:.12*Math.sin(t*.00045))),robot?0:.34,'YXZ')
 if(!robot)root.children.forEach(m=>{if(m.offset)m.position.copy(m.origin).addScaledVector(m.offset,shift)})
 renderer.render(scene,cam)
 if(!robot){canvas.previousElementSibling.hidden=true;$('label').textContent='Illustrative spacecraft · Drag to rotate'}
 else canvas.style.backgroundImage='none'
 }
 requestAnimationFrame(draw)
}
function satellite(root){
 const metal=0xc8d4e4,gold=0xc28c48,black=0x242b37
 function part(geo,c,x,y,z){
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,metalness:.36,roughness:.48}))
 mesh.position.set(x,y,z);root.add(mesh);return mesh}
 const box=(x,y,z,w,h,d,c)=>part(new T.BoxGeometry(w,h,d),c,x,y,z)
 const tube=(x,y,z,r,d,c)=>{const m=part(new T.CylinderGeometry(r,r,d,48),c,x,y,z);m.rotation.x=Math.PI/2;return m}
 box(0,0,0,35,35,36,black)
 for(let s of [-1,1]){
 box(s*22,0,0,14,2,2,metal)
 for(let i=0;i<2;i++){
 const x=s*(38+i*22)
 box(x,0,0,21.5,32,1,metal)
 box(x,0,.55,21,31.5,.3,0x142e61)
 for(let j=-4;j<=4;j++)box(x+j*2.35,0,.75,.09,31,.09,0x6a8cbd)
 for(let j=-6;j<=6;j++)box(x,j*2.4,.78,21,.1,.1,0x91a2b7)
 }
 for(let j of [-1,1]){
 box(s*17,j*17,0,2,2,39,metal)
 tube(s*14,j*14,19,1.7,3,metal)
 }
 for(let j=-1;j<=1;j++){
 const panel=box(j*11,s*18,0,10.6,1.3,33,j===0?metal:gold)
 panel.origin=panel.position.clone();panel.offset=new T.Vector3(j*4,s*18,0)
 box(s*17.7,0,j*11,.8,30,10,gold)
 }
 }
 for(const [z,r,d,c] of [[18,15,2,metal],[21,13,5,black],[24,13.4,1,gold],[26,11,3,metal],[28,9,1,black],[29,7,1,0x16376a],[30,4,.6,0x09162a]])tube(0,0,z,r,d,c)
 for(let i=0;i<18;i++)tube(12*Math.cos(i*.349),12*Math.sin(i*.349),25,.45,1,metal)
}
function mouse(root){
 const colors=[0x146963,0x242930,0xffa343,0xa8b6c6,0x343c49,0xd5b579]
 const offsets=[[0,-22,0],[0,-22,0],[-13,0,0],[13,0,0],[-31,0,0],[31,0,0],[0,26,15],[0,29,-9]]
 for(const [g,c,data] of parts){
 const bytes=Uint8Array.from(atob(data),ch=>ch.charCodeAt(0))
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes.buffer),n=>n/400),3))
 geo.rotateX(-Math.PI/2);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:colors[c],side:T.DoubleSide,roughness:.6}))
 mesh.offset=new T.Vector3(...offsets[g]);root.add(mesh)
 }
}
try{viewer('space',satellite)}catch(e){console.warn('Spacecraft still view',e)}
nearModel('robot','model.js',()=>viewer('robot',mouse),()=>{
 $('status').textContent='Bulldog Byte · Earlier revision · Still view'
 $('robot').parentElement.querySelector('.controls').hidden=true
})
