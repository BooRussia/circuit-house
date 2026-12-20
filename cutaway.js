// Interactive architectural section. Coordinates are in the 1536 by 1024 source plane.
const routes = [
 [3,'utility','M0 16 L189 66 Q229 96 242 189',[]],
 [3,'transformer','M251 280 Q230 391 334 264 Q340 260 340 273 L340 480 L326 503',[]],
 [3,'meter','M326 503 L300 505',[]],
 [4,'main','M300 505 L300 546 L359 572 L359 611 Q360 630 380 639 L412 650 L431 633 L431 498 L452 498',[]],
 [0,'o0','M446 570 L446 625 Q446 632 453 639 L514 705 Q526 717 540 716 L659 706 L659 726',[0,1,2]],
 [0,'o1','M659 706 L950 680 L950 699',[1,2]],
 [0,'o2','M950 680 L1229 655 L1229 673',[2]],
 [0,'o2','M1229 655 L1208 637 L1030 651 L1011 634 L1011 558',[2]],
 [1,'l0','M464 534 L481 534 L481 345 Q481 321 506 321 L682 319',[3,4,5]],
 [1,'l0','M682 319 L682 417',[3]],
 [1,'l1','M682 319 L1097 313',[4,5]],
 [1,'l1','M1097 313 L1097 392',[4]],
 [1,'l2','M1097 313 L1281 310 Q1302 310 1302 332 L1302 402 L1286 402 L1286 385',[5]],
 [2,'range','M464 589 L505 588 L507 516 Q508 501 524 501 L644 494',[6]]
]
const targets=[
 ['utility','Utility pole',190,81,125,44,'utility-pole',3],
 ['transformer','Transformer',254,233,112,-48,'zap',3],
 ['meter','Meter',326,504,42,-92,'gauge',3],
 ['main','Exterior main',300,505,-142,54,'power',3],
 ['panel','Interior panel',451,552,-15,133,'circuit-board',3],
 ['lights','Lights',1097,392,87,-126,'lightbulb',1],
 ['range','240 V range',644,494,103,76,'cooking-pot',2],
 ['outlets','Outlets',949,699,55,92,'plug',0]
]
const points=[[659,726],[950,699],[1229,673],[682,417],[1097,392],[1286,385],[644,494],[1011,545]]
const colors=['#ff9e42','#5ad4ff','#c59aff','#ffdb85']
const limit=(n,a,b)=>Math.min(b,Math.max(a,n))
export function section(el,inspect,icon){
 const picture=document.createElement('div'), pins=document.createElement('div')
 picture.className='photoPlane';pins.className='pins'
 picture.innerHTML=`<img src="./street.jpg" draggable="false" alt="Architectural cutaway viewed from the street. Utility pole left, panel at the near corner, kitchen and living room to the right.">
 <svg viewBox="0 0 1536 1024" class="trace" aria-hidden="true">
 <defs><radialGradient id="darken"><stop stop-color="#111826" stop-opacity=".6"/><stop offset="1" stop-color="#0a1328" stop-opacity="0"/></radialGradient></defs>
 <defs><radialGradient id="opal"><stop stop-color="#fffef4"/><stop offset="1" stop-color="#ffd697"/></radialGradient></defs><g class="replacement"><circle cx="682" cy="415" r="42" fill="url(#opal)"/><rect x="670" y="368" width="24" height="11" fill="#997144"/></g>
 <g class="shades">
 <g><ellipse cx="1010" cy="548" rx="124" ry="135" fill="url(#darken)"/><path d="M995 518h33l12 37q-26 9-55 0Z" fill="#797572" opacity=".93"/></g>
 <g><ellipse cx="682" cy="495" rx="202" ry="244" fill="url(#darken)"/><path d="M644 425q41 8 77 0" stroke="#352613" stroke-width="7"/></g>
 <g><ellipse cx="1097" cy="453" rx="239" ry="250" fill="url(#darken)"/><path d="M1049 401q46 6 98 0" stroke="#432c18" stroke-width="7"/></g>
 <g><ellipse cx="1286" cy="383" rx="102" ry="120" fill="url(#darken)"/><path d="M1278 373h15l6 20h-26Z" fill="#706757"/></g>
 <ellipse cx="640" cy="496" rx="18" ry="4" fill="#ff7135" stroke="#ffcc84" stroke-width="2"/>
 </g>
 <g class="traces">${routes.map(([br,id,d])=>`<g data-point="${id}" style="--wire:${colors[br===4?3:br]}"><path class="outer" d="${d}"/><path class="line" d="${d}"/><path class="pulse" d="${d}"/><path class="area" d="${d}"/></g>`).join('')}</g>
 </svg>`
 el.append(picture,pins)
 let paths=[...picture.querySelector('.traces').children],shades=[...picture.querySelector('.shades').children]
 const pinList=targets.map(([id,name,x,y,dx,dy,ic,br])=>{
 let b=document.createElement('button');b.className='photoPin';b.setAttribute('aria-label',name);b.style.setProperty('--pin',colors[br])
 b.innerHTML='<i></i><span>'+icon(ic,15)+name+'</span>';b.onclick=()=>inspect(id);pins.append(b);return b})
 const tap=points.map(([x,y],i)=>{
 let b=document.createElement('button');b.className='photoTap';b.setAttribute('aria-label',i===7?'Desk lamp on outlet 3':i<3?'Outlet '+(i+1):i<6?'Fixture '+(i-2):'Range element')
 b.onclick=()=>inspect(i===7?'lamp':i<3?'o'+i:i<6?'l'+(i-3):'range');pins.append(b);return b})
 let state,zoom=1,dx=0,dy=0,w=0,h=0,scale=1
 const locate=(x,y)=>[w/2+dx+(x-768)*scale,h/2+dy+(y-512)*scale]
 function layout(){
 if(!state||!el.clientWidth)return
 w=el.clientWidth;h=el.clientHeight
 let compact=w<670,sw=w/1536,sh=h/1024
 scale=zoom*Math.min(Math.max(sw,sh),sw*1.06,sh*1.20)
 dx=limit(dx,-Math.max(0,(1536*scale-w)/2),Math.max(0,(1536*scale-w)/2))
 dy=limit(dy,-Math.max(0,(1024*scale-h)/2),Math.max(0,(1024*scale-h)/2))
 picture.style.transform='translate('+ (w/2+dx-768*scale)+'px,'+(h/2+dy-512*scale)+'px) scale('+scale+')'
 let placed=[],top=compact?51:74,low=h-top
 const collide=(x,y,bw,bh)=>placed.some(([a,b,c,d])=>Math.abs(x-a)<(c+bw)/2+6&&Math.abs(y-b)<(d+bh)/2+5)
 pinList.forEach((b,j)=>{
 let [id,name,X,Y,ox,oy,ic,br]=targets[j],[x,y]=locate(X,Y),current=state.selected===id
 b.hidden=!state.labels||x<0||x>w||y<0||y>h||(!current&&((compact&&['utility','range'].includes(id))||(state.branch!==null&&br<3)||state.trips[br]))
 if(b.hidden)return
 b.classList.toggle('selected',current)
 let label=b.lastChild,bw=label.offsetWidth,bh=label.offsetHeight
 let cx,cy,sz=limit(scale,compact?.35:.55,.86)
 for(const [a,t] of [[ox,oy],[ox,-oy],[-ox,oy],[0,-105],[0,120],[160,0],[-170,0]]){
 cx=limit(x+a*sz,bw/2+7,w-bw/2-7);cy=limit(y+t*sz,top+bh/2,low-bh/2)
 if(!collide(cx,cy,bw,bh)&&Math.hypot(cx-x,cy-y)>22)break
 }
 if(collide(cx,cy,bw,bh)&&!current){b.hidden=true;return}
 placed.push([cx,cy,bw,bh])
 b.style.left=x+'px';b.style.top=y+'px'
 label.style.transform='translate(calc(-50% + '+(cx-x)+'px),calc(-50% + '+(cy-y)+'px))'
 b.firstChild.style.width=Math.hypot(cx-x,cy-y)+'px';b.firstChild.style.transform='rotate('+Math.atan2(cy-y,cx-x)+'rad)'
 })
 let read=[]
 tap.forEach((b,j)=>{
 let [x,y]=locate(...points[j]),br=j===7?0:Math.floor(j/3)
 let show=(br===state.branch||state.trips[br])&&j!==7
 b.hidden=x<0||x>w||y<0||y>h
 if(b.hidden)return
 b.className='photoTap'+(show?' measured':'')+(show&&state.trips[br]?' dead':'')
 if(show){let xs=compact?39:50;x=limit(x,xs,w-xs);y=limit(y+(br===0?31:br===2?34:-32),top+12,low-12)
 for(let k=0;k<4&&read.some(([a,c])=>Math.abs(a-x)<xs*2&&Math.abs(c-y)<30);k++)y+=br===0?-31:31
 read.push([x,y])
 }
 b.style.left=x+'px';b.style.top=y+'px'
 b.textContent=show?(j===6?'Range':(j<3?'O':'F')+(j%3+1))+' · '+(state.trips[br]?'Off':Number(state.amps[j].toFixed(2))+' A'):''
 })
 }
 function update(s){
 state=s;const globe=picture.querySelector('.replacement');globe.style.display=s.globe?'':'none';globe.firstChild.setAttribute('fill',s.amps[3]?'url(#opal)':'#9b958c')
 picture.classList.toggle('paused',!s.play);picture.classList.toggle('noWire',!s.wiring)
 shades.forEach((g,k)=>g.style.opacity=Number(k===4?!!s.amps[6]:!s.amps[k+2]));shades[1].lastChild.style.opacity=s.globe?0:1
 paths.forEach((g,k)=>{
 let [br,id,d,idx]=routes[k],a=br>=3?s.total:idx.reduce((n,i)=>n+s.amps[i],0)
 g.classList.toggle('idle',!a);g.classList.toggle('dead',br===4?!s.mainOn:!!s.trips[br])
 let focused=s.branch??({outlets:0,lights:1,range:2})[s.selected]
 g.classList.toggle('secondary',focused!=null&&br!==focused&&br!==3)
 g.style.setProperty('--weight',br===3?4:Math.min(6,2.6+Math.sqrt(a)*.8))
 })
 layout()
 }
 function magnify(f,x=0,y=0){let prev=zoom;zoom=limit(zoom*f,1,4);dx=x+(dx-x)*zoom/prev;dy=y+(dy-y)*zoom/prev;layout()}
 const pointers=new Map()
 let moved=false
 const separation=()=>{let [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 el.onpointerdown=e=>{if(e.target.closest('button'))return;pointers.set(e.pointerId,e);moved=pointers.size>1;el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
 let old=pointers.get(e.pointerId);if(!old)return
 let a=e.clientX-old.clientX,b=e.clientY-old.clientY
 if(!moved&&Math.hypot(a,b)<4)return
 moved=true
 if(pointers.size===2){let d=separation();pointers.set(e.pointerId,e);magnify(separation()/Math.max(1,d))}
 else{dx+=a;dy+=b;pointers.set(e.pointerId,e);layout()}
 }
 el.onpointerup=e=>{
 if(!pointers.has(e.pointerId))return
 pointers.delete(e.pointerId)
 if(!moved){
 let target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-point]')
 if(target){inspect(target.dataset.point);return}
 let r=el.getBoundingClientRect(),x=(e.clientX-r.left-w/2-dx)/scale+768,y=(e.clientY-r.top-h/2-dy)/scale+512
 for(let [id,x1,y1,x2,y2] of [['transformer',214,148,296,299],['main',280,460,316,555],['meter',317,458,370,556],['panel',405,439,526,637],['utility',104,17,226,940],['range',582,468,695,519],['lights',640,329,727,435],['l1',1041,310,1152,410],['l2',1265,366,1316,421],['lamp',978,509,1045,600]])if(x>=x1&&x<x2&&y>=y1&&y<y2){inspect(id);break}
 }}
 el.onpointercancel=e=>pointers.delete(e.pointerId)
 el.onwheel=e=>{e.preventDefault();let r=el.getBoundingClientRect();magnify(Math.exp(-.0019*e.deltaY),e.clientX-r.left-w/2,e.clientY-r.top-h/2)}
 new ResizeObserver(layout).observe(el)
 function action(a){if(a==='in'||a==='out')magnify(a==='in'?1.3:1/1.3);else{zoom=1;dx=dy=0;layout()}}
 return {update,action,point:locate}
}

