import {build} from './model.js?v=2'
import {section} from './cutaway.js?v=2'
import {icons} from './icons.js'
const $=s=>document.querySelector(s),content=$('#content'),bottom=$('#bottom'),dlg=$('dialog')
const icon=(id,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>'
const btn=(doit,label,ic,cls='',title='')=>`<button class="${cls}" data-go="${doit}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${ic?icon(ic):''}${label}</button>`
const tile=(ic,c='',sz=22)=>`<span class="tile" ${c?'style="--c:'+c+'"':''}>${icon(ic,sz)}</span>`
const toggle=(act,label,on)=>`<button class="control ${on?'on':''}" data-go="${act}" role="switch" aria-checked="${on}">${label}<i class="switch"></i></button>`
const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:2}),amps=n=>fmt(n)+' A',watts=n=>fmt(n)+' W'
let page='home',view='Cutaway',selected='',branch=null,labels=true,wiring=true,play=!matchMedia('(prefers-reduced-motion: reduce)').matches,lesson=0,menu=false
const circuits=[['Outlets','plug','#ee8417',20,120,'L1'],['Lighting','lightbulb','#108de9',15,120,'L2'],['Electric range','cooking-pot','#9056ed',30,240,'L1 + L2']]
const loads=[['Space heater','heater',1500],['Vacuum cleaner','fan',1200],['Desk lamp','lamp',60],['Kitchen pendant','lightbulb',60],['Living pendant','lightbulb',60],['Wall light','lamp',40],['Range element','cooking-pot',3600]]
const initial=[false,true,true,true,true,true,false]
let on=[...initial],trips=[0,0,0],draw,asked,totals,total
function compute(){
 asked=loads.map((a,i)=>!on[i]?0:a[2]/circuits[Math.floor(i/3)][4])
 draw=asked.map((a,i)=>dark(Math.floor(i/3))?0:a)
 totals=circuits.map((_,i)=>sum(draw,i))
 total=loads.reduce((n,a,i)=>n+(draw[i]?a[2]:0),0)
}
const sum=(arr,i)=>arr.slice(3*i,3*i+3).reduce((a,b)=>a+b,0)
const cut=section($('#photo'),inspect,icon)
let spatial, state, in3d=false
const model={
 update(data){state=data;cut.update(data);spatial?.update(data)},
 action(name){if(['left','right','up','down'].includes(name)&&!in3d){switchView(1);head()}
 ;(in3d?spatial:cut).action(name)}
}
function switchView(i){
 in3d=i!==0;view=['Cutaway','Orbit','Top view','Front view'][i]
 document.body.classList.toggle('orbit',in3d)
 if(in3d){
 if(!spatial){spatial=build($('#model'),inspect,icon);spatial.update(state)}
 spatial.action(['center','center','top','front'][i])
 }else{cut.action('center');cut.update(state)}
}
function head(){
 $('nav').innerHTML=[['home','Explore','compass'],['learn','Lessons','book-open'],['lab','Circuit lab','sliders-horizontal']].map(([id,n,ic])=>btn(id,n,ic,(page==='detail'?'home':page==='lesson'?'learn':page)===id?'active':'')).join('')
 $('#extras').innerHTML=btn('reset','<span>Reset</span>','rotate-ccw','','Reset simulation')+btn('help','','circle-question-mark','','Help, safety and sources')
 $('#tools').innerHTML=`<div class="row"><button class="control" data-go="views" aria-label="View options">${icon('layers')}${view}${icon('chevron-down',15)}</button><button id="orbitToggle" data-go="${in3d?'view0':'view1'}">${icon(in3d?'house':'rotate-3d',18)}${in3d?'Cutaway':'Orbit 3D'}</button>${toggle('wiring','Wiring',wiring)}</div>`+btn('expand','',document.body.classList.contains('expanded')?'minimize':'maximize','iconbtn','Toggle full view')
 $('#foot').innerHTML=`<div class="tools">${btn('out','','minus','','Zoom out')}${btn('in','','plus','','Zoom in')}<i class="divider"></i>${btn('center','','scan','','Recenter house')}</div><div class="row hint">${icon('mouse',16)}${in3d?'Drag to rotate':'Zoom to pan'} &nbsp; · &nbsp; Scroll to zoom</div><button class="control ac" data-go="play" aria-label="${play&&wiring?'Pause AC flow':'Show AC flow'}">${icon('activity',18)} AC flow <span>· ${wiring?play?'Slow motion':'Paused':'Hidden'}</span>${icon(play&&wiring?'pause':'play',15)}</button>`
}
const status=()=>circuits.some((_,i)=>warning(i))?'<span class="pill red">Overload detected</span>':trips.some(Boolean)?'<span class="pill red">Branch tripped</span>':off.some(Boolean)?'<span class="pill">Branch switched off</span>':'<span class="pill"><i class="dot"></i>System online</span>'
const bar=(pct,c)=>`<div class="bar" style="--c:${c}"><i style="width:${Math.min(100,pct)}%"></i></div>`
function circuitList(){
 return '<div>'+circuits.map(([name,ic,c,max],i)=>`<button class="circuit" data-go="c${i}">${tile(ic,c)}<div class="grow"><div class="between">${name}<small class="${trips[i]?'red':''}">${trips[i]?'Tripped · 0 A':off[i]?'Off · 0 A':fmt(totals[i])+' / '+max+' A'}</small></div>${bar(totals[i]*100/max,c)}</div>${icon('chevron-right',16)}</button>`).join('')+'</div>'
}
function overview(){
 content.innerHTML=`<div class="row hero">${tile('house','',27)}<div><h1>House overview</h1>${status()}</div></div>
 <p>Trace electricity from the utility pole to a typical U.S. home. Select a component or test a branch circuit.</p>
 <div class="stats"><div><div class="row">${icon('zap',16)}Power in use</div><div class="num">${fmt(total)} <span>W</span></div></div><div><div class="row">${icon('activity',16)}Service</div><div class="num">120/240 <span>V</span></div></div></div>
 <div class="between"><h2>Branch circuits</h2>${btn('lab','Open lab','','link')}</div>${circuitList()}
 <div class="note mt">${icon('activity',21)}<div><b>Alternating current</b><p class="small">The dots reverse direction. Each slow cycle represents 1/60 of a second.</p></div></div>`
 bottom.innerHTML=btn('learn','Start guided lessons','book-open','primary')
}
function render(reset=true){
 compute();head();bottom.innerHTML=''
 if(page==='home')overview()
 if(page==='lab')lab()
 if(page==='learn')learn()
 if(page==='lesson')lessonPage()
 if(page==='detail')detail()
 model.update({amps:draw,total,branch,selected,labels,wiring,play,trips:circuits.map((_,i)=>dark(i))})
 if(reset)content.scrollTop=0
}
function inspect(id){goDetail(id)}

let off=[false,false,false], countdown=[null,null,null],toastTimer,returnLesson=false
const dark=i=>off[i]||trips[i],warning=i=>!dark(i)&&totals[i]>circuits[i][3]
function notify(t){clearTimeout(toastTimer);$('#toast').textContent=t;toastTimer=setTimeout(()=>$('#toast').textContent='',3200)}
function change(i){
 compute()
 if(countdown[i]&&!warning(i)){clearTimeout(countdown[i]);countdown[i]=null}
 if(!countdown[i]&&warning(i))countdown[i]=setTimeout(()=>{
 compute();countdown[i]=null;if(!warning(i))return
 trips[i]=totals[i];render(false);notify(circuits[i][0]+' tripped at '+amps(trips[i])+' · Other branches unchanged')
 },3200)
 render(false)
}
function breaker(i){
 if(trips[i]===-1)return notify('Clear the simulated fault before resetting.')
 if(trips[i]&&sum(asked,i)>circuits[i][3])return notify('Switch off a load before resetting this breaker.')
 if(trips[i])trips[i]=0
 else off[i]=!off[i]
 change(i)
}
function switchLoad(i){
 on[i]=!on[i];change(Math.floor(i/3))
}
const back=(action,label)=>btn(action,label,'chevron-left','back')
function branchRows(i){
 let [name,ic,c,r,v,leg]=circuits[i],start=i*3,req=sum(asked,i),pct=100*totals[i]/r,tripped=trips[i],isOff=dark(i)
 return `<div class="between labtitle"><div class="row">${tile(ic,c)}<div><h2>${name}</h2><small>${v} V · ${leg} · ${r} A breaker</small></div></div>${btn('br'+i,tripped?'Reset':off[i]?'Off':'On','power','breaker '+(isOff?'red':''))}</div>
 <div class="meter ${warning(i)||tripped?'danger':''}"><div class="between"><div class="num">${fmt(totals[i])} <span>/ ${r} A</span></div><b>${watts(totals[i]*v)} · ${fmt(Math.round(pct*10)/10)}%</b></div>${bar(pct,warning(i)?'#d3323c':c)}
 ${tripped<0?`<p class="small red"><b>Branch disconnected.</b> A simulated short opened this breaker. ${i===1?'All three blue fixtures are dark.':'The range has lost both hot legs.'} Other branches keep their previous settings. ${tripped===-1?'Clear the simulated fault before resetting.':'Fault cleared. Press Reset to reconnect.'}</p>`:tripped?`<p class="small red"><b>Tripped at ${amps(tripped)}.</b> All three outlets and the desk lamp lost power. Lighting and range breakers are unchanged. Selected loads would draw ${amps(req)}. ${req>r?'Turn one off, then press Reset.':'Press Reset to restore power.'}</p>`:warning(i)?'<p class="small red"><b>Overload!</b> This demo opens the breaker after 3.2 seconds above its rating. Switch off a load to prevent it.</p>':off[i]?'<p class="small">Open breaker · All loads here are disconnected.</p>':''}</div>
 ${loads.slice(start,start+3).map(([n,k,w],j)=>{let t=start+j;return `<button class="load ${on[t]?'on':''}" data-go="load${t}" role="switch" aria-checked="${on[t]}">${icon(k,21)}<span class="grow">${i===2?'':(i?'F':'O')+(j+1)+' · '}${n}<small>${watts(w)} rated · ${amps(w/v)} at ${v} V</small></span><span class="readingA">${amps(draw[t])}<small>${watts(draw[t]*v)}</small></span><i class="switch"></i></button>`}).join('')}
 ${i===0?`<div class="between setting"><small>Heater setting</small><div class="row">${[750,1500].map(n=>btn('w'+n,watts(n),'','option '+(loads[0][2]===n?'active':''))).join('')}</div></div>`:''}
 ${i!==0&&!off[i]&&tripped!==-2?btn('short'+i,tripped===-1?'Clear simulated fault':'Simulate short circuit','zap','outline mt')+'<p class="small mt">This simulated fault opens the breaker immediately. Actual fault current and trip time depend on the circuit and protective device. Never try this on real equipment.</p>':''}
 ${segments(i)}
 <p class="small mt">${i===0?'Try high heat with the vacuum on. One 20 A breaker serves all three outlets. At 120 V, 2,400 W is the rating equivalent for these loads.':i===1?'Switch off F2, the middle fixture. Its neighbors still have the full 120 V because each connects across the same two conductors.':'The element draws 3,600 W ÷ 240 V = 15 A on each hot. A linked two-pole breaker opens both. No neutral current is needed for this pure 240 V load.'}</p>
 <details><summary>How the simulation works</summary>${limits}</details>`
}
function segments(i){
 let t=draw.slice(3*i,3*i+3), names=i===0?['O1','O2','O3']:i===1?['F1','F2','F3']:['Range'],color=dark(i)?'#8894a6':circuits[i][2]
 return `<div class="segment"><div class="between"><b>Wire current</b><small>RMS amperes</small></div>
 <svg viewBox="0 0 320 91" class="diagram" aria-label="Branch current after each tap"><rect x="1" y="30" width="50" height="50" rx="7" fill="#e0e8f4"/><text x="26" y="56">Panel</text>
 ${t.map((a,k)=>{let x=50+k*84,rms=t.slice(k).reduce((a,b)=>a+b,0);return `<path d="M${x} 40h84M${x+76} 40V56" stroke="${color}" stroke-width="${rms?3:1.8}" fill="none"/><path d="M${x} 74h84M${x+76} 74V56" stroke="#62728b" stroke-width="2" fill="none"/><circle cx="${x+76}" cy="56" r="13" fill="${a?color:'#c5cedc'}"/><text x="${x+76}" y="60" style="fill:#fff;font-size:11px">${names[k]}</text><text x="${x+40}" y="26">${amps(rms)}</text>`}).join('')}</svg>
 <p class="small">${i===2?'Both hots carry equal RMS current.':i===0?'Each section carries the sum of loads beyond it. The neutral carries equal current back.':'Cable visits each box in order. The lamps bridge hot and neutral in parallel.'}</p></div>`
}
function lab(){
 content.innerHTML=`<div class="between mb"><h1>Circuit lab</h1>${btn('help','Safety','shield-check','link')}</div>
 <div class="tabs">${['Outlets','Lights','Range'].map((n,i)=>btn('c'+i,n,'',i===branch?'active':'')).join('')}</div>
 ${branchRows(branch)}
 <h2 class="mt">Whole house · ${watts(total)}</h2>${circuitList()}`
 bottom.innerHTML=returnLesson?btn('resume','Back to lesson','book-open','primary'):btn('goto'+[8,7,10][branch],['Why breakers trip','Series vs. parallel','Understand split phase'][branch],'book-open','outline')
}
const limits=`<p>We model a typical U.S. single-family supply at nominal 120/240 V, 60 Hz. Other regions and buildings differ. Values are RMS with ideal conductors and steady loads at power factor 1. Real appliances cycle, draw startup current and may have lower power factor.</p><p>Colored paths represent cable routes, not wire insulation or an installation plan. Moving dots reverse together to symbolize AC. Their speed, spacing and travel are illustrative. Read the numbers for modeled current. The gold service trace shows overall activity, not each individual conductor. The desk lamp belongs to outlet O3. A stationary wire may still have voltage.</p><p>For overloads, the simulated breaker opens after 3.2 seconds continuously above its rating and requires load reduction before reset. Real trip times vary with current, temperature, prior heating and device design. No fault currents, conductor sizing or code compliance are simulated. The rating is not a recommended continuous load.</p>`
const parts={
 utility:['Utility pole','utility-pole','The last stretch of the grid','Power plants feed a network of high-voltage transmission lines. Substations reduce voltage for local distribution. The pole carries a neighborhood feeder to the transformer.','Higher voltage lets utilities deliver the same power with less current. If current falls to one tenth, resistive heating in the same line falls to one hundredth because loss is I²R.','transformer',0],
 transformer:['Transformer','zap','From distribution to service','An alternating magnetic field transfers energy between coils. A lower-turn secondary winding supplies the house at 240 V end to end. Its midpoint is the neutral.','Each end is 120 V from the midpoint. The voltages relative to neutral have opposite signs at each instant. This is one split phase, not two separate utility phases.','meter',10],
 meter:['Electric meter','gauge','Energy at the service entrance','The service drop carries two hots and a neutral from the transformer. The meter measures energy delivered to the home over time, normally in kilowatt-hours.','A constant 1,500 W heater uses 1.5 kWh in an hour. A meter tracks energy, while a breaker responds to current. Turning off a branch does not disconnect the service supply.','panel',3],
 panel:['Breaker panel','circuit-board','One service, several branches','The main disconnect feeds two hot bus bars. A single-pole breaker takes one leg for a 120 V circuit. A two-pole breaker spans both for 240 V. Each protects its own branch conductors from overcurrent.','The main rating limits the service as a whole. Adding the numbers on branch handles does not tell you the current demand. Switch one simulated breaker below to isolate its branch.','outlets',6],
 outlets:['Outlets','plug','Three taps on one circuit','These three receptacles share the orange 20 A circuit. Each has the full 120 V available when energized. Only plugged-in loads that are switched on draw current here.','The 20 A rating belongs to the shared circuit. A 1,500 W heater and 1,200 W vacuum together demand 22.5 A, even when they use different outlets.','lights',8,0],
 lights:['Lights','lightbulb','One cable, independent lights','The blue cable reaches the kitchen pendant, living room pendant and wall lamp in order. Each switched lamp has its own path across hot and neutral.','The fixtures are physically daisy-chained and electrically parallel. Turning off one lamp opens only its path. A break in the shared feed could disconnect several.','range',7,1],
 range:['240 V range','cooking-pot','Across both hot legs','This purple branch serves a simplified 3,600 W heating element. At 240 V it draws 15 A in each hot, with a common two-pole breaker.','The element forms a loop between the hots. A real range may also have 120 V controls that use neutral. The equipment ground is separate from the intended current path.','utility',10,2]
}
function goDetail(id){
 if(document.body.classList.contains('expanded'))document.body.classList.remove('expanded')
 if(/^[ol]\d$/.test(id)){openLab(id[0]==='o'?0:1);let q=$('[data-go=load'+(+id[1]+(id[0]==='o'?0:3))+']');q?.classList.add('highlight');if(q&&q.offsetTop+q.offsetHeight>content.clientHeight)content.scrollTop=Math.max(0,q.offsetTop-88);return}
 if(!parts[id])return
 selected=id;page='detail';branch=null;returnLesson=false;render()
}
function detail(){
 let [title,ic,tag,body,more,next,idx,br]=parts[selected]
 content.innerHTML=back('home','House overview')+`<div class="hero row">${tile(ic,'',26)}<h1>${title}</h1></div><h2 class="mb">${tag}</h2><p>${body}</p>
 <div class="path">${['utility','transformer','meter','panel',br==null?'outlets':selected].map(id=>btn('part-'+id,'',parts[id][1],selected===id?'here':'',parts[id][0])).join('')}</div>
 <p>${more}</p>${br!=null?segments(br)+btn('c'+br,'Try these loads','sliders-horizontal','primary mt'):selected==='panel'?panelButtons():selected==='meter'?energyMini():selected==='transformer'?splitDiagram():''}
 <div class="mt">${btn('goto'+idx,'Related lesson','book-open','link')}</div>`
 bottom.innerHTML=btn('part-'+next,'Explore '+parts[next][0].toLowerCase(),'route','outline')
}
function panelButtons(){
 return '<div class="mt">'+circuits.map(([n,ic,c,r],i)=>`<div class="between mini">${btn('c'+i,n+' · '+amps(totals[i]),ic)}${btn('br'+i,trips[i]?'Reset':off[i]?'Off':'On','power','breaker '+(dark(i)?'red':''))}</div>`).join('')+'</div>'
}
function energyMini(){return `<div class="segment"><h2>${watts(total)} right now</h2><p>At this steady rate for 2 hours, the meter adds <b>${fmt(total*2/1000)} kWh</b>.</p></div>`}
function openLab(i){
 document.body.classList.remove('expanded')
 returnLesson=page==='lesson'||page==='lab'&&returnLesson
 page='lab';selected='';branch=i;wiring=true;render()
}

import {lessons,stages} from './lessons.js'
let done=[],stage=0,choice=-1
try{done=JSON.parse(localStorage.getItem('ch-passed')||'[]')}catch{}
function learn(){
 let next=lessons.findIndex((_,i)=>!done.includes(i))
 content.innerHTML=`<div class="hero row">${tile('book-open')}<div><h1>Guided lessons</h1><small>${done.length} of 15 knowledge checks passed</small></div></div>${bar(done.length/15*100,'var(--blue)')}<p class="mt mb">Follow the path from the grid to a working house. Choose any stage to begin.</p>
 ${stages.map((n,j)=>`<button class="stageTitle between" data-go="stage${j}"><span class="row">${tile(['zap','circuit-board','chart-spline'][j],['#2858ec','#008570','#8756dd'][j],19)}${n}</span><span class="row small">${done.filter(i=>Math.floor(i/5)===j).length}/5 ${icon(stage===j?'chevron-up':'chevron-down',16)}</span></button>
 ${stage===j?lessons.map(([s,t],i)=>j!==s?'':`<button class="lessonRow" data-go="goto${i}">${done.includes(i)?icon('circle-check',17):icon('circle-dashed',17)}<span class="grow">${t}</span>${icon('chevron-right',15)}</button>`).join(''):''}`).join('')}
 <div class="mt">${btn('help','Model limits and safety','shield-check','link')}</div>`
 bottom.innerHTML=btn('goto'+(next<0?0:next),next<0?'Review lessons':next?'Continue learning':'Begin first lesson','book-open','primary')
}
function start(i){lesson=i;stage=lessons[i][0];selected=lessons[i][2];page='lesson';choice=-1;branch=null;returnLesson=false;render()}
function lessonPage(){
 let [s,title,id,type,intro,work,q,answers,why]=lessons[lesson]
 content.innerHTML=`<div class="between">${back('learn','All lessons')}<small class="back">${stages[s]} · ${lesson+1}/15</small></div><h1 class="mb">${title}</h1><p>${intro}</p>
 <div id="experiment">${experiment(type)}</div>
 <details class="worked" ${['challenge','outlet'].includes(type)?'':'open'}><summary>${type==='challenge'?'See one solution':'Worked example'}</summary><p>${work}</p></details>
 <div class="quiz"><div class="row small mb">${icon('graduation-cap')} Knowledge check</div><h3>${q}</h3>${[0,1,2].map(k=>{let a=(k+lesson+2)%3;return btn('answer'+a,answers[a],choice===a?(a?'x':'check'):'','answer '+(choice===a?(a?'wrong':'correct'):''))}).join('')}
 ${choice<0?'':`<p class="small mt" role="status"><b>${choice===0?'Correct.':'Try again.'}</b> ${why}</p>`}</div>`
 bottom.innerHTML=`<div class="row">${lesson>0?btn('goto'+(lesson-1),'Back','','outline'):''}${lesson<14?btn('goto'+(lesson+1),lessons[lesson+1][0]!==s?'Next stage':'Next lesson','','primary'):btn('learn','Review progress','book-open','primary')}</div>`
}
let labVars={volt:120,ohms:24,power:1500,mins:20,pf:80,real:960,loop:20,current:10,angle:45,closed:true,parallel:true,mid:true,fault:0}
function slider(id,name,unit,min,max,step=1){
 let n=labVars[id];return `<label class="slider"><span class="between">${name}<output id="v${id}">${n}${unit}</output></span><input type="range" data-var="${id}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${n}"></label>`
}
function splitDiagram(){return `<div class="segment"><svg class="diagram" viewBox="0 0 300 124"><path d="M41 12q-24 9 0 17q-24 9 0 17q-24 9 0 17q-24 9 0 17q-24 9 0 17q-24 9 0 17" fill="none" stroke="#557294" stroke-width="3"/>${['L1','N','L2'].map((n,i)=>`<path d="M41 ${12+i*51}H236" stroke="${['#ef8819','#658099','#3576ec'][i]}" stroke-width="3"/><text x="14" y="${16+i*51}">${n}</text>`).join('')}<text x="107" y="42">120 V</text><text x="107" y="93">120 V</text><path d="M245 12h8v102h-8" stroke="#914fea" stroke-width="2" fill="none"/><text x="276" y="66">240 V</text></svg><small>Center-tapped secondary · RMS voltage</small></div>`}
function schematic(par,mid,count=3){
 let path=par?'M15 43V15H289 M15 65V98H289':'M15 43V40H52 M82 40H137 M167 40H222 M252 40H286V98H15V65'
 let lit=par||mid
 return `<svg viewBox="0 0 302 115" class="diagram"><path d="${path}" stroke="#64789b" stroke-width="2.5" fill="none"/><circle cx="15" cy="54" r="13" stroke="#33496e" stroke-width="2" fill="white"/><text x="15" y="59" style="font-size:20px">∿</text><text x="39" y="111">120 V</text>
 ${[0,1,2].map(i=>{let x=67+i*85,y=par?55:40,open=i===1&&!mid,gl=lit&&!open;return `<g transform="translate(${x} ${y})">${par?'<path d="M0 -40V-15M0 15V43" stroke="#64789b" stroke-width="2.5"/><circle cy="-40" r="3.5" fill="#64789b"/><circle cy="43" r="3.5" fill="#64789b"/>':''}${open?'<path d="'+(par?'M0 -15L-11 7M0 15V9':'M-15 0L7 -11M15 0H9')+'" stroke="#b13f52" stroke-width="3"/>':'<circle r="15" fill="'+(gl?par?'#ffcb43':'#f6deaa':'#dae1ed')+'" stroke="#64789b" stroke-width="2"/><path d="M-9 -9L9 9M9 -9L-9 9" stroke="#64789b" stroke-width="2"/>'}<text y="${par?29:38}" x="${par?22:0}">${open?'Open':gl?par?'60 W':'6.67 W':'0 W'}</text></g>`}).join('')}</svg>`
}
function serviceRead(){
 let [a,b,c]=totals
 return `<div class="segment"><div class="between"><b>Service currents</b><small>${watts(total)}</small></div>${[['Leg 1',a+c,'#ed851e'],['Leg 2',b+c,'#3576ec'],['Neutral',Math.abs(a-b),'#65758e']].map(([n,v,c])=>`<div class="mt"><div class="between small">${n}<b>${amps(v)}</b></div>${bar(v/40*100,c)}</div>`).join('')}<p class="small mt">Neutral = |${fmt(a)} − ${fmt(b)}| A. The range adds ${amps(c)} per leg. Bars use a 40 A scale, not a service rating.</p></div>`
}
function result(type){
 let {volt,ohms,power,mins,real,pf,current,loop,angle}=labVars
 if(type==='ohm')return `I = ${volt} ÷ ${ohms} = <b>${amps(volt/ohms)}</b><br>P = V × I = ${watts(volt**2/ohms)}`
 if(type==='energy')return `${amps(power/120)} at 120 V · <b>${fmt(power*mins/60000)} kWh</b><br>$${(power*mins/60000*.18).toFixed(2)} at $0.18/kWh`
 if(type==='pf')return `Apparent power = ${fmt(real*100/pf)} VA<br>Current at 120 V = <b>${amps(real*100/pf/120)}</b>`
 if(type==='drop')return `${fmt(loop/100)} Ω × ${current} A = ${fmt(loop*current/100)} V drop<br><b>${fmt(120-loop*current/100)} V at load</b> · ${watts(current**2*loop/100)} lost`
 if(type==='wave'||type==='split'){
 let f=a=>Math.sin(a*Math.PI/180),x=12+angle/360*276,a=120*Math.SQRT2*f(angle)
 return `<svg viewBox="0 0 300 135" class="diagram"><path d="M12 66H288M12 8V124" stroke="#9aaaaf"/>${(type==='wave'?[1]:[1,-1]).map(s=>`<polyline points="${Array.from({length:91},(_,k)=>(12+k/90*276)+','+(66-s*f(k*4)*51)).join(' ')}" fill="none" stroke="${s===1?'#345eef':'#e68317'}" stroke-width="2.6"/><circle cx="${x}" cy="${66-s*f(angle)*51}" r="5" fill="${s===1?'#345eef':'#e68317'}"/>`).join('')}<path d="M${x} 8V124" stroke="#738298" stroke-dasharray="3 3"/><text x="150" y="132">One cycle · 16.67 ms</text></svg>${type==='wave'?fmt(angle/360*1000/60)+' ms · '+fmt(a)+' V · '+amps(a/240)+' (240 Ω)': 'L1 '+fmt(a)+' V · L2 '+fmt(-a)+' V<br>Across both legs <b>'+fmt(2*a)+' V</b>'}<p class="small">Instantaneous values · 120 V RMS per leg</p>`
 }
}
function experiment(type){
 let wrap=s=>'<div class="segment">'+s+'</div>',fields={
 ohm:slider('volt','Supply',' V',12,240,12)+slider('ohms','Resistance',' Ω',6,240,6),
 energy:slider('power','Appliance',' W',60,2400,60)+slider('mins','Run time',' min',5,180,5),
 pf:slider('real','Real power',' W',120,1800,60)+slider('pf','Power factor','%',50,100),
 drop:slider('loop','Loop resistance',' mΩ',10,500,10)+slider('current','Current',' A',1,20),
 wave:slider('angle','Cycle position','°',0,360),split:slider('angle','Cycle position','°',0,360)}
 if(fields[type])return (type==='split'?splitDiagram():'')+wrap(fields[type]+'<div id="result">'+result(type)+'</div>')+(type==='split'?btn('c2','Try the 240 V range','sliders-horizontal','outline mt'):'')
 let {closed,parallel,mid,fault}=labVars
 if(type==='path')return wrap(['utility','transformer','meter','panel','outlets'].map((id,i)=>`<button class="lessonRow" data-go="focus-${id}">${icon(parts[id][1])}${parts[id][0]}${selected===id?icon('circle-dot',16):''}</button>`).join('')+'<p class="small mt">'+parts[selected][3]+'</p>')
 if(type==='loop')return wrap(`<svg viewBox="0 0 300 132" class="diagram"><path d="M42 44V20H119M174 20H243V43M243 85V110H42V86" fill="none" stroke="#4f6588" stroke-width="3"/><circle cx="42" cy="65" r="21" fill="white" stroke="#526994" stroke-width="2"/><text x="42" y="69">120 V</text><path d="M119 20L174 ${closed?20:2}" stroke="#2762e9" stroke-width="4"/><circle cx="243" cy="64" r="21" stroke="#596e8d" stroke-width="2" fill="${closed?'#ffcd43':'#d2d9e4'}"/><path d="M228 49L258 79M258 49L228 79" stroke="#596e8d" stroke-width="2"/><text x="144" y="70">${closed?'0.5 A · 60 W':'0 A · 0 W'}</text></svg>`+btn('closed',closed?'Open switch':'Close switch','power','outline'))
 if(type==='parallel')return wrap('<div class="tabs">'+btn('par','Parallel','',parallel?'active':'')+btn('series','Series','',parallel?'':'active')+'</div>'+schematic(parallel,mid)+'<p class="small mb">Total current · '+(parallel?mid?'1.5 A':'1 A':mid?'0.167 A':'0 A')+' · Three 240 Ω lamps</p>'+btn('mid',mid?'Open middle lamp':'Reconnect lamp','lightbulb','outline'))+btn('c1','Compare with house lights','sliders-horizontal','primary mt')
 if(type==='panel')return panelButtons()
 if(type==='ground')return wrap(`<svg class="diagram" viewBox="0 0 305 148"><rect x="3" y="20" width="62" height="114" rx="7" fill="#e3eaf5"/><rect x="219" y="20" width="83" height="114" rx="7" fill="#e3eaf5"/><text x="34" y="80">Service</text><text x="260" y="52">Load</text><text x="260" y="116">Case</text><path d="M40 37H245M40 71H245M40 124H245" stroke="white" stroke-width="6"/>${['Hot','Neutral','Equipment ground'].map((n,i)=>`<path d="M40 ${[37,71,124][i]}H245" stroke="${['#e18920','#657791','#179359'][i]}" stroke-width="3"/><text x="142" y="${[30,64,117][i]}">${n}</text>`).join('')}<path d="M48 71V124" stroke="#179359" stroke-width="3"/></svg><p class="small">Conceptual paths only. The bond is at this service disconnect. Diagram colors identify functions.</p>`)
 if(type==='fault')return wrap(['Overload','Leakage','Arcing'].map((n,i)=>btn('fault'+i,n,'','option '+(i===fault?'active':''))).join('')+'<p class="mt">'+['A breaker protects wiring from excessive current. Modest overloads can take time to trip. Never fit a larger breaker to stop tripping.','A GFCI compares outgoing and returning current. A small difference, typically around 5 mA for U.S. personnel protection, can cause rapid interruption. It cannot protect against every shock.','An AFCI detects characteristic patterns from dangerous arcs, which can ignite nearby materials without a large sustained overload.'][fault]+'</p>')+btn('help','Safety and references','shield-check','outline mt')
 if(type==='outlet')return segments(0)+btn('c0','Test a 20 A overload','sliders-horizontal','primary mt')
 if(type==='balance'||type==='challenge')return serviceRead()+(type==='challenge'?'<p class="mt"><b>'+(total>5000&&totals[0]<18&&draw.slice(3).every(Boolean)?'Goal reached!':'Adjust the loads in the lab.')+'</b></p>':'')+circuitList()
 return ''
}

function help(){
 dlg.innerHTML=`<div class="between mb"><h1>Using Circuit House</h1>${btn('close','','x','iconbtn','Close')}</div>
 <p>The architectural cutaway is a fixed rendered view with interactive wiring. Scroll or pinch to zoom and drag to pan. Choose Orbit 3D to rotate the live model. Both views share the same breakers and loads. Only the labeled circuits are simulated. Recessed and outdoor lighting are part of the background. In 3D, drag to rotate. Shift-drag, right-drag or use two fingers to pan. With the model focused, use arrow keys to rotate, + and − to zoom, and Home to reset the view.</p>
 <p>Select a label to inspect a part. Choose a branch to test its loads. Gold traces show service, orange shows outlets, blue shows lights and purple shows the range. Gray branches are open. Pausing AC flow only freezes the motion.</p>
 <div class="note mt mb">${icon('shield-check')}<div><h2>Practice only in the simulation</h2><p>Do not reproduce overloads or faults at home. Never open service equipment, bypass protection, replace a breaker with a higher rating or assume a wire is safe because a light is off. Keep clear of utility lines. Stop using hot, discolored, sparking or repeatedly tripping equipment. Have a licensed electrician investigate. If there is smoke or fire, get outside and call emergency services.</p></div></div>
 <h2 class="mb">Assumptions and limits</h2>${limits}
 <h2 class="mt mb">References and further reading</h2>
 ${[['U.S. EIA · Electricity delivery','https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php'],['University of Illinois · Split-phase service, p. 66','https://courses.grainger.illinois.edu/ece333/fa2017/handouts/Lecture2.pdf#page=65'],['OpenStax · AC and DC','https://openstax.org/books/college-physics/pages/20-5-alternating-current-versus-direct-current'],['OpenStax · Series and parallel circuits','https://openstax.org/books/college-physics/pages/21-1-resistors-in-series-and-parallel'],['Schneider Electric · Inverse-time tripping','https://www.se.com/us/en/faqs/FA115818/'],['OSHA · Grounding','https://www.osha.gov/etools/construction/electrical-incidents/grounding'],['OSHA · Ground-fault protection','https://www.osha.gov/etools/construction/electrical-incidents/ground-fault-circuit-interrupters'],['CPSC · Home wiring hazards','https://www.cpsc.gov/s3fs-public/518.pdf'],['ESFI · Electrical safety devices','https://www.esfi.org/wp-content/uploads/2021/08/Outdoor-Electrical-Safety-Check-Booklet-English-AA13.pdf#page=7']].map(([n,url])=>`<a href="${url}" target="_blank" rel="noopener">${n}</a>`).join('')}`
 dlg.showModal();dlg.scrollTop=0
}
function popup(){
 let old=$('.popup');if(old){old.remove();return}
 let el=document.createElement('div');el.className='popup'
 el.innerHTML=[['Cutaway','house'],['Orbit','rotate-3d'],['Top view','layers'],['Front view','house']].map(([name,id],i)=>btn('view'+i,name,id,'option '+(name===view?'active':''))).join('')+toggle('labels','Labels',labels)+btn('parts','All components','list','option')
 $('#tools').append(el)
}
function showParts(){
 dlg.innerHTML='<div class="between"><h1>All components</h1>'+btn('close','','x','iconbtn','Close')+'</div>'+Object.entries(parts).map(([k,a])=>btn('part-'+k,a[0],a[1],'lessonRow')).join('')
 dlg.showModal()
}
document.addEventListener('input',e=>{
 let id=e.target.dataset.var;if(!id)return
 labVars[id]=+e.target.value;$('#v'+id).textContent=labVars[id]+e.target.dataset.unit
 $('#result').innerHTML=result(lessons[lesson][3])
})
function reset(){
 countdown.forEach(clearTimeout);countdown=[null,null,null];on=[...initial];off=[false,false,false];trips=[0,0,0];loads[0][2]=1500;labels=wiring=true;play=!matchMedia('(prefers-reduced-motion: reduce)').matches;switchView(0);spatial?.action('center');labVars={...defaults};render();notify('Simulation reset · Lesson progress kept')
}
const defaults={...labVars}
function action(a){
 if(a==='views')return popup()
 $('.popup')?.remove()
 if(dlg.open)dlg.close()
 if(a==='close')return
 if(a==='reset')return reset()
 if(a==='help')return help()
 if(a==='parts')return showParts()
 if(a==='expand'){document.body.classList.toggle('expanded');head();return}
 if(['home','learn','lab'].includes(a))document.body.classList.remove('expanded')
 if(a==='home'||a==='learn'){page=a;selected='';returnLesson=false;branch=null;render();return}
 if(a==='lab')return openLab(branch??0)
 if(/^c\d$/.test(a))return openLab(+a[1])
 if(/^load/.test(a))return switchLoad(+a.slice(4))
 if(a.startsWith('short')){let i=+a.slice(5);trips[i]=trips[i]===-1?-2:-1;render(false);return}
 if(/^br\d/.test(a))return breaker(+a[2])
 if(/^w\d/.test(a)){loads[0][2]=+a.slice(1);return change(0)}
 if(a.startsWith('part-'))return inspect(a.slice(5))
 if(a.startsWith('focus-')){selected=a.slice(6);labels=true;render(false);return}
 if(a==='resume')return start(lesson)
 if(a.startsWith('goto'))return start(+a.slice(4))
 if(a.startsWith('stage')){let i=+a.slice(5);stage=stage===i?-1:i;render(false);return}
 if(a.startsWith('answer')){
 choice=+a.slice(6)
 if(!choice&&!done.includes(lesson)){done.push(lesson);try{localStorage.setItem('ch-passed',JSON.stringify(done))}catch{}}
 render(false);content.scrollTop=content.scrollHeight;return}
 if(a==='closed'||a==='mid')labVars[a]=!labVars[a]
 if(a==='series'||a==='par')labVars.parallel=a==='par'
 if(a.startsWith('fault'))labVars.fault=+a.slice(5)
 if(a==='labels'){labels=!labels;if(!labels)notify('Labels hidden · Use the view menu to restore them')}
 if(a==='wiring')wiring=!wiring
 if(a==='play'){if(!wiring){wiring=true;play=true}else play=!play}
 if(a==='in'||a==='out'||a==='center'){model.action(a);if(a==='center'){view=in3d?'Orbit':'Cutaway';head()}return}
 if(a.startsWith('view')){let i=+a.slice(4);switchView(i)}
 render(false)
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-go]')
 if(b){let a=b.dataset.go,focus=e.detail===0;action(a);if(focus&&!b.isConnected)$('[data-go="'+a+'"]')?.focus({preventScroll:true})}
 else if(!e.target.closest('.popup'))$('.popup')?.remove()
 if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left||e.target===dlg&&e.clientX>dlg.getBoundingClientRect().right)dlg.close()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dlg.open){$('.popup')?.remove();if(document.body.classList.contains('expanded'))action('expand')}
 if(e.target!==$('#stage'))return
 let a={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Home:'center','+':'in','=':'in','-':'out'}[e.key];if(a){e.preventDefault();model.action(a)}
})
render()

