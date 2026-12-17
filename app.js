const $=id=>document.getElementById(id)
$('motor').oninput=e=>{
 const speed=e.target.value
 $('rpm').value=speed+' rpm'
 $('wheel').textContent=speed/3.5+' rpm at the wheel'
}
const projects=[
 ['Robotic hand','Robotics · Research','Smart Manufacturing and Robotics Lab · Robotics Integration Researcher · Oct 2026 – Present','I modeled five fingers in SolidWorks and printed components for assembly. I’m exploring servo-driven cable actuation, with Unity-based VR control planned.'],
 ['Rover gearbox support','Mechanisms','NASA HERC · Drivetrain Engineer · Aug 2025 – May 2026','A drivetrain support failed at about 40% of predicted torque. I evaluated revised supports under shock loading in ANSYS Mechanical and calculated a safety factor of 2.3. I also produced drawings for six machined components.','rover-f0bfeeb30e'],
 ['Assistive navigation glove','Robotics · Research','CURO · Mechanical Design Lead · Feb – May 2026','Five users tried each motor layout three times. Moving the vibration motors from 15 to 30 mm apart reduced wrong or uncertain responses from 10/15 to 2/15. Soldered wires reinforced with heat shrink survived 15+ cycles without detachment.','glove-small-67d8d6d3c4'],
 ['Planetary gearbox','Mechanisms','Personal CAD study · Fusion 360','With the 80-tooth ring fixed, each six turns of the 16-tooth sun gear rotates the carrier once. The 32-tooth planets spin as their centers orbit the sun.'],
 ['Autonomous driving perception','Research','CAMI Lab · Perception Systems Researcher · Dec 2025 – May 2026','I reviewed over 1,200 driving scenarios for vision-language model errors and expanded Python and C++ diagnostics across 80+ scenarios to flag omitted object categories.','perception-d7c36642e8']
]
function show(filter){
 $('list').innerHTML=projects.filter(p=>filter==='All'||p[1].includes(filter)).map(([name,tags,role,body,image])=>name==='Planetary gearbox'?'<a class="more" href="#gearbox">Planetary gearbox ↗</a>':name==='Robotic hand'?'<a class="more" href="#bionic">Bionic hand ↗</a>':name==='Assistive navigation glove'?'<a class="more" href="#glove">Assistive navigation glove ↗</a>':
 `<details><summary>${name}</summary><small>${role}</small><p>${body}</p>${image?'<img loading="lazy" src="assets/'+image+'.webp" alt="'+name+'">':''}</details>`).join('')
}
show('All')
const filters=document.querySelectorAll('.filters button')
filters.forEach(b=>b.onclick=()=>{filters.forEach(x=>x.setAttribute('aria-pressed',x===b));show(b.textContent)})
