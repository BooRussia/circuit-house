import * as T from './three.js'
import {RoundedBoxGeometry} from './round.js'
import {mergeGeometries} from './merge.js'
import {software} from './software.js'
function getRenderer(){try{return new T.WebGLRenderer({antialias:true,alpha:true})}catch{return software()}}
import {finishes} from './finishes.js'
export function build(el,inspect,icon) {
 const scene=new T.Scene(), cam=new T.OrthographicCamera(-8,8,6,-6,.1,100), renderer=getRenderer()
 const canvas=renderer.domElement
 el.prepend(canvas)
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const sky=new T.HemisphereLight(0xf2f3ff,0xe6d4c0,1.42), sun=new T.DirectionalLight(0xffe5c5,1.9)
 sun.position.set(-7,15,7); sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-9,top:9,near:1,far:40});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00038;sun.shadow.normalBias=.016;scene.add(sky,sun)
 const v=(...a)=>new T.Vector3(...a), pi=Math.PI, mats={}, batches={}, hits=[], lamps=[], wires=[], markers=[], readouts=[]
 const materials=finishes(scene,canvas,()=>{dirty=true})
 let part='',seed=128
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function mat(c){return typeof c!=='string'?c:materials.material(c)}
 const flat=c=>new T.MeshBasicMaterial({color:c})
 function obj(geo,c,x,y,z,rot){
 let m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;m.userData.id=part
 ;(batches[m.material.uuid+part]??=[]).push(m);return m}
 function box(x,y,z,w,h,d,c,r=0,rot){return obj(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z,rot)}
 function cyl(x,y,z,r,h,c,rt=r,rot,n=16){return obj(new T.CylinderGeometry(rt,r,h,n),c,x,y,z,rot)}
 function blob(x,y,z,w,h,d,c,k=1){let m=obj(new T.DodecahedronGeometry(1,k),c,x,y,z);m.scale.set(w,h,d);m.rotation.y=rand()*6;return m}
 function rod(a,b,r,c){let p=v(...a),q=v(...b),mid=p.clone().lerp(q,.5),m=cyl(...mid.toArray(),r,p.distanceTo(q),c);m.quaternion.setFromUnitVectors(v(0,1,0),q.sub(p).normalize());return m}
 function line(points,r,c){let path=new T.CatmullRomCurve3(points.map(a=>v(...a)));return obj(new T.TubeGeometry(path,28,r,8),c,0,0,0)}
 const white='#fffdf6',trim='#f6f7fc',wood='#c18a57',oak='#e5b47a',dark='#30425b',roof='#445b7c',iron='#66768b',black='#243042',glass='#89c9ed',cream='#f6ebd5',green=['#455630','#536939','#314421','#7d8455','#3e542d'],leaf=()=>green[Math.floor(rand()*green.length)]
 const ctx=document.createElement('canvas');ctx.width=ctx.height=128;let pen=ctx.getContext('2d'),grad=pen.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'white');grad.addColorStop(.5,'#ffffff99');grad.addColorStop(1,'#ffffff00');pen.fillStyle=grad;pen.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(ctx)
 function glow(x,y,z,w,h,color,opacity,ground=true){let m=ground?new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,color,transparent:true,opacity,depthWrite:false})):new T.Sprite(new T.SpriteMaterial({map:tex,color,transparent:true,opacity,depthWrite:false}));if(ground)m.rotation.x=-pi/2;else m.scale.set(w,h,1);m.position.set(x,y,z);scene.add(m);return m}
 const ao=(x,z,w,h,y=.032)=>glow(x,y,z,w,h,'#183138',.31)
 // Landscaped terrain
 box(-.58,-.36,.02,13.95,.62,8.7,'#ac8061',.16);box(-.58,-.155,.02,14,.36,8.73,'#99c965',.14)
 box(.77,.155,-.04,9.14,.32,6.64,'#acbac7',.065);box(.77,.325,-.04,9.15,.12,6.65,trim,.04)
 for(let i=0;i<21;i++)for(let j=0;j<4;j++){let left=Math.max(-3.69,-3.69+j*3.05-(i%3)*.94),right=Math.min(5.23,-3.69+(j+1)*3.05-(i%3)*.94);if(right>left)box((left+right)/2,.39,-3.1+i*.308,right-left-.012,.05,.301,['#e6bd90','#eac799','#f1cfa6','#f3d0a0'][Math.floor(rand()*4)])}
 for(let i=0;i<7;i++)box(-4.62,.052,3.87-i*.79,1.26,.09,.69,i%2?'#e2e2d7':'#f0eee5',.046)
 for(let i=0;i<8;i++)box(-3.38+i*1.105,.06,3.76,1.045,.1,.73,'#e2e3da',.045)
 // Landscape beds, ornamental grass and low path lights
 for(let [x,z,n,dx,dz] of [[-4.09,-3.77,11,.78,0],[5.78,-2.8,12,0,.56],[-6.91,-1.72,5,0,.56],[-5.8,2,3,0,.72],[-3.23,3.94,4,.51,0],[4,3.86,4,.54,0],[-4.08,-2.96,4,0,.48]]){
  for(let i=0;i<n;i++){
   let a=x+i*dx,b=z+i*dz,s=.26+rand()*.31;ao(a,b,s*3,s*3)
   for(let j=0;j<28;j++){
    let ang=j*2.4,k=s*(.25+rand()*.5),height=s*(.37+rand())
    let g=obj(new T.OctahedronGeometry(1),leaf(),a+Math.cos(ang)*k*.56,.055+height*.47,b+Math.sin(ang)*k*.56)
    g.scale.set(.042,height*.73,.026)
    g.quaternion.setFromUnitVectors(v(0,1,0),v(Math.cos(ang)*k,height,Math.sin(ang)*k).normalize())
   }
  }
 }
 for(let x of [-5.42,-3.54,4.98]){cyl(x,.19,3.53,.036,.38,black);cyl(x,.384,3.53,.074,.06,flat('#ffeab4'));cyl(x,.423,3.53,.094,.023,black);glow(x,.036,3.53,1,1,'#ffc981',.56)}
 // Wall assembly and roof
 box(.78,1.99,-3.16,9.04,3.17,.19,cream)
 box(-3.62,1.99,-1.36,.2,3.18,3.75,'#eedbbd')
 box(5.18,1.99,-1.66,.2,3.18,3.2,cream)
 for(let i=0;i<14;i++)box(-3.747,.52+i*.222,-1.36,.065,.209,3.78,'#ebeced',.01)
 for(let x of [-3.63,5.18]){box(x,.74,1.78,.2,.67,2.93,cream);box(x,1.09,1.78,.26,.08,2.99,white);box(x,1.921,.38,.27,3.05,.22,white)}
 box(.78,.54,-3.03,8.7,.23,.09,white)
 for(let x of [-2.3,2.85]){
 box(x,2.23,-3.038,1.98,1.7,.08,black)
 for(let i of [-1,1])for(let j of [-1,1])box(x+i*.46,2.23+j*.39,-2.975,.85,.70,.075,glass)
 box(x,1.375,-2.91,2.14,.115,.29,white,.018)
 }
 const pitch=.49
 for(let sign of [-1,1]){
 let a=sign*pitch
 box(.8,3.995,-2.65+sign*.95,9.78,.19,2.2,roof,.026,[a,0,0])
 for(let i=0;i<35;i++)box(-3.98+i*.28,4.092,-2.65+sign*.982,.039,.04,2.18,'#617898',.014,[a,0,0])
 for(let x of [-4.095,5.695])box(x,3.985,-2.65+sign*.95,.115,.26,2.28,white,.02,[a,0,0])
 box(.8,3.45,-2.65+sign*1.935,9.92,.17,.105,black,.025)
 }
 for(let i=0;i<26;i++)box(.8,3.54+i*.035,-2.65,9.1,.04,Math.max(.09,3.57-i*.135),white)
 box(.8,3.428,-.705,9.17,.131,.153,wood,.01)
 for(let x=-3.59;x<5.22;x+=.53)box(x,3.44,-.615,.054,.138,.095,oak)
 box(.8,4.556,-2.65,9.98,.12,.2,dark,.05)
 box(3.93,4.43,-2.84,.79,1.55,.75,'#bb7455',.02);for(let i=0;i<6;i++)box(3.93,4.5+i*.127,-2.84,.801,.018,.762,'#e4aa88')
 box(3.93,5.196,-2.84,.95,.17,.91,'#f0e3cf',.03);box(3.93,5.286,-2.84,.64,.04,.61,dark)
 // Kitchen
 for(let i=0;i<5;i++){
 let x=-2.97+i*.86;box(x,.895,-2.42,.852,.99,1.115,'#80a7a8',.02);box(x,.889,-1.846,.78,.82,.061,'#94bcbd',.02);box(x,1.17,-1.795,.3,.044,.055,iron)
 if(i===3)continue;box(x,1.431,-2.42,.868,.103,1.24,"#dacfc1",.023)
 }
 box(-2.34,1.484,-2.45,.9,.022,.61,iron,.02);line([[-2.34,1.48,-2.86],[-2.34,1.86,-2.85],[-2.34,1.87,-2.57],[-2.34,1.74,-2.55]],.034,iron)
 part='range';box(-.39,1.42,-2.41,.86,.115,1.19,black,.024)
 for(let i of [-1,1])for(let j of [-1,1]){cyl(-.39+i*.205,1.48,-2.41+j*.265,.162,.032,iron);cyl(-.39+i*.205,1.498,-2.41+j*.265,.12,.02,black)}
 box(-.39,.96,-1.797,.871,.957,.11,iron,.03);box(-.39,.875,-1.72,.72,.537,.045,black,.03);box(-.39,1.184,-1.66,.72,.047,.081,white)
 part=''
 for(let x of [-.4,.46]){box(x,2.671,-2.688,.84,1.22,.66,'#94bcbd',.017);for(let side of [-1,1]){box(x+side*.207,2.67,-2.333,.404,1.21,.047,'#80a7a8',.008);box(x+side*.05,2.27,-2.298,.024,.23,.04,iron)}}
 box(.805,1.9,-2.31,.15,2.98,1.56,cream);box(.805,1.9,-1.52,.2,3,.121,white)
 function pot(x,y,z,s){
 cyl(x,y+s*.25,z,s*.22,s*.5,'#f5eee1',s*.302);cyl(x,y+s*.505,z,.26*s,.02*s,wood)
 for(let i=0;i<9;i++){let t=i*2.4,r=s*(.18+rand()*.21),h=s*(.35+rand()*.24);let m=blob(x+Math.cos(t)*r*.61,y+s*.51+h*.55,z+Math.sin(t)*r*.61,s*.13,h*.75,s*.102,leaf(),0);m.rotation.set(Math.sin(t)*.6,0,-Math.cos(t)*.63)}
 }
 pot(.38,1.49,-2.34,.61)
 ao(-1.35,.03,3.8,2.3,.417);box(-1.35,.901,.03,2.38,.97,.92,'#82acab',.025);box(-1.35,1.445,.03,2.69,.15,1.15,"#dacfc1",.026)
 for(let x of [-1.88,-.84]){for(let i of [-1,1])for(let j of [-1,1])rod([x+i*.185,.43,.983+j*.18],[x+i*.125,1.024,.983+j*.128],.04,wood);cyl(x,1.046,.983,.324,.101,oak)}
 cyl(-1.92,1.57,.06,.247,.098,'#e9b886',.32);for(let i=0;i<5;i++)blob(-1.92+Math.cos(i*1.256)*.16,1.691,.06+Math.sin(i*1.256)*.16,.113,.119,.114,i%2?'#ffb52c':'#ed6845')
 // Living room
 box(3,.432,.208,3.56,.04,3.73,'#f8e4c4',.018);for(let i=0;i<15;i++)box(3,.457,-1.5+i*.24,3.48,.005,.034,'#d9b78e')
 ao(3,-1.58,4.64,2.9,.46);box(3,.709,-1.58,3.51,.49,1.48,'#356aa8',.129)
 for(let i=0;i<3;i++){let x=1.96+i*1.04;box(x,1.289,-2.155,1.044,1.037,.43,'#578fd0',.128,[-.14,0,0]);box(x,1.02,-1.438,1.023,.293,1.03,'#699fdf',.098)}
 for(let i of [-1,1]){box(3+i*1.64,1.033,-1.576,.31,.78,1.52,'#427fc5',.116);box(3+i*1.16,1.472,-1.605,.646,.632,.266,i<0?'#ffc566':'#efece0',.114,[-.24,0,.24*i])}
 ao(3,.404,2.51,2.12,.46);for(let i of [-1,1])for(let j of [-1,1])rod([3+i*.583,.46,.4+j*.32],[3+i*.522,.892,.4+j*.25],.047,wood)
 box(3,.935,.4,1.626,.125,.942,oak,.059);box(3.31,1.018,.44,.45,.058,.32,white,.01,[0,.22,0]);box(3.31,1.051,.44,.45,.012,.32,'#e2764c',0,[0,.22,0]);pot(2.6,1,.352,.449);pot(4.53,.43,2.34,1.17)
 for(let i of [-1,1]){box(5.034,2.328,-1.43+i*.588,.09,1.305,.938,wood);box(4.98,2.33,-1.43+i*.588,.036,1.157,.807,white);box(4.95,2.33,-1.43+i*.588,.04,.92,.591,i>0?'#72bcb4':'#f7b962')}

 // Utility and service entrance
 part='utility';const px=-6.12,pz=.42
 cyl(px,3.09,pz,.15,6.16,'#a56936',.113);box(px,5.82,pz,.186,.192,2.39,wood,.018)
 for(let i of [-1,0,1]){
 let z=pz+i*.975
 if(i)rod([px,4.88,pz],[px,5.78,z],.034,iron)
 cyl(px,6,z,.052,.28,iron);for(let j=0;j<3;j++)cyl(px,6.01+j*.083,z,.114,.063,'#446581')
 line([[px,6.195,z],[-6.76,6.114,z-.155],[-7.48,6.15,z-.304]],.022,black)
 }
 part='transformer';cyl(px+.32,4.727,pz,.38,1.017,'#aabac6')
 for(let y of [4.238,5.187,5.274])cyl(px+.32,y,pz,.411,.062,'#718599')
 for(let i of [-1,1]){cyl(px+.32,5.363,pz+i*.199,.075,.19,dark);line([[px+.32,5.45,pz+i*.199],[px+.34,5.92,pz+i*.376],[px,6.174,pz+i*.969]],.018,black)}
 part='meter'
 for(let i of [-1,0,1])line([[-5.59,4.79,pz+i*.16],[-4.72,4.099,-.163+i*.131],[-3.94,4.123,-.69+i*.1]],.04,black)
 cyl(-3.94,3.143,-.69,.068,2.059,iron);cyl(-3.94,4.172,-.69,.151,.17,dark,.09)
 box(-3.905,1.844,-.69,.262,1.016,.79,'#94a2ad',.039)
 cyl(-4.076,1.912,-.69,.356,.198,iron,.356,[0,0,pi/2]);cyl(-4.201,1.912,-.69,.302,.11,'#e8f7ff',.302,[0,0,pi/2])
 box(-4.263,1.951,-.69,.04,.155,.316,dark)
 for(let i=0;i<4;i++)box(-4.287,1.951,-.794+i*.07,.01,.09,.037,'#afffda')
 line([[-3.94,1.445,-.69],[-3.945,1.169,-.702],[-3.92,1.108,.628],[-3.51,1.108,.68],[-3.13,1.341,.672]],.071,iron)
 part='panel';box(-3.085,1.94,.463,1.202,3.11,.215,cream);box(-3.11,2.086,.639,.987,1.674,.218,'#8695a8',.045);box(-3.11,2.086,.767,.838,1.503,.067,dark,.015)
 box(-2.331,2.086,.99,.645,1.619,.048,'#7e8587',.014,[0,-.51,0])
 box(-2.331,2.086,1.029,.531,1.509,.016,'#a9aaa6',.004,[0,-.51,0])
 box(-3.11,2.664,.833,.609,.191,.109,black);box(-3.11,2.664,.895,.39,.058,.049,white)
 const handles=['#f79532','#3bb8ff','#b996ff'].map(flat);for(let j=0;j<5;j++)for(let i of [-1,1]){let x=-3.11+i*.19,y=2.414-j*.22;box(x,y,.832,.31,.19,.093,black,.01);box(x+i*.046,y,.899,.121,.094,.055,handles[j]||'#b8c4cd')}
 // Electrical loads
 const sockets=[[-2.48,.779,2.78],[.43,.779,2.78],[3.106,.779,2.78]]
 const bulbs=[[-1.67,2.687,.02],[2.926,2.687,.28],[4.694,2.32,-.134]]
 const liveMat=(i,col,off)=>{let m=flat(col); lamps.push({m,i,col,off});return m}
 box(.77,.71,2.77,8.69,.593,.176,'#d8cabe',.01)
 box(.77,1.011,2.77,8.77,.057,.194,oak,.01)
 box(.77,.481,2.872,8.71,.115,.03,trim)
 sockets.forEach(([x,y,z],i)=>{
 part='o'+i;box(x,y,z,.591,.723,.181,white,.044);box(x,y,z+.102,.517,.621,.033,'#eeeae3',.015)
 for(let j of [-1,1]){box(x,y+j*.149,z+.132,.32,.271,.051,white,.021);for(let k of [-1,1])box(x+k*.067,y+j*.149+.024,z+.164,.032,.099,.02,black);box(x,y+j*.149-.064,z+.167,.05,.05,.02,black)}
 box(x+.211,y+.218,z+.135,.055,.055,.025,liveMat(i,'#30dd94','#dd5036'))
 })
 bulbs.forEach(([x,y,z],i)=>{
 part='l'+i;let b=liveMat(i+3,'#fffbc2','#9ca6b4')
 if(i<2){cyl(x,y+.612,z,.02,.987,black);cyl(x,y+.265,z,.092,.236,iron);cyl(x,y+.146,z,.383,.298,'#f3af43',.149);cyl(x,y-.008,z,.37,.028,b)}
 else{box(4.964,y+.16,z,.32,.094,.094,iron);cyl(x,y+.09,z,.234,.39,b,.15)}
 blob(x,y-.082,z,.186,.213,.184,b,2)
 lamps[lamps.length-1].glows=[glow(x,y-.175,z,1.26,1.26,'#ffdb60',.64,false),glow(x,i===0?1.525:i===1?1.006:.47,z,2.52,2.5,'#ffe078',.31)]
 })
 part='o2'
 box(1.555,.685,1.069,.747,.486,.679,wood,.04)
 box(1.555,.967,1.069,.81,.103,.74,oak,.041)
 cyl(1.555,1.053,1.069,.199,.073,dark)
 cyl(1.555,1.323,1.069,.031,.49,dark)
 cyl(1.555,1.641,1.069,.31,.425,liveMat(7,'#ffed99','#aaadb9'),.2)
 lamps[lamps.length-1].glows=[glow(1.555,1.546,1.069,1.28,1.31,'#ffcb54',.55,false)]
 cableCord()
 function cableCord(){line([[1.651,1.045,1.077],[2.03,.517,1.23],[2.17,.443,1.95],[2.696,.456,2.34],[3.106,.642,2.68]],.018,black)}
 part='range';box(-.39,1.32,-1.721,.26,.058,.024,liveMat(6,'#fe9058','#243042'))
 // Merge static meshes by material and selectable part
 for(let list of Object.values(batches)){
 let g=mergeGeometries(list.map(m=>{
 if(/^o[0-2]$/.test(m.userData.id)&&m.position.z>2.73){
 let [x,y,z]=sockets[+m.userData.id[1]];m.scale.multiplyScalar(.50);m.position.set(x+(m.position.x-x)*.5,.745+(m.position.y-y)*.5,2.866+(m.position.z-z)*.5)
 }
 m.updateMatrix();let a=m.geometry.index?m.geometry.toNonIndexed():m.geometry;a.applyMatrix4(m.matrix);return a}))
 let m=new T.Mesh(g,list[0].material);m.receiveShadow=true;m.castShadow=true;m.userData.id=list[0].userData.id;scene.add(m);if(m.userData.id)hits.push(m)
 }
 // Bundle traces are symbolic. Each segment draws its own downstream RMS current.
 const colors=['#ff8312','#089aff','#9752fa','#ffbd29']
 function cable(br,end,pts,indices){
 let p=pts.map(a=>v(...a)),curve=new T.CurvePath(),last=p[0]
 for(let i=1;i<p.length-1;i++){
 let pt=p[i],a=pt.clone().lerp(p[i-1],Math.min(.46,.18/pt.distanceTo(p[i-1]))),b=pt.clone().lerp(p[i+1],Math.min(.46,.18/pt.distanceTo(p[i+1])))
 curve.add(new T.LineCurve3(last,a));curve.add(new T.QuadraticBezierCurve3(a,pt,b));last=b
 }
 curve.add(new T.LineCurve3(last,p.at(-1)))
 const make=(r,opacity)=>{let m=new T.Mesh(new T.TubeGeometry(curve,Math.ceil(curve.getLength()*12),r,8),new T.MeshBasicMaterial({color:colors[br],transparent:true,opacity,depthWrite:false}));scene.add(m);return m}
 let tube=make(.032,1),halo=make(.074,.22)
 tube.userData.id=end;hits.push(tube)
 let n=Math.max(2,Math.round(curve.getLength()/.423)),dots=new T.InstancedMesh(new T.SphereGeometry(.049,8,6),flat('#ffffed'),n);dots.frustumCulled=false;scene.add(dots)
 wires.push({br,end,curve,tube,halo,dots,n,indices})
 }
 cable(3,'meter',[[-5.59,4.79,.42],[-4.72,4.1,-.163],[-3.94,4.123,-.69],[-3.94,2.35,-.69]],[])
 cable(3,'panel',[[-3.94,1.44,-.69],[-3.94,1.115,-.69],[-3.94,1.115,.68],[-3.11,1.115,.68],[-3.11,1.64,.88]],[])
 let pts=sockets.map(([x,y,z])=>[x,.58,2.923])
 cable(0,'o0',[[-3.32,2.418,.96],[-3.56,2.418,.965],[-3.56,.581,.965],[-3.56,.581,2.923],pts[0]],[0,1,2])
 cable(0,'o1',[pts[0],pts[1]],[1,2]);cable(0,'o2',[pts[1],pts[2]],[2])
 let top=bulbs.map(([x,y,z])=>[x,3.38,z])
 cable(1,'l0',[[-2.925,2.21,.94],[-2.352,2.21,.94],[-2.352,3.38,.94],[-2.352,3.38,.02],top[0]],[3,4,5])
 cable(1,'l1',[top[0],[.998,3.38,.02],[.998,3.38,.28],top[1]],[4,5]);cable(1,'l2',[top[1],[4.694,3.38,.28],top[2]],[5])
 top.forEach((a,i)=>cable(1,'l'+i,[a,[a[0],bulbs[i][1]+.19,a[2]]],[i+3]))
 cable(2,'range',[[-2.925,1.99,.94],[-2.411,1.99,.94],[-2.411,1.99,.625],[-.39,1.99,.625],[-.39,1.99,-1.225],[-.39,1.351,-1.712]],[6])
 const world=document.createElement('div');world.className='anchors';el.append(world)
 function mark(id,title,p,dir,dx,dy,c,ic){
 let b=document.createElement('button');b.className='pin';b.innerHTML='<span></span><i></i><strong>'+icon(ic,16)+title+'</strong>';b.onclick=()=>inspect(id);b.style.setProperty('--pin',c);world.append(b)
 markers.push({id,b,p:v(...p),dir,dx,dy,title})
 }
 mark('utility','Utility pole',[-6.12,5.85,.42],-1,-25,-63,'#3560ee','utility-pole')
 mark('transformer','Transformer',[-5.79,4.727,.78],-1,-52,24,'#3560ee','zap')
 mark('meter','Meter',[-4.226,1.88,-.69],-1,-64,63,'#3560ee','gauge')
 mark('panel','Breaker panel',[-3.11,2.604,.95],-1,-3,-167,'#3560ee','circuit-board')
 mark('lights','Lights',[2.926,2.546,.28],1,69,-60,'#058ae8','lightbulb')
 mark('outlets','Outlets',[.43,.738,2.972],1,27,84,'#ee7c0a','plug')
 mark('range','240 V range',[-.39,1.55,-1.91],1,50,-134,'#8850e5','cooking-pot')
 ;[...sockets,...bulbs,[-.39,1.53,-1.65]].forEach((a,i)=>{
 let b=document.createElement('button');b.className='reading';b.onclick=()=>inspect(i<3?'o'+i:i<6?'l'+(i-3):'range');world.append(b);readouts.push({b,p:v(...a),i})})
 let az=-.408,tilt=.586,zoom=1,tx=0,ty=0,w=0,h=0,state,dirty=true,prev=0,time=0,mode='House view'
 function resize(){w=el.clientWidth;h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);dirty=true}
 new ResizeObserver(resize).observe(el);resize()
 function project(p){let q=p.clone().project(cam);return [(q.x+1)*w*.5,(1-q.y)*h*.5]}
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 function layout(){
 let mobile=w<600, scale=Math.min(w/(mobile?17.1:17.6), (h-(mobile?91:125))/(mobile?11.15:11.24))*zoom
 scale=Math.max(scale,5)
 cam.left=-w/2/scale;cam.right=-cam.left;cam.top=h/2/scale;cam.bottom=-cam.top;cam.updateProjectionMatrix()
 let target=v(-.48,1.96,.02),pos=v(Math.sin(az)*Math.cos(tilt),Math.sin(tilt),Math.cos(az)*Math.cos(tilt))
 cam.position.copy(target).addScaledVector(pos,32);cam.lookAt(target);cam.translateX(-tx/scale);cam.translateY((ty+(mobile?5:3))/scale);cam.updateMatrixWorld()
 let busy=[],margin=mobile?6:13
 function overlaps(x,y,width,height){return busy.some(([a,b,c,d])=>Math.abs(x-a)<(width+c)/2+5&&Math.abs(y-b)<(height+d)/2+5)}
 for(let {id,b,p,dir,dx,dy} of markers){
 let [x,y]=project(p),lab=state.branch!==null||state.trips[0]&&id==="outlets"||state.trips[1]&&id==="lights"||state.trips[2]&&id==="range",show=state.labels&&!lab&&x>0&&x<w&&y>33&&y<h-34&&(!mobile||id!=='transformer'&&id!=='range')&&(id!=='range'||w>810||state.selected==='range')
 b.hidden=!show;if(!show)continue
 b.classList.toggle('active',state.selected===id)
 b.style.transform='translate('+x+'px,'+y+'px)'
 let tag=b.lastChild,bw=tag.offsetWidth,bh=tag.offsetHeight,dd=mobile?.46:Math.min(1,scale/52),cx,cy
 let a=mobile&&id==='panel'?3:dx*dd+dir*bw*.42
 for(let [u,t] of [[a,dy*dd],[a,-dy*dd],[a,dy*dd*1.7],[-a,dy*dd],[-a,-dy*dd],[0,-105],[0,105]]){
 cx=clamp(x+u,bw/2+margin,w-bw/2-margin);cy=clamp(y+t,(mobile?55:71)+bh/2,h-(mobile?46:63)-bh/2)
 if(!overlaps(cx,cy,bw,bh))break
 }
 busy.push([cx,cy,bw,bh])
 let rx=cx-x,ry=cy-y;tag.style.transform='translate(calc(-50% + '+rx+'px),calc(-50% + '+ry+'px))'
 let lead=b.children[1];lead.style.width=Math.hypot(rx,ry)+'px';lead.style.transform='rotate('+Math.atan2(ry,rx)+'rad)'
 }
 let loc=[];for(let {b,p,i} of readouts){
 let [x,y]=project(p),br=Math.floor(i/3)
 b.hidden=!(state.branch===br||state.trips[br])||y<62||y>h-60||x<4||x>w-4
 if(b.hidden)continue
 b.className='reading'+(state.trips[br]?' dead':!state.amps[i]?' idle':'')
 b.textContent=(i<3?'O'+(i+1):i<6?'F'+(i-2):'Range')+' · '+(state.trips[br]?'Off':state.amps[i].toFixed(2).replace(/0$/,'')+' A')
 let bx=clamp(x,51,w-51),by=clamp(y+(i<3?25:-28),62,h-53);for(let j=0;j<6&&loc.some(([xx,yy])=>Math.abs(bx-xx)<(w<720?80:98)&&Math.abs(by-yy)<30);j++)by+=i<3?-31:31;loc.push([bx,by]);b.style.left=bx+'px';b.style.top=by+'px'
 }
 }
 function update(s){
 state=s;materials.sync(s);dirty=true;handles.forEach((m,i)=>m.color.set(s.trips[i]?'#f42844':['#f79532','#3bb8ff','#b996ff'][i]))
 lamps.forEach(({m,i,col,off,glows})=>{let hot=i<3?!s.trips[0]:s.amps[i===7?2:i]>0;m.color.set(hot?col:off);glows?.forEach(g=>g.visible=hot)})
 for(let a of wires){
 let {br,indices,tube,halo,dots}=a, tripped=s.trips[br], amps=br===3?Math.max(s.amps[0]+s.amps[1]+s.amps[2],s.amps[3]+s.amps[4]+s.amps[5])+s.amps[6]:indices.reduce((n,i)=>n+s.amps[i],0),focus=s.branch===null||s.branch===br||br===3
 a.amps=amps; tube.visible=s.wiring;halo.visible=dots.visible=s.wiring&&amps>0
 tube.material.color.set(tripped?'#9097a4':colors[br]);tube.material.opacity=tripped?.87:!focus?.52:amps?1:.57
 halo.material.opacity=focus?.28:.09;dots.material.color.set(focus?'#fffdeb':'#cbe4fc')
 }
 }
 let mt=new T.Matrix4()
 function frame(now){
 requestAnimationFrame(frame);if(!state||!w||!h||el.clientWidth===0)return
 let play=state.wiring&&state.play&&!document.hidden
 if(!dirty&&(!play||now-prev<32))return
 if(play)time+=Math.min(now-prev,65)*.00255
 prev=now
 if(dirty)layout()
 for(let a of wires)if(a.dots.visible){
 let offset=.39*Math.sin(time),r=.84+.40*Math.min(1,Math.sqrt(a.amps/12))
 for(let i=0;i<a.n;i++){let p=a.curve.getPoint((i+.5+offset)/a.n);a.dots.setMatrixAt(i,mt.makeScale(r,r,r).setPosition(p))}
 a.dots.instanceMatrix.needsUpdate=true}
 renderer.render(scene,cam,dirty);dirty=false
 }
 requestAnimationFrame(frame)
 const ray=new T.Raycaster()
 function pick(e){let r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)*2/w-1,y:1-(e.clientY-r.top)*2/h},cam);return ray.intersectObjects(hits,false).find(q=>q.object.visible)?.object.userData.id}
 let pointers=new Map(),moved=false,dist=()=>{let [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1}
 canvas.onpointermove=e=>{
 let a=pointers.get(e.pointerId)
 if(!a){if(!pointers.size)canvas.style.cursor=pick(e)?'pointer':'grab';return}
 let x=e.clientX-a.clientX,y=e.clientY-a.clientY
 if(!moved&&Math.hypot(x,y)<3)return
 moved=true;canvas.style.cursor='grabbing'
 if(pointers.size===2){let d=dist();pointers.set(e.pointerId,e);zoom=clamp(zoom*dist()/Math.max(1,d),.65,3.6);tx+=x*.5;ty+=y*.5}
 else if(e.shiftKey||e.buttons===2){tx+=x;ty+=y}
 else{az-=x*.008;tilt=clamp(tilt+y*.008,.08,1.558)}
 tx=clamp(tx,-w*.75,w*.75);ty=clamp(ty,-h*.75,h*.75)
 pointers.set(e.pointerId,e);dirty=true}
 canvas.onpointerup=e=>{pointers.delete(e.pointerId);canvas.style.cursor='grab';if(!moved){let id=pick(e);if(id)inspect(id)}}
 canvas.onpointercancel=e=>pointers.delete(e.pointerId);canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.0016),.65,3.6);dirty=true}
 function action(a){
 if(a==='in'||a==='out')zoom=clamp(zoom*(a==='in'?1.22:1/1.22),.65,3.6)
 else if(a==='left'||a==='right')az+=a==='left'?.16:-.16
 else if(a==='up'||a==='down')tilt=clamp(tilt+(a==='up'?.12:-.12),.08,1.558)
 else{tx=ty=0;az=a==='top'?0:a==='front'?-.14:-.408;tilt=a==='top'?1.55:a==='front'?.295:.586;zoom=a==='front'?1.09:1}
 dirty=true}
 return {update,action}
}
