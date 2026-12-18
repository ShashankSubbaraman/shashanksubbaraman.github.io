// Schematic kinematics only. Local +Y runs along the finger, +Z toward the palm.
function buildHand(T){
 const canvas=$('fingers'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const world=new T.Scene(),camera=new T.OrthographicCamera(),root=new T.Group()
 world.add(root,new T.HemisphereLight(0xffffff,0x899bba,.85))
 camera.position.z=480
 for(const [x,y,z,color] of [[3,5,5,0xfff4df],[-3,2,-3,0x9fcfff]]){
   const lamp=new T.DirectionalLight(color,.85);lamp.position.set(x,y,z);world.add(lamp)
 }
 const white=0xd5dce3,steel=0x687685,dark=0x202b39,orange=0xff6017
 function mesh(parent,g,c,x,y,z){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness:.23,roughness:.47}))
  parent.add(m);m.position.set(x,y,z);return m
 }
 function plate(parent,w,h,d,r,c,x,y,z){
  const s=new T.Shape(),a=w/2,b=h/2
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
  s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b)
  s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
  return mesh(parent,new T.ExtrudeGeometry(s,{depth:d,bevelThickness:.6,bevelSize:.65,bevelSegments:3}),c,x,y,z-d/2)
 }
 function shaft(p,r,len,c,x,y,z){
  return mesh(p,new T.CylinderGeometry(r,r,len,32),c,x,y,z)
 }
 plate(root,76,73,12,13,dark,0,-33,0)
 plate(root,72,65,4,11,white,0,-32,-8)
 plate(root,55,24,14,5,steel,0,-77,0)
 plate(root,59,7,18,3,dark,0,-88,0)
 for(const x of [-24,24])shaft(root,2.5,3,white,x,-77,7).rotation.x=Math.PI/2
 const chains=[]
 function digit(x,y,lengths,width,spread,thumb=false){
  const base=new T.Group();root.add(base);base.position.set(x,y,thumb?7:0)
  base.rotation.z=spread
  if(thumb)base.rotation.y=1
  let parent=base
  const joints=[],guides=[]
  function guide(p,y,z){
   const g=new T.Object3D();p.add(g);g.position.set(0,y,z);guides.push(g)
  }
  const anchor=new T.Group();root.add(anchor);anchor.position.set(thumb?-18:x*.65,-82,10)
  guide(anchor,0,1.5);guide(anchor,22,2);guide(anchor,thumb?38:71,2)
  const rail=plate(root,thumb?8:12,thumb?34:57,4,3,steel,thumb?-26:x*.82,thumb?-49:-31,8)
  rail.rotation.z=thumb?.38:-x/180
  lengths.forEach((L,i)=>{
   const joint=new T.Group();parent.add(joint);joint.position.y=i?lengths[i-1]:0
   joints.push(joint)
   const w=width-i*.9
   shaft(joint,5.8,w+1,dark,0,0,0).rotation.z=Math.PI/2
   for(const sign of [-1,1]){
    shaft(joint,3.9,1.6,steel,sign*(w/2+1),0,0).rotation.z=Math.PI/2
    shaft(joint,2,1.8,white,sign*(w/2+1.4),0,0).rotation.z=Math.PI/2
   }
   plate(joint,w-2,L-5,9,4,white,0,L/2,0)
   plate(joint,w-5,L-9,2,3,dark,0,L/2,5.5)
   guide(joint,1,8);guide(joint,L-3,8)
   if(i===lengths.length-1)shaft(joint,2.1,3,steel,0,L-4,7).rotation.x=Math.PI/2
   parent=joint
  })
  const cable=mesh(root,new T.BufferGeometry(),orange,0,0,0)
  chains.push({joints,guides,cable,thumb})
 }
 digit(-29,1,[36,24,19],16,.085)
 digit(-9,5,[39,27,20],17,.028)
 digit(11,2,[37,25,19],16,-.035)
 digit(30,-4,[30,20,16],14,-.14)
 digit(-35,-36,[31,25],18,.95,true)
 let all=false
 function draw(){renderer.render(world,camera)}
 function update(){
  const f=Number($('pull').value)/100
  $('pct').value=$('pull').value+'%'
  $('single').setAttribute('aria-pressed',!all);$('grasp').setAttribute('aria-pressed',all)
  chains.forEach(({joints,guides,cable,thumb},i)=>{
   const active=all||i===0
   joints.forEach((part,k)=>part.rotation.x=.04+(active?f:0)*(thumb?[.83,.95]:[1.12,1.42,.98])[k])
   const path=guides.map(point=>root.worldToLocal(point.getWorldPosition(new T.Vector3())))
   cable.geometry.dispose()
   cable.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(path),72,active?1.15:.65,8,false)
   cable.material.color.set(active?orange:0x9fb4c6)
  })
  draw()
 }
 function reset(){root.rotation.set(-.12,-.48,-.14,'YXZ');all=false;$('pull').value=25;update()}
 $('side').onclick=()=>{root.rotation.set(0,1.36,0,'YXZ');draw()}
 $('rest').onclick=reset
 $('pull').oninput=update
 $('single').onclick=()=>{all=false;update()}
 $('grasp').onclick=()=>{all=true;update()}
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){root.rotation.y+=e.movementX*.014;root.rotation.x+=e.movementY*.014;draw()}}
 new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight,k=Math.max(237/h,197/w)
  Object.assign(camera,{left:-w*k/2,right:w*k/2,top:h*k*.46,bottom:-h*k*.54})
  camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw()
 }).observe(canvas)
 reset()
}
nearModel('fingers','',()=>buildHand(THREE),()=>{
 $('drive').hidden=true
 $('rig').innerHTML='<img style="width:100%;height:100%;object-fit:contain" src="assets/hand.jpg" alt="Illustrative cable-driven hand">'
})
