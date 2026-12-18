import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

let seed=9574
export function rand(){seed=seed*16807%2147483647;return seed/2147483647}
export function texture(w,h,draw){
 const el=document.createElement('canvas');el.width=w;el.height=h
 draw(el.getContext('2d'),w,h)
 const t=new T.CanvasTexture(el); t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export const basic=(color,map=null)=>new T.MeshBasicMaterial({color,map})
export const mat=(color,options)=>new T.MeshStandardMaterial({color,...options})
const mats=new Map()
function material(m){
 if(m.isMaterial)return m
 if(!mats.has(m))mats.set(m,mat(m))
 return mats.get(m)
}
export function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export const group=(p,...xyz)=>add(p,new T.Group(),...xyz)
const shapes=new Map()
function shape(k,make){if(!shapes.has(k))shapes.set(k,make()); return shapes.get(k)}
export function mesh(p,g,m,x,y,z){
 const obj=add(p,new T.Mesh(g,material(m)),x,y,z);obj.castShadow=!obj.material.transparent&&!obj.material.isMeshBasicMaterial;obj.receiveShadow=true;return obj
}
export function box(p,m,x,y,z,w,h,d,r=0){
 const geom=r?shape([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):shape('box',()=>new T.BoxGeometry())
 const o=mesh(p,geom,m,x,y,z);if(!r)o.scale.set(w,h,d);return o
}
export function plane(p,m,x,y,z,w,h){
 const o=mesh(p,shape('plane',()=>new T.PlaneGeometry()),m,x,y,z);o.scale.set(w,h,1);o.castShadow=false;return o
}
export function oval(p,m,x,y,z,w,h=w,d=w){
 const o=mesh(p,shape('bubble',()=>new T.SphereGeometry(1,24,16)),m,x,y,z);o.scale.set(w,h,d);return o
}
export function cyl(p,m,x,y,z,r,h,b=r,n=32){
 const geo=shape('c'+[b/r,n],()=>new T.CylinderGeometry(1,b/r,1,n))
 const o=mesh(p,geo,m,x,y,z);o.scale.set(r,h,r);return o
}
export function disc(p,m,x,y,z,r,h){
 const o=cyl(p,m,x,y,z,r,h,r,48);o.rotation.x=Math.PI/2;return o
}
export function ring(p,m,x,y,z,r,w){
 return mesh(p,shape('r'+[r,w],()=>new T.TorusGeometry(r,w,8,48)),m,x,y,z)
}
export function pipe(p,m,r,...points){
 const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 return mesh(p,new T.TubeGeometry(curve,18,r,8,false),m)
}
export function batch(p){
 const buckets=new Map()
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert()
 p.traverse(o=>{
   if(!o.isMesh||o.material.transparent||o.userData.live)return
   if(!buckets.has(o.material))buckets.set(o.material,[])
   buckets.get(o.material).push(o)
 })
 for(const [m,objs] of buckets){
   if(objs.length<2)continue
   const parts=objs.map(o=>{
     const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
     g.applyMatrix4(inv.clone().multiply(o.matrixWorld))
     o.removeFromParent();return g
   })
   const merged=mesh(p,mergeGeometries(parts),m)
   merged.castShadow=objs.some(o=>o.castShadow)
   parts.forEach(g=>g.dispose())
 }
}
function grain(){
 const t=texture(1024,512,(c,w,h)=>{
   const buf=c.createImageData(w,h)
   let grain=Array.from({length:2048},()=>rand()-.5)
   for(let x=0;x<w;x++)for(let y=0;y<h;y++){
     let v=y+6*Math.sin(x*.008+y*.024)+2*Math.cos(x*.011-y*.018)+.9*Math.cos(x*.03+y*.015)
     let f=1+.06*Math.sin(v*.19)+.03*Math.cos(v*.56)+.05*Math.cos(v*.085+x*.006)+.04*Math.sin(v*1.21)+.23*grain[Math.floor(v*2+50)]+.13*(rand()-.5)+.06*Math.sin(v*.041)
     if(Math.sin(v*.53)>.94)f-=.08
     const i=(y*w+x)*4;buf.data[i]=204*f;buf.data[i+1]=129*f*f;buf.data[i+2]=75*f*f;buf.data[i+3]=255
   }
   c.putImageData(buf,0,0)
 })
 t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const woodMap=grain()
export const wood=(color=0xffffff,roughness=.48)=>mat(color,{map:woodMap,roughness,bumpMap:woodMap,bumpScale:.016})
export const oak=wood(0xcdab91),dark=wood(0x85614e),edge=wood(0xeec095),black=0x191919,cream=0xf1d7aa
export const gold=mat(0xe6ae58,{metalness:.77,roughness:.285}), bronze=mat(0x9c6333,{metalness:.65,roughness:.36}), enamel=mat(0x17382f,{roughness:.22,metalness:.26})
export function lightStudio(scene){
 const env=texture(512,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(let [stop,color] of [[0,'#fff2d4'],[.35,'#deb986'],[.45,'#ffefbe'],[.5,'#382016'],[.7,'#987556'],[1,'#3d2220']])g.addColorStop(stop,color)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i of [12,134,168,217,308,324,340,456]){c.fillStyle='#fffbeb';c.fillRect(i,24,10,129)}
 })
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.36
 scene.add(new T.HemisphereLight(0xffebd9,0xffc9a5,.73))
 const key=add(scene,new T.DirectionalLight(0xffe1b4,2.05),-9,12,8)
 key.target.position.set(1,3,-2);scene.add(key.target)
 key.castShadow=true;Object.assign(key.shadow.camera,{left:-12,right:12,bottom:-10,top:10,near:.1,far:40})
 key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.015;key.shadow.bias=-.00012;key.shadow.radius=3
 add(scene,new T.PointLight(0xffcca0,48,13,2),5,7,4)
 add(scene,new T.PointLight(0xffdaa0,34,12,2),-6,6,2.8)
 scene.background=new T.Color(0xe7c7a1);scene.fog=new T.FogExp2(0xffe2bc,.009)
}
export function glow(p,x,y,z,size,color='#ffbf60',opacity=.6){
 const map=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white');g.addColorStop(.22,'#ffffff85');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const s=add(p,new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z)
 s.scale.setScalar(size);return s
}
export function print(w,h,bg,ink,txt,font,details){
 const map=texture(w,h,(c)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font=font;c.fillText(txt,w*.5,h*.53,w*.91)
   details?.(c,w,h)
 })
 return mat(0xffffff,{map})
}
export const shadow= new T.MeshBasicMaterial({map:texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#150800ef');g.addColorStop(.45,'#15080080');g.addColorStop(1,'#15080000')
 c.fillStyle=g;c.fillRect(0,0,128,128)
}),transparent:true,depthWrite:false})
export function contact(p,x,y,z,w,d){
 plane(p,shadow,x,y,z,w,d).rotation.x=-Math.PI/2
}
