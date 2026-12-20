// Canvas software rendering for devices without a WebGL 2 context.
// The depth buffer and shaded scene are cached between camera or circuit changes.
import * as T from './three.js'
export function software(){
const domElement=document.createElement('canvas'),ctx=domElement.getContext('2d')
let W=0,H=0,depth,warm=true,background,buffer,work
const scn=document.createElement('canvas')
function paint(scene,cam){
scene.updateMatrixWorld();let light=scene.children[1],V=T.Vector3,d=light.position.clone().normalize()
let sc=new T.OrthographicCamera(-10,10,10,-10,.1,50);sc.position.copy(d).multiplyScalar(20);sc.lookAt(0,0,0);sc.updateMatrixWorld()
let w=W,h=H,rgba=new Uint8Array(w*h*4),buf=new Float32Array(w*h).fill(100),sh=depth||(depth=new Float32Array(2048**2).fill(100))
let A=new V,B=new V,C=new V,va=new V,vb=new V,vc=new V,n=new V,u=new V,t=new V,mat=new T.Matrix4,proj=new T.Matrix4,sm=new T.Matrix4().multiplyMatrices(sc.projectionMatrix,sc.matrixWorldInverse),wc=new T.Matrix4,inv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).invert(),sp=new T.Matrix4().multiplyMatrices(sm,inv),p=new V()
function raster(shadow,alpha){
let width=shadow?2048:w,height=shadow?2048:h,zbuf=shadow?sh:buf
for(let m of scene.children){
if(m.isInstancedMesh||!m.isMesh||!m.visible||m.material.map&&m.material.isMeshBasicMaterial||shadow&&!m.castShadow||!shadow&&!!m.material.transparent!==alpha)continue
let g=m.geometry,idx=g.index?.array,pos=g.attributes.position,normal=g.attributes.normal,c=m.material.color,opacity=m.material.opacity
for(let id=0;id<(m.count||1);id++){
if(m.isInstancedMesh)m.getMatrixAt(id,mat);else mat.identity();wc.multiplyMatrices(m.matrixWorld,mat)
proj.multiplyMatrices(shadow?sm:new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),wc)
for(let i=0;i<(idx?.length||pos.count);i+=3){
let j=idx?idx[i]:i,k=idx?idx[i+1]:i+1,l=idx?idx[i+2]:i+2
A.fromBufferAttribute(pos,j).applyMatrix4(proj);B.fromBufferAttribute(pos,k).applyMatrix4(proj);C.fromBufferAttribute(pos,l).applyMatrix4(proj)
let x=(A.x+1)*width/2,y=(1-A.y)*height/2,bx=(B.x-A.x)*width/2,by=(A.y-B.y)*height/2,cx=(C.x-A.x)*width/2,cy=(A.y-C.y)*height/2,det=bx*cy-by*cx
if(det>=0)continue
let minx=Math.max(0,Math.floor(x+Math.min(0,bx,cx))),miny=Math.max(0,Math.floor(y+Math.min(0,by,cy))),maxx=Math.min(width-1,Math.ceil(x+Math.max(0,bx,cx))),maxy=Math.min(height-1,Math.ceil(y+Math.max(0,by,cy)))
if(!shadow){va.fromBufferAttribute(normal,j).transformDirection(wc);vb.fromBufferAttribute(normal,k).transformDirection(wc);vc.fromBufferAttribute(normal,l).transformDirection(wc)}
for(let yy=miny;yy<=maxy;yy++)for(let xx=minx;xx<=maxx;xx++){
let f=((xx-x)*cy-(yy-y)*cx)/det,e=((yy-y)*bx-(xx-x)*by)/det
if(f<0||e<0||e+f>1)continue
let z=A.z+f*(B.z-A.z)+e*(C.z-A.z),r=yy*width+xx
if(z>=zbuf[r])continue
if(!alpha)zbuf[r]=z;if(shadow)continue
n.copy(va).multiplyScalar(1-f-e).addScaledVector(vb,f).addScaledVector(vc,e).normalize()
let diff=Math.max(0,n.dot(d)),br=0
if(diff>0){
p.set(xx*2/w-1,1-yy*2/h,z).applyMatrix4(sp)
let sx=Math.round((p.x+1)*1024),sy=Math.round((1-p.y)*1024)
for(let o=-1;o<=1;o++)for(let q=-1;q<=1;q++)if(sh[(sy+o)*2048+sx+q]+.0016>p.z)br+=1/9
}
let ll=m.material.isMeshBasicMaterial?1:0.51+.069*n.y+.667*br*diff
for(let a=0;a<3;a++){
let cc=a===0?c.r:a===1?c.g:c.b
rgba[4*r+a]=Math.min(255,255*Math.pow(cc*ll,1/2.2))*opacity+rgba[4*r+a]*(1-opacity)}
rgba[4*r+3]=255
}
}
}
}}
if(warm){raster(true);warm=false;}raster(false,false);raster(false,true)

buffer=buf
scn.width=w;scn.height=h
work=scn.getContext('2d')
background=work.createImageData(w,h);background.data.set(rgba);work.putImageData(background,0,0)
}
const q=new T.Vector3(),mat=new T.Matrix4()
return {domElement,shadowMap:{},setPixelRatio(){},setSize(w,h){let factor=Math.min(1.55,1400/Math.max(w,h));W=domElement.width=Math.round(w*factor);H=domElement.height=Math.round(h*factor);background=null},
render(scene,cam,dirty){
 if(!W||!H)return
 if(dirty||!background)paint(scene,cam)
 ctx.clearRect(0,0,W,H);ctx.drawImage(scn,0,0)
 for(let m of scene.children)if(m.visible&&m.isInstancedMesh){
 ctx.fillStyle='#fffef1'
 for(let i=0;i<m.count;i++){
 m.getMatrixAt(i,mat);q.setFromMatrixPosition(mat).project(cam)
 let x=(q.x+1)*W/2,y=(1-q.y)*H/2
 if(x<0||x>=W||y<0||y>=H||buffer[Math.floor(y)*W+Math.floor(x)]<q.z-.0016)continue
 ctx.beginPath();ctx.arc(x,y,Math.max(1.8,W/(cam.right-cam.left)*.056*mat.elements[0]),0,Math.PI*2);ctx.fill()
 }
 }
}}
}