// Keep the native scroll position and ease only the artwork.
function wrap(el,name){
 const outer=document.createElement('div');outer.className=name
 el.before(outer);outer.append(el);return outer
}
const opening=wrap(document.querySelector('.hero'),'opening')
const stage=wrap($('robot').parentElement,'stage')
const clamp=x=>Math.max(0,Math.min(1,x))
const manual=new Set()
const controls=[['explode',stage],['pull',$('rig')],['turn',$('gearView')]]
for(const [id,section] of controls){
 const area=id==='explode'?section:section.parentElement
 for(const event of ['pointerdown','keydown'])area.addEventListener(event,()=>manual.add(id),true)
}
const titles=[...document.querySelectorAll('section h2,footer h2')]
const cards=[...document.querySelectorAll('.gallery article')]
const panels=[...document.querySelectorAll('.curo>.viewer')]
const intro=document.querySelector('.intro')
let current=scrollY,frame=0
function move(){
 frame=0
 if(Math.abs(scrollY-current)>innerHeight*1.3)current=scrollY
 const diff=scrollY-current
 current=Math.abs(diff)<.45?scrollY:current+diff*.105
 const h=innerHeight
 const top=el=>el.getBoundingClientRect().top+scrollY-current
 $('progress').style.transform='scaleX('+clamp(current/Math.max(1,document.documentElement.scrollHeight-h))+')'
 if(!reduced){
  const p=clamp(current/h)
  intro.style.transform='translateY('+(-110*p)+'px)'
  intro.style.opacity=1-clamp(p*1.9)
  const sky=opening.querySelector('.sky')
  sky.style.transform='translateX('+(-18*p)+'%) scale('+(1+p*.6)+')'
  titles.forEach((el,i)=>{
   const k=clamp((top(el)-h*.61)/(h*.45))
   el.style.transform='translateX('+((i%2?-1:1)*k*k*14)+'vw)'
  })
  cards.forEach((el,i)=>{
   const k=clamp((top(el.parentElement)-h*.36+i*45)/(h*.65))
   el.style.transform='translateY('+k*(42+i*40)+'px) rotateX('+k*12+'deg)'
  })
  panels.forEach(el=>{
   const k=clamp((top(el.parentElement)-h*.42)/(h*.6))
   el.style.transform='scale('+(1-k*.09)+') rotate('+(-3*k)+'deg)'
  })
  for(const [id,el] of controls){
   if(manual.has(id))continue
   const field=$(id),y=top(el)
   let v=id==='explode'?clamp((.1*h-y)/Math.max(1,el.offsetHeight-.82*h)):clamp((.82*h-y)/(el.offsetHeight+.5*h))
   if(id==='pull')v=.08+.84*Math.sin(v*Math.PI)
   const val=Math.round(v*field.max/(Number(field.step)||1))*(Number(field.step)||1)
   if(field.oninput&&Number(field.value)!==val){field.value=val;field.oninput()}
  }
 }
 if(current!==scrollY)queue()
}
function queue(){if(!frame)frame=requestAnimationFrame(move)}
function configure(){
 document.body.classList.toggle('flow',!reduced)
 $('motion').textContent=reduced?'Motion off':'Motion on'
 $('motion').setAttribute('aria-pressed',!reduced)
 if(reduced){
  for(const el of [...titles,...cards,...panels,intro,opening.querySelector('.sky')]){
   el.style.transform='';el.style.opacity=''
  }
 }
 current=scrollY;queue()
}
$('motion').onclick=()=>{
 const anchor=[...document.querySelectorAll('section,footer')].filter(el=>el.getBoundingClientRect().top<innerHeight*.45).pop()
 const before=anchor?.getBoundingClientRect().top
 reduced=!reduced;configure()
 if(anchor)scrollBy(0,anchor.getBoundingClientRect().top-before)
 dispatchEvent(new Event('scroll'))
}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue)
configure()
