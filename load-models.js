// The landing scene is immediate. Fetch the other meshes once they approach the viewport.
function nearModel(id,source,start,fallback){
 const canvas=document.getElementById(id)
 const view=canvas.parentElement
 view.setAttribute('aria-busy','true')
 function finish(){
  view.removeAttribute('aria-busy')
  window.dispatchEvent(new Event('scroll'))
 }
 function still(){
  fallback()
  finish()
 }
 function init(){
  try{start();finish()}catch(error){console.warn('Showing still view for '+id,error);still()}
 }
 function load(){
  if(!window.THREE || !window.WebGLRenderingContext){still();return}
  if(!source){init();return}
  const script=document.createElement('script')
  script.onload=init
  script.onerror=still
  script.src=source
  document.head.appendChild(script)
 }
 if(!window.IntersectionObserver){load();return}
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
   observer.disconnect()
   load()
  }
 },{rootMargin:'650px 0px'})
 observer.observe(view)
}
