let redrawGlove=()=>{}
function spacing(mm){
 document.querySelectorAll('[data-mm]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mm)===mm))
 const errors=mm===15?10:2
 $('errors').textContent=errors+' / 15'
 $('trials').innerHTML='<i class="bad"></i>'.repeat(errors)+'<i></i>'.repeat(15-errors)
 redrawGlove(mm)
}
document.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>spacing(Number(b.dataset.mm)))
spacing(30)
function initGlove(){
 const canvas=$('hand'),renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})
 const world=new THREE.Scene(),camera=new THREE.OrthographicCamera(),body=new THREE.Group()
 camera.position.z=500
 world.add(body,new THREE.HemisphereLight(0xffffff,0xb3c4df,.84))
 const sun=new THREE.DirectionalLight(0xfff8eb,.68)
 sun.position.set(-3,4,6);world.add(sun)
 for(const [group,color,raw] of gloveData){
 const coords=new Int16Array(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer)
 const geo=new THREE.BufferGeometry()
 geo.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(coords,v=>v/250),3))
 if(color==='398bce'||color==='20639f'){
    const ids=new Map(), positions=[], indices=[]
    for(let i=0;i<coords.length;i+=3){
      const key=coords[i]+','+coords[i+1]+','+coords[i+2]
      if(!ids.has(key)){
        ids.set(key,positions.length/3)
        positions.push(coords[i]/250,coords[i+1]/250,coords[i+2]/250)
      }
      indices.push(ids.get(key))
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
    geo.setIndex(indices)
 }
 geo.computeVertexNormals()
 const part=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#'+color,side:THREE.DoubleSide}))
 part.name=group;body.add(part)
 }
 const draw=()=>renderer.render(world,camera)
 function reset(){body.rotation.set(-.12,Math.PI-.23,-.09,'YXZ');draw()}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 new ResizeObserver(()=>{
 const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.max(260/h,205/w)
 Object.assign(camera,{left:-w*scale/2,right:w*scale/2,top:h*scale*.46,bottom:-h*scale*.54})
 camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw()
 }).observe(canvas)
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){body.rotation.y+=e.movementX*.014;body.rotation.x+=e.movementY*.014;draw()}}
 $('front').onclick=reset
 $('flip').onclick=()=>{body.rotation.y+=Math.PI;draw()}
 redrawGlove=mm=>{if(Math.cos(body.rotation.y)>0)reset();body.children.forEach(m=>m.visible=m.name==='fixed'||m.name===String(mm));draw()}
 reset();redrawGlove(Number(document.querySelector('[data-mm][aria-pressed="true"]').dataset.mm))
}
nearModel('hand','glove-data.js',()=>initGlove(),()=>{$('hand').style.background='url(assets/glove-small-67d8d6d3c4.webp) center/contain no-repeat';document.querySelector('.curo .controls').style.display='none'})
