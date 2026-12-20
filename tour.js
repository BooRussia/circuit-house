// Each frame occupies one quadrant of a 3:2 photographic sheet.
export const frames={
 utility:['supply',0,'Residential distribution lines'],transformer:['supply',1,'Pole-mounted transformer'],
 meter:['supply',2,'Digital meter'],main:['supply',3,'Exterior service disconnect'],
 panel:['inside',0,'Indoor distribution panel'],lights:['inside',1,'Kitchen pendant'],
 outlets:['inside',2,'Three duplex receptacles'],range:['inside',3,'Electric range'],
 core:['details',0,'Transformer training cutaway'],tester:['details',1,'Electrical test and lockout equipment'],
 leads:['details',2,'Canopy, leads and connectors'],switch:['details',3,'Wall switch'],
 old:['change',0,'Pendant switched off'],bench:['change',1,'Fixtures and hardware'],
 box:['change',2,'Ceiling box and mounting strap'],globe:['change',3,'Opal glass pendant'],
 living:['room',0,'Living room pendant'],wall:['room',1,'Living room wall light'],lamp:['room',2,'Table lamp'],room:['room',3,'Living room lights']
}
export const order=['utility','transformer','meter','main','panel','outlets','lights','range']
export const names=['Utility pole','Transformer','Meter','Exterior main','Interior panel','Outlets','Lights','240 V range']
export function texture(key){
 const [sheet,n]=frames[key]
 return '--sheet:url(./'+sheet+'.jpg);--left:'+(n%2?100:0)+'%;--top:'+(n>1?100:0)+'%'
}
export function strip(){
 return order.map((id,i)=>`<button data-go="part-${id}" class="tilePhoto" style="${texture(id)}"><span></span>${names[i]}</button>`).join('')
}
const media=new Map()
export function warm(){
 for(let k of ['supply','inside','details','change','room']){
 const img=new Image();img.src='./'+k+'.jpg';media.set(k,img)
 }
}
const container=document.querySelector('#closeup'),stage=document.querySelector('#stage'),house=document.querySelector('#photo')
let last='',lastID='',serial=0,turn=0
let coords={utility:[190,100],transformer:[254,233],meter:[326,504],main:[300,505],panel:[451,552],outlets:[949,699],lights:[682,417],range:[644,494],lamp:[1011,545],living:[1097,392],wall:[1286,385]}
export function showPhoto(view,cut){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!view){
  if(!last)return
  const old=container.firstElementChild,which=lastID
  serial++;last='';container.replaceChildren();house.inert=false;house.style.visibility=''
  if(old&&!reduce){
   const [x,y]=cut.point(...(coords[which]||[768,512]))
   house.animate([{transform:focus(x,y,1.65),opacity:.55},{transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
  return
 }
 const {key,id,points,art='',tone='',caption=''}=view
 const html=`<div class="sceneFrame" style="${texture(key)}"><div class="photoMat"><div class="actual ${tone}" role="img" aria-label="${frames[key][2]}"></div><svg aria-hidden="true" class="fx" viewBox="0 0 768 512">${art}</svg>
 ${points.map(([x,y,label,cmd,dir='',color=''])=>`<button data-go="${cmd}" class="spot ${dir}" style="left:${x/7.68}%;top:${y/5.12}%;--spot:${color||'#f8cb79'}" aria-label="${label}"><i></i><span>${label}</span></button>`).join('')}</div>
 ${caption?'<div class="sceneCaption">'+caption+'</div>':''}</div>`
 const previous=container.firstElementChild,from=last,changed=last!==key
 last=key;lastID=id;serial++
 const rev=serial
 house.inert=true
 let host=document.createElement('div');host.innerHTML=html
 const next=host.firstChild
 const insert=()=>{
  if(rev!==serial)return
  if(!changed||reduce){container.replaceChildren(next);house.style.visibility='hidden';return}
  container.replaceChildren(...(previous?[previous]:[]),next)
  const [x,y]=cut.point(...(coords[id]||[768,512]))
  const delay=from?0:180
  const easing='cubic-bezier(.22,.64,.18,1)'
  if(!from){
   house.style.visibility=''
   house.animate([{transform:'none'},{transform:focus(x,y,2.6)}],{duration:750,easing})
  }else if(previous){
   previous.inert=true
   previous.animate([{opacity:1,transform:'none'},{opacity:.1,transform:'scale(1.12)'}],{duration:440,easing})
  }
  const anim=next.animate([{opacity:0,transform:'scale(1.12)'},{opacity:1,transform:'scale(1)'}],{duration:from?430:620,delay,easing,fill:'backwards'})
  anim.onfinish=()=>{previous?.remove();if(rev===serial)house.style.visibility='hidden'}
 }
 const pic=media.get(frames[key][0])
 if(pic&&!pic.complete){pic.decode().catch(()=>{}).then(insert)}else insert()
}
function focus(x,y,z){return 'translate('+(stage.clientWidth/2-x)*z+'px,'+(stage.clientHeight/2-y)*z+'px) scale('+z+')'}
export const ring=(x,y,rx,ry,c='#ffcf7f')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="3" stroke-dasharray="9 5" class="focusRing"/>`
export const path=(d,c='#ffcb77',active=true)=>`<path d="${d}" fill="none" stroke="#0e151f" stroke-width="7" opacity=".78"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4"/>${active?'<path class="osc" d="'+d+'" stroke="white" stroke-width="4" fill="none" stroke-dasharray="4 18" stroke-linecap="round"/>':''}`

