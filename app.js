import {showPhoto,warm,strip,order,names,ring,path} from './tour.js?v=4'
import {section} from './cutaway.js?v=3'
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
const model=cut
const gallery=$('#gallery')
gallery.innerHTML=strip()
warm()
function head(){
 $('nav').innerHTML=[['home','Explore','compass'],['learn','Lessons','book-open'],['lab','Circuit lab','sliders-horizontal']].map(([id,n,ic])=>btn(id,n,ic,(page==='detail'?'home':page==='lesson'?'learn':page)===id?'active':'')).join('')
 $('#extras').innerHTML=btn('reset','<span>Reset</span>','rotate-ccw','','Reset simulation')+btn('help','','circle-question-mark','','Help, safety and sources')
 const detailMode=closeup()
 $('#tools').innerHTML=detailMode?btn('home','House','house','control')+btn('parts','Explore','grid-2x2','control'):'<div class="row">'+btn('parts','Explore','grid-2x2','control')+toggle('wiring','Wiring',wiring)+'</div>'+btn('expand','',document.body.classList.contains('expanded')?'minimize':'maximize','iconbtn','Toggle full view')
 $('#foot').innerHTML=detailMode?'':'<div class="tools">'+btn('out','','minus','','Zoom out')+btn('in','','plus','','Zoom in')+'<i class="divider"></i>'+btn('center','','scan','','Recenter house')+'</div><div class="row hint">'+icon('mouse-pointer-click',16)+' Select a component to zoom in</div><button class="control ac" data-go="play">'+icon('activity',18)+' AC · 60 Hz <span>'+(wiring?play?'Slow motion':'Paused':'Hidden')+'</span>'+icon(play&&wiring?'pause':'play',15)+'</button>'
}
const status=()=>circuits.some((_,i)=>warning(i))?'<span class="pill red">Overload detected</span>':trips.some(Boolean)?'<span class="pill red">Branch tripped</span>':off.some(Boolean)?'<span class="pill">Branch switched off</span>':'<span class="pill"><i class="dot"></i>System online</span>'
const bar=(pct,c)=>`<div class="bar" style="--c:${c}"><i style="width:${Math.min(100,pct)}%"></i></div>`
function circuitList(){
 return '<div>'+circuits.map(([name,ic,c,max],i)=>`<button class="circuit" data-go="c${i}">${tile(ic,c)}<div class="grow"><div class="between">${name}<small class="${trips[i]?'red':''}">${!mainOn?'Main off':trips[i]?'Tripped · 0 A':off[i]?'Off · 0 A':fmt(totals[i])+' / '+max+' A'}</small></div>${bar(totals[i]*100/max,c)}</div>${icon('chevron-right',16)}</button>`).join('')+'</div>'
}
function overview(){
 content.innerHTML=''
 bottom.innerHTML=''
}
function render(reset=true){
 compute();document.body.dataset.screen=page;head();bottom.innerHTML=''
 if(page==='home')overview()
 if(page==='lab')lab()
 if(page==='learn')learn()
 if(page==='lesson')lessonPage()
 let shot=closeup()?detail():null
 model.update({amps:draw,total,branch,selected,labels,wiring,play,mainOn,globe,trips:circuits.map((_,i)=>dark(i))})
 showPhoto(shot,cut)
 $('#powerRead').innerHTML=btn('part-main',mainOn?(trips.some(Boolean)?'Breaker tripped':watts(total)):'Main off',mainOn?'zap':'power','control '+(!mainOn||trips.some(Boolean)?'warn':''))
 $('#powerRead').hidden=page!=='home'
 if(reset)content.scrollTop=0
}
function inspect(id){goDetail(id)}

let off=[false,false,false], countdown=[null,null,null],toastTimer,returnLesson=false
const dark=i=>!mainOn||off[i]||trips[i],warning=i=>!dark(i)&&totals[i]>circuits[i][3]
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
 if(!mainOn)return notify('The main is off. Restore it at Exterior main.')
 if(trips[i]===-1)return notify('Clear the simulated fault before resetting.')
 if(trips[i]&&sum(asked,i)>circuits[i][3])return notify('Switch off a load before resetting this breaker.')
 if(trips[i])trips[i]=0
 else off[i]=!off[i]
 change(i)
}
function switchLoad(i){
 if(i<3)chosen=i;else if(i<6&&selected==='lights')fixture=i-3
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
 ${serviceOpen()}${branchRows(branch)}
 <h2 class="mt">Whole house · ${watts(total)}</h2>${circuitList()}`
 bottom.innerHTML=branch===1&&!returnLesson?btn('practice','Change light fixture','lightbulb','primary'):returnLesson?btn('resume','Back to lesson','book-open','primary'):btn('goto'+[8,7,10][branch],['Why breakers trip','Series vs. parallel','Understand split phase'][branch],'book-open','outline')
}
const limits=`<p>We model a typical U.S. single-family supply at nominal 120/240 V, 60 Hz. Other regions and buildings differ. Values are RMS with ideal conductors and steady loads at power factor 1. Real appliances cycle, draw startup current and may have lower power factor.</p><p>Colored paths represent cable routes, not wire insulation or an installation plan. Moving dots reverse together to symbolize AC. Their speed, spacing and travel are illustrative. Read the numbers for modeled current. The gold service trace shows overall activity, not each individual conductor. The desk lamp belongs to outlet O3. A stationary wire may still have voltage.</p><p>For overloads, the simulated breaker opens after 3.2 seconds continuously above its rating and requires load reduction before reset. Real trip times vary with current, temperature, prior heating and device design. No fault currents, conductor sizing or code compliance are simulated. The rating is not a recommended continuous load.</p>`
const parts={
 utility:['Utility pole','utility-pole','The last stretch of the grid','Power plants feed a network of high-voltage transmission lines. Substations reduce voltage for local distribution. The pole carries a neighborhood feeder to the transformer.','Higher voltage lets utilities deliver the same power with less current. If current falls to one tenth, resistive heating in the same line falls to one hundredth because loss is I²R.','transformer',0],
 transformer:['Transformer','zap','From distribution to service','An alternating magnetic field transfers energy between coils. A lower-turn secondary winding supplies the house at 240 V end to end. Its midpoint is the neutral.','Each end is 120 V from the midpoint. The voltages relative to neutral have opposite signs at each instant. This is one split phase, not two separate utility phases.','meter',10],
 meter:['Electric meter','gauge','Energy at the service entrance','The service drop carries two hots and a neutral from the transformer. The meter measures energy delivered to the home over time, normally in kilowatt-hours.','A constant 1,500 W heater uses 1.5 kWh in an hour. A meter tracks energy, while a breaker responds to current. Turning off a branch does not disconnect the service supply.','main',3],
 main:['Exterior main','power','The service disconnect','A two-pole main breaker opens both hot legs between the meter and the indoor panel.','This example has one utility supply and no backup sources. A real home may also have a generator, solar or batteries. The utility side stays energized.','panel',6],
 panel:['Interior panel','circuit-board','One service, several branches','The main disconnect feeds two hot bus bars. A single-pole breaker takes one leg for a 120 V circuit. A two-pole breaker spans both for 240 V. Each protects its own branch conductors from overcurrent.','The main rating limits the service as a whole. Adding the numbers on branch handles does not tell you the current demand. Switch one simulated breaker below to isolate its branch.','outlets',6],
 outlets:['Outlets','plug','Three taps on one circuit','These three receptacles share the orange 20 A circuit. Each has the full 120 V available when energized. Only plugged-in loads that are switched on draw current here.','The 20 A rating belongs to the shared circuit. A 1,500 W heater and 1,200 W vacuum together demand 22.5 A, even when they use different outlets.','lights',8,0],
 lights:['Lights','lightbulb','One cable, independent lights','The blue cable reaches the kitchen pendant, living room pendant and wall lamp in order. Each switched lamp has its own path across hot and neutral.','The fixtures are physically daisy-chained and electrically parallel. Turning off one lamp opens only its path. A break in the shared feed could disconnect several.','range',7,1],
 range:['240 V range','cooking-pot','Across both hot legs','This purple branch serves a simplified 3,600 W heating element. At 240 V it draws 15 A in each hot, with a common two-pole breaker.','The element forms a loop between the hots. A real range may also have 120 V controls that use neutral. The equipment ground is separate from the intended current path.','utility',10,2]
}
let zoomStep=0,fixture=0,chosen=0,hours=1,mode='photo',globe=false,substep=0,feedback='',sample=0,mainOn=true
const closeup=()=>page==='detail'
const lightKeys=['lights','living','wall']
const lightNames=['Kitchen pendant','Living pendant','Wall sconce']
const tint=['#ffad57','#59d2ff','#bb99ff']
const serviceOpen=()=>!mainOn?'<div class="notice">Exterior main is off. '+btn('part-main','View main','power','link')+'</div>':''
function goDetail(id){
 document.body.classList.remove('expanded')
 chosen=0;fixture=0;feedback='';sample=0
 if(/^[ol]\d$/.test(id)){
  let n=Number(id[1]);if(id[0]==='o')chosen=n;else fixture=n
  id=id[0]==='o'?'outlets':'lights'
 }
 if(id==='lamp'){id='outlets';chosen=2;sample=1}
 if(!parts[id])return
 selected=id;page='detail';mode='photo';zoomStep=0;substep=0;branch=null;returnLesson=false;render()
}
const hero=(title,sub)=>'<div class="kicker">'+sub+'</div><h1>'+title+'</h1>'
const line=(a,b)=>'<div class="between fact"><span>'+a+'</span><b>'+b+'</b></div>'
const button=(cmd,name,ic='circle-dot',style='primary')=>btn(cmd,name,ic,style+' mt')
const tabs=(list,n,cmd)=>'<div class="tabs">'+list.map((t,i)=>btn(cmd+i,t,'',n===i?'active':'')).join('')+'</div>'
function detail(){
 const id=selected,[title,ic,tag,body,more,next,idx,br]=parts[id]
 let v={key:id,id,points:[],art:''},msg='',ui='',tools='',n=order.indexOf(id),heading=title
 let dot=(...a)=>v.points.push(a), highlight=(...a)=>v.art+=ring(...a)
 if(mode==='practice')return practice()
 if(id==='utility'){
  const steps=[['Distribution line','Substations feed the neighborhood at high voltage. Tap the crossarm to follow the supply.',387,77,'Distribution line'],['Insulators','These separate energized conductors from the pole. Tap the transformer below.',380,54,'Insulators']]
  let [part,text,x,y]=steps[zoomStep]
  highlight(x,y,150,35)
  dot(x,y,part,'route-step','below')
  dot(440,260,'Transformer','part-transformer')
  msg=text
  ui=tabs(['Line','Insulators'],zoomStep,'phase')+button('part-transformer','Follow the power','route')+'<div class="notice">Keep away from utility equipment and downed wires.</div>'
 }
 if(id==='transformer'){
  if(!zoomStep){
   dot(377,112,'High-voltage side','phase1','left')
   dot(381,274,'Look inside','phase1')
   dot(399,404,'House supply','phase3','left')
   msg='How does high voltage become 120/240 V? Open the virtual cutaway and follow the energy.'
   ui=button('phase1','Look inside','layers')+'<div class="notice">Utility equipment stays sealed. This is a virtual section.</div>'
  }else{
   v.key='core'
   let k=zoomStep-1
   const steps=[['Primary coil','AC in this winding produces a changing magnetic field.'],['Steel core','The core guides changing magnetic flux through both coils. Energy crosses without a direct wire between windings.'],['Secondary coil','Fewer turns produce a lower voltage. A center tap splits 240 V into two 120 V legs.']]
   ;[[351,306,'Primary','left'],[390,185,'Core','above'],[447,312,'Secondary','right']].forEach(([x,y,t,d],j)=>dot(x,y,t,'phase'+(j+1),d,k===j?'#ffd36b':'#f2f4f8'))
   v.art+=path('M354 368V213Q354 190 380 190H425Q449 190 449 212V368Q449 394 426 394H380Q354 394 354 368Z','#70d4ff',play)
   highlight(...[[354,304,57,71],[390,190,74,29],[448,309,36,58]][k])
   v.caption='Conceptual cutaway · Magnetic field reverses with AC'
   heading=steps[k][0];msg=steps[k][1]
   ui=tabs(['Primary','Core','Secondary'],k,'coil')+(k===2?splitDiagram():line('Grid frequency','60 Hz')+line('Coil turns',k===0?'More on primary':'Shared flux'))+button(k<2?'phase'+(zoomStep+1):'part-meter',k===0?'See the magnetic field':k===1?'See the output':'Follow to the meter','route')+button('phase0','Close cutaway','eye','outline')
  }
 }
 if(id==='meter'){
  dot(384,222,'Meter reading','hour','above')
  highlight(384,223,57,25)
  msg='The meter adds up energy. Advance time to see how many kilowatt-hours your current loads would use.'
  let kwh=total*hours/1000
  v.caption='Illustrative display · Simulated energy below'
  v.art+='<rect x="341" y="202" width="88" height="37" fill="#98a37b" rx="2"/><text x="385" y="226" fill="#111a13" text-anchor="middle" font-size="16" font-family="monospace">'+(4732+kwh).toFixed(2)+'</text>'
  ui=line('Power now',watts(total))+tabs(['1 hour','4 hours','24 hours'],[1,4,24].indexOf(hours),'duration')+line('Energy added',fmt(kwh)+' kWh')+line('Cost at $0.18/kWh','$'+(kwh*.18).toFixed(2))+button('lab','Change the loads','sliders-horizontal','outline')
 }
 if(id==='main'){
  dot(393,267,mainOn?'Open main':'Close main','mainPower','right',mainOn?'#7bddbe':'#ffae6b')
  highlight(393,268,42,60)
  dot(153,267,'Meter','part-meter','below')
  v.art+=path('M156 252V206H365V239','#ffcd78',play&&!!total)
  v.art+=path('M395 314V421H654',mainOn?'#ffcd78':'#9ba8b4',play&&!!total)
  v.caption='Incoming service remains energized'
  msg='One two-pole disconnect controls both hot legs feeding this home. Try opening it and watch all three branches.'
  ui=button('mainPower',mainOn?'Switch main off':'Restore main power','power')+line('Utility side','Energized')+line('Indoor panel',mainOn?'Supplied':'Disconnected')+circuitList()+'<div class="notice">Simulation only. Other supplies can backfeed real panels. Never remove a panel cover.</div>'
 }
 if(id==='panel'){
  heading='Interior panel';msg='Tap a branch on the panel. Each breaker controls a different part of the house.'
  ;[[358,161,'left'],[420,221,'right'],[357,312,'left']].forEach(([x,y,dir],i)=>{
   let c=dark(i)?'#ed947c':tint[i]
   dot(x,y,['Outlets','Lighting','Range'][i]+' · '+(trips[i]?'Tripped':dark(i)?'Off':amps(totals[i])),'br'+i,dir,c)
   highlight(x,y,28,i===2?23:12,c)
  })
  v.caption='Example circuits · Tap a label to switch'
  ui=serviceOpen()+panelButtons()+line('Total power',watts(total))+button('part-main','Exterior main','power','outline')+button('practice','Change light fixture','lightbulb','outline')
 }
 if(id==='outlets'){
  if(sample){
   v.key=v.id='lamp';v.tone=draw[2]?'':'dimmed'
   dot(353,204,draw[2]?'Switch off':'Switch on','load2','right')
   msg='The table lamp plugs into outlet O3. The ceiling lights have a separate breaker.'
   heading='Table lamp';ui=line('Outlet 3',watts(draw[2]*120)+' · '+amps(draw[2]))+button('receptacles','See all outlets','plug','outline')
  }else{
   heading='Three outlets, one breaker';msg='Tap an outlet to switch its load. The numbers along the orange line show the current feeding all loads beyond each point.'
   if(!draw[2])v.art+='<defs><radialGradient id="shadeLamp"><stop stop-color="#10182a" stop-opacity=".78"/><stop offset="1" stop-color="#10182a" stop-opacity="0"/></radialGradient></defs><ellipse cx="201" cy="51" rx="154" ry="166" fill="url(#shadeLamp)"/><path d="M167 0H234L253 45Q201 58 155 45Z" fill="#8b8172" opacity=".94"/>'
   ;[97,385,669].forEach((x,j)=>{
    let a=draw.slice(j,3).reduce((a,b)=>a+b,0),z=j?[97,385][j-1]:0
    v.art+=path('M'+z+' 295H'+x+'V343',dark(0)?'#99a6ac':tint[0],play&&!!a)
    dot(x,347,['Heater','Vacuum','Lamp'][j]+' · '+amps(draw[j]),'load'+j,'below',dark(0)?'#ff8a7b':tint[0])
    if(j===chosen)highlight(x,346,32,48)
    let cx=(x+z)/2
    v.art+='<g transform="translate('+cx+' 242)"><rect x="-46" y="-18" width="92" height="36" rx="8" fill="#101b26" opacity=".93"/><text fill="'+(dark(0)?'#c9c9c9':'#ffcf97')+'" text-anchor="middle" y="7" font-size="21" font-weight="600">'+amps(a)+'</text><path d="M0 18v32" stroke="#ffcf97" stroke-width="2"/></g>'
   })
   v.caption=!mainOn||off[0]?'Circuit off · No load current':trips[0]?'Breaker tripped · All outlets off':warning(0)?'Overload · '+amps(totals[0])+' on a 20 A breaker':amps(totals[0])+' / 20 A · '+watts(totals[0]*120)
   ui=serviceOpen()+'<div class="quickloads">'+loads.slice(0,3).map(([name,ic,w],j)=>btn('load'+j,'<span>'+name+'<small>'+watts(w)+' · '+amps(draw[j])+'</small></span><i class="switch"></i>',ic,'load '+(on[j]?'on':''))).join('')+'</div>'+line('Total',amps(totals[0])+' / 20 A')+bar(totals[0]*5,warning(0)?'#d42e43':'#ed8922')+(trips[0]?'<div class="notice">Tripped at '+amps(trips[0])+'. Reduce demand before resetting.</div>':warning(0)?'<div class="notice">Simulated trip after 3.2 seconds. Real trip times vary.</div>':'')+(trips[0]||off[0]?button('br0','Reset breaker','power'):'')+button('part-lamp','Inspect the table lamp','lamp','outline')
  }
  ui+=button('c0','Open 20 A lab','sliders-horizontal','outline')
 }
 if(id==='lights'){
  let j=fixture,i=3+j,lit=!!draw[i]
  v.id=lightKeys[j];v.key=j===0?(globe?'globe':lit?'lights':'old'):lightKeys[j]
  v.tone=!lit&&(j!==0||globe)?'dimmed':''
  heading=lightNames[j]
  let [x,y]=[[383,343],[387,289],[502,145]][j]
  dot(x,y,lit?'Switch off':dark(1)?'Panel off':'Switch on',dark(1)?'part-panel':'load'+i,j===2?'left':'below',tint[1])
  if(!j)dot(384,51,'Change light fixture','practice','below')
  msg='Switch a light to compare the three parallel paths. The fixture exercise uses the kitchen pendant.'
  v.caption='F'+(1+j)+' · '+watts(draw[i]*120)+' · '+amps(draw[i])+ (dark(1)?' · Branch open':'')
  ui=tabs(['Kitchen','Living','Sconce'],fixture,'fixture')+button('practice','Change light fixture','lightbulb')+serviceOpen()
  ui+='<div class="lampBank">'+draw.slice(3,6).map((a,k)=>btn('load'+(k+3),'F'+(k+1)+' · '+watts(a*120),'lightbulb',a?'lit':'')).join('')+'</div>'+line('Lighting total',amps(totals[1]))+button('c1','Explore parallel wiring','cable','outline')
  if(dark(1))ui+=button('part-panel','Check indoor panel','power','outline')
 }
 if(id==='range'){
  dot(385,246,draw[6]?'Turn off':'Turn on','load6','below',tint[2])
  v.art+=`<ellipse cx="389" cy="196" rx="40" ry="9" fill="${draw[6]?'#ff6520':'transparent'}" opacity=".88"/>`
  v.caption='Two hot legs · One 240 V heating element'
  msg='Turn the element on. Equal current flows through both hot legs. This pure 240 V load uses no neutral.'
  ui=serviceOpen()+button('load6',on[6]?'Switch element off':'Switch element on','power')+line('Element power',watts(draw[6]*240))+line('Current on each hot',amps(draw[6]))+line('Neutral current','0 A')+button('c2','Open 240 V lab','sliders-horizontal','outline')
  if(dark(2))ui+=button('part-panel','Check indoor panel','power','outline')
 }
 content.innerHTML=hero(heading,'Explore / '+names[n])+'<p class="lead">'+msg+'</p>'+ui+'<details><summary>Go deeper</summary><p>'+body+'</p><p>'+more+'</p>'+button('goto'+idx,'Related lesson','book-open','link')+'</details>'
 bottom.innerHTML='<div class="row exploreFooter">'+btn(n?'part-'+order[n-1]:'home','', 'chevron-left','outline','Previous stop')+btn(n<7?'part-'+order[n+1]:'home',n<7?'Next · '+names[n+1]:'Return to house',n<7?'route':'house','primary')+'</div>'
 return v
}

const tasks=[
 ['switch','Start at the switch','Switch off the kitchen pendant. A dark bulb alone cannot prove the circuit is safe.','Switch off',449,246,'right'],
 ['panel','Isolate the lighting branch','Select the lighting breaker. Switching the wrong branch can leave the fixture energized.','Lighting · 15 A',419,223,'right'],
 ['tester','Prevent a restart','A qualified electrician isolates all sources and secures them against reconnection. Select the lockout device.','Secure breaker',554,260,'left'],
 ['tester','Verify absence of voltage','Follow the qualified electrician’s test sequence. A wall switch or noncontact pen alone cannot confirm isolation.','Check tester',235,233,'right'],
 ['old','Support the old pendant','The electrician supports the fixture before loosening its canopy. The wires must never carry its weight.','Support shade',383,306,'right'],
 ['leads','Lower the canopy','With isolation verified and the fixture supported, the electrician records the connections and disconnects the old leads.','Release canopy',438,335,'above'],
 ['bench','Choose the replacement','Find the opal globe. Its weight and mounting kit must suit the rated ceiling box.','Select globe',579,246,'left'],
 ['box','Check the support','A secure, fixture-rated box carries the load. Select the mounting strap that fastens to the box.','Mounting strap',383,268,'below'],
 ['leads','Match the functions','Match each verified supply function to the new fixture. Color alone never proves wire identity.','',0,0,''],
 ['bench','Enclose and secure','The electrician checks the listed connectors, encloses all splices and secures the canopy without pinching wires.','Secure canopy',488,410,'above'],
 ['panel','Restore the circuit','After inspection, with covers in place, tools removed and everyone clear, the electrician removes the lockout and restores power.','Close breaker',421,225,'right'],
 ['switch','Test the new light','Turn the wall switch back on to test the new globe in the training kitchen.','Test switch',450,255,'left'],
 ['globe','The new fixture is on','At 120 V, the 60 W replacement draws 0.5 A. Once the breaker is back on, each lamp can operate independently.','',0,0,'']
]
function practice(){
 let [key,title,body,label,x,y,d]=tasks[zoomStep],k=zoomStep
 let v={key,id:'lights',points:[],art:'',caption:'Training rig · '+(k<2?'Isolation not verified':k<4?'Do not touch · Verification pending':k<11?'Verified off · Isolated':'Power restored')}
 let primary='advance',extra=''
 if(k===0||k===11){v.art+=ring(448,247,54,108)}
 if(k===1){v.points.push([358,162,'Outlets','mistake','left'],[358,317,'Range','mistake','left'])}
 if(k===3||k>3&&k<11)v.caption=k===3?'Lockout applied · Test required':'Isolated · Absence of voltage verified'
 if(k===3){
 label=['Prove tester','Check all conductors','Recheck tester'][substep]
 body=['First the electrician proves the rated tester on a known live source.','Then the electrician checks every relevant conductor at the work point, including possible backfeed.','A second known-live check confirms the tester still works. An uncertain result means stop.'][substep]
 v.art+=ring(230,241,73,58)
 extra='<div class="stepsMini">'+['Known live','Work point','Known live'].map((s,i)=>'<span class="'+(i===substep?'active':i<substep?'passed':'')+'">'+s+'</span>').join('')+'</div>'
 }
 if(k===4&&substep===1){x=385;y=45;label='Loosen canopy';body='The pendant is supported. Locate the canopy fasteners at the ceiling.';d='below'}
 if(k===5&&substep===1){label='Disconnect old leads';x=178;y=377;d='above';v.art+=ring(189,384,130,61)}
 if(k===6){v.points.push([276,250,'Old shade','mistake','left'])}
 if(k===7)v.art+=ring(384,269,184,39)
 if(k===8){
 let f=['Protective ground','Neutral','Switched hot'],row=[2,0,1]
 body=['Which verified lead bonds exposed metal for fault protection?','Which conductor completes the normal 120 V circuit?','Which conductor brings switched power to the lamp?'][substep]
 extra='<div class="connections">'+row.map((j,i)=>btn(j===substep?'advance':j<substep?'matched':'mistake',f[j],j<substep?'circle-check':'cable',j<substep?'passed':'')).join('')+'</div><p class="small mt">The electrician uses the fixture instructions and connectors listed for the actual wires. Unknown wiring means stop.</p>'
 v.points=row.map((j,i)=>[180+i*200,254,f[j],j===substep?'advance':j<substep?'matched':'mistake',i===1?'below':'above',j<substep?'#71e4bb':'#f4ce82'])
 v.art+='<rect x="74" y="115" width="620" height="296" rx="18" fill="#0d1723" fill-opacity=".86"/>'+row.map((j,i)=>{
   let cx=180+i*200
   return '<circle cx="'+cx+'" cy="254" r="39" fill="#1a2d3a" stroke="'+(j<substep?'#71e4bb':'#758997')+'" stroke-width="2"/>'+ (j<substep?'<path d="M'+(cx-14)+' 214l11 10 20-23" fill="none" stroke="#71e4bb" stroke-width="5"/>':'')
  }).join('')
 v.caption='Function check · Match by role, never by appearance'
 }
 if(label){v.points.push([x,y,label,primary,d]);if(![3,7].includes(k))v.art+=ring(x,y,32,29)}
 if(k===12)v.caption='Replacement complete · 120 V · 60 W'
 content.innerHTML=hero(title,k===12?'Fixture complete':'Change light fixture · '+(k+1)+' / 12')+bar(k/12*100,'#c59556')+'<p class="lead">'+body+'</p>'+extra+
 (feedback?'<p role="status" class="notice">'+feedback+'</p>':'')+
 (label?button('advance',label,'mouse-pointer-click'):'')+
 (k===12?button('finish','See it in the house','house')+button('practice','Practice again','rotate-ccw','outline'):'')+
 '<div class="notice">'+icon('shield-check',17)+'<span>Isolated simulation. Use a licensed electrician for real work. These images do not verify your wiring.</span></div>'
 bottom.innerHTML='<div class="row">'+btn('part-lights','Exit training','x','outline')+(k?btn('previous','Back','chevron-left','outline'):'')+'</div>'
 return v
}
function visualAction(a){
 if(a==='practice'){document.body.classList.remove('expanded');selected='lights';mode='practice';page='detail';branch=null;fixture=0;feedback='';substep=zoomStep=0}
 else if(a==='mainPower'){mainOn=!mainOn;countdown.forEach(clearTimeout);countdown=[null,null,null];compute();for(let i=0;i<3;i++)if(warning(i))change(i)}
 else if(a==='advance'&&mode==='practice'){
  feedback=''
  if(substep<({3:2,4:1,5:1,8:2}[zoomStep]||0))substep++
  else if(zoomStep<12){zoomStep++;substep=0}
 }
 else if(a==='mistake'){feedback=zoomStep===1?'That branch does not isolate this pendant. Find Lighting.':zoomStep===6?'That is the old shade. Find the frosted globe.':'Try again. Think about the path this conductor serves.'}
 else if(a==='matched'){feedback='Already matched. Find the next function.'}
 else if(a==='previous'){feedback='';if(substep)substep--;else{zoomStep=Math.max(0,zoomStep-1);substep=0}}
 else if(a==='finish'){globe=true;mode='photo';page='home';selected='';branch=null;cut.action('center');notify(draw[3]?'New globe installed in the model':'Globe installed · House lighting is switched off')}
 else if(a==='hour')hours=hours===1?4:hours===4?24:1
 else if(a.startsWith('duration'))hours=[1,4,24][+a.slice(8)]
 else if(a.startsWith('fixture'))fixture=+a.slice(7)
 else if(a.startsWith('phase'))zoomStep=+a.slice(5)
 else if(a.startsWith('coil'))zoomStep=+a.slice(4)+1
 else if(a==='route-step')zoomStep=1-zoomStep
 else if(a==='receptacles')sample=0
 else return false
 render(!['mistake','matched','mainPower','hour'].includes(a));return true
}


function panelButtons(){
 return '<div class="mt">'+circuits.map(([n,ic,c,r],i)=>`<div class="between mini">${btn('part-'+['outlets','lights','range'][i],n+' · '+amps(totals[i]),ic)}${btn('br'+i,!mainOn?'Main off':trips[i]?'Reset':off[i]?'Off':'On','power','breaker '+(dark(i)?'red':''))}</div>`).join('')+'</div>'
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
 if(type==='path')return wrap(['utility','transformer','meter','main','panel','outlets'].map((id,i)=>`<button class="lessonRow" data-go="focus-${id}">${icon(parts[id][1])}${parts[id][0]}${selected===id?icon('circle-dot',16):''}</button>`).join('')+'<p class="small mt">'+parts[selected][3]+'</p>')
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
 <p>Select any house label or photo to zoom in. Tap the marked parts of each close-up. Open Lights to practice changing a fixture. Scroll or pinch to zoom on the house, then drag to pan. Escape returns to the house.</p><p>These are AI-generated illustrations. Equipment details, positions and switch layouts are representative. The fixture walkthrough uses a separate training rig. Only labeled loads count in the model. Recessed and outdoor lights are background scenery.</p>
 <p>Select a label to inspect a part. Choose a branch to test its loads. Gold traces show service, orange shows outlets, blue shows lights and purple shows the range. Gray branches are open. Pausing AC flow only freezes the motion.</p>
 <div class="note mt mb">${icon('shield-check')}<div><h2>Practice only in the simulation</h2><p>Do not reproduce overloads or faults at home. Never open service equipment, bypass protection, replace a breaker with a higher rating or assume a wire is safe because a light is off. Keep clear of utility lines. Stop using hot, discolored, sparking or repeatedly tripping equipment. Have a licensed electrician investigate. If there is smoke or fire, get outside and call emergency services.</p></div></div>
 <h2 class="mb">Assumptions and limits</h2>${limits}
 <h2 class="mt mb">References and further reading</h2>
 ${[['ESFI · Home electrical safety','https://www.esfi.org/do-it-yourself-diy-electrical-safety/'],['OSHA · Isolation and verification at work','https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.333'],['Fluke · Absence of voltage testing','https://www.fluke.com/en-us/learn/blog/electrical/absence-of-voltage-testing'],['Example pendant instructions','https://images.thdstatic.com/catalog/pdfImages/3b/3bf3e343-248f-452c-8966-ede0a62e564e.pdf'],['U.S. EIA · Electricity delivery','https://www.eia.gov/energyexplained/electricity/delivery-to-consumers.php'],['University of Illinois · Split-phase service, p. 66','https://courses.grainger.illinois.edu/ece333/fa2017/handouts/Lecture2.pdf#page=65'],['OpenStax · AC and DC','https://openstax.org/books/college-physics/pages/20-5-alternating-current-versus-direct-current'],['OpenStax · Series and parallel circuits','https://openstax.org/books/college-physics/pages/21-1-resistors-in-series-and-parallel'],['Schneider Electric · Inverse-time tripping','https://www.se.com/us/en/faqs/FA115818/'],['OSHA · Grounding','https://www.osha.gov/etools/construction/electrical-incidents/grounding'],['OSHA · Ground-fault protection','https://www.osha.gov/etools/construction/electrical-incidents/ground-fault-circuit-interrupters'],['CPSC · Home wiring hazards','https://www.cpsc.gov/s3fs-public/518.pdf'],['ESFI · Electrical safety devices','https://www.esfi.org/wp-content/uploads/2021/08/Outdoor-Electrical-Safety-Check-Booklet-English-AA13.pdf#page=7']].map(([n,url])=>`<a href="${url}" target="_blank" rel="noopener">${n}</a>`).join('')}`
 dlg.showModal();dlg.scrollTop=0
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
 countdown.forEach(clearTimeout);countdown=[null,null,null];on=[...initial];off=[false,false,false];trips=[0,0,0];loads[0][2]=1500;labels=wiring=true;play=!matchMedia('(prefers-reduced-motion: reduce)').matches;mainOn=true;globe=false;mode='photo';hours=1;zoomStep=0;fixture=0;sample=0;feedback='';substep=0;cut.action('center');labVars={...defaults};render();notify('Simulation reset · Lesson progress kept')
}
const defaults={...labVars}
function action(a){
 if(visualAction(a))return
 $('.popup')?.remove()
 if(dlg.open)dlg.close()
 if(a==='close')return
 if(a==='reset')return reset()
 if(a==='help')return help()
 if(a==='parts')return showParts()
 if(a==='expand'){document.body.classList.toggle('expanded');head();return}
 if(['home','learn','lab'].includes(a))document.body.classList.remove('expanded')
 if(a==='home'||a==='learn'){if(a==='home'&&page==='home')cut.action('center');page=a;selected='';returnLesson=false;branch=null;render();return}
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
 if(a==='in'||a==='out'||a==='center'){model.action(a);return}
 
 render(false)
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-go]')
 if(b){let a=b.dataset.go,focus=e.detail===0;action(a);if(focus&&!b.isConnected)$('[data-go="'+a+'"]')?.focus({preventScroll:true})}
 else if(!e.target.closest('.popup'))$('.popup')?.remove()
 if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left||e.target===dlg&&e.clientX>dlg.getBoundingClientRect().right)dlg.close()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dlg.open){if(closeup())return action('home');$('.popup')?.remove();if(document.body.classList.contains('expanded'))action('expand')}
 if(e.target!==$('#stage')||closeup())return
 let a={Home:'center','+':'in','=':'in','-':'out'}[e.key];if(a){e.preventDefault();model.action(a)}
})
render()

