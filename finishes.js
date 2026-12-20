import * as T from './three.js'
export function finishes(scene,canvas,redraw){
 const lampSources=[[-1.67,2.36,.02],[2.926,2.34,.28],[4.63,2.11,-.13],[1.56,1.48,1.06]]
 const lights=lampSources.map((a,i)=>{
  const l=new T.PointLight(0xffbe75,[4,4,1.55,1.1][i],4.3,1.65)
  l.position.set(...a);scene.add(l);return l
 })
 let maps={},surface={}
 const swatches=[
 [0,'#c09874',.52,'#80a7a8 #94bcbd #82acab #c18a57 #a56936 #936438'],
 [0,'#edd5b1',.42,'#e5b47a #e6bd90 #eac799 #f1cfa6 #f3d0a0'],
 [1,'#fff6e5',.23,'#dacfc1'],
 [2,'#f0e9e2',.88,'#356aa8 #578fd0 #699fdf #427fc5 #efece0'],
 [2,'#998775',.9,'#f8e4c4 #d9b78e #ffc566'],
 [3,'#abbc98',.95,'#99c965']
 ]
 const image=new Image()
 image.onload=()=>{
 if(!canvas.isConnected)return
 for(let [i,c,r,keys] of swatches){
   for(let key of keys.split(' ')){
    let m=surface[key];if(!m)continue
    let kind=(''+i)+(i===0&&c==='#c09874'?'cab':'')
    if(!maps[kind]){
     const cn=document.createElement('canvas');cn.width=cn.height=512
     const width=image.naturalWidth/2,height=image.naturalHeight/2
     cn.getContext('2d').drawImage(image,(i%2)*width+5,Math.floor(i/2)*height+5,width-10,height-10,0,0,512,512)
     let tex=new T.CanvasTexture(cn)
     tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping
     tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
     if(i===3)tex.repeat.set(9,6)
     if(i===2)tex.repeat.set(3,3)
     if(kind==='0cab'){tex.center.set(.5,.5);tex.rotation=Math.PI/2}
     maps[kind]=tex
    }
    m.color.set(c);m.map=maps[kind];m.roughness=r
    m.bumpMap=m.map;m.bumpScale=[.008,.003,.012,.016][i];m.needsUpdate=true
   }
 }
 redraw()
 }
 image.src='./materials.jpg'
 const change={'#356aa8':'#bcab96','#578fd0':'#decfba','#699fdf':'#ede2cb','#427fc5':'#c7b79f','#80a7a8':'#644533','#82acab':'#6a442f','#94bcbd':'#73523b','#445b7c':'#343b46','#617898':'#4d5561','#30425b':'#27282a','#66768b':'#96938d','#243042':'#17181a','#89c9ed':'#34444a','#f3af43':'#aa7540','#ffb52c':'#daa452','#ffc566':'#875b39','#e2764c':'#594632','#bb7455':'#847567','#e4aa88':'#bfb8ac','#99c965':'#354931','#ac8061':'#24262a','#72bcb4':'#5e6459','#f7b962':'#a29887','#e6bd90':'#b58864','#eac799':'#bc926d','#f1cfa6':'#b4865e','#f3d0a0':'#ae7956'}
 function material(c){
 if(surface[c])return surface[c]
 const metallic=['#66768b','#f3af43','#445b7c','#aabac6','#94a2ad','#8695a8'].includes(c)
 return surface[c]=new T.MeshStandardMaterial({color:change[c]||c,roughness:metallic?.3:.76,metalness:metallic?.38:0})
 }
 return {material,sync(s){lights.forEach((l,i)=>l.visible=s.amps[i===3?2:i+3]>0)}}
}
