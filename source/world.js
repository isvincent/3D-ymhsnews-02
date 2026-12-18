import * as T from 'three'
import {gsap} from 'gsap'
import {lightStudio} from './studio'
import {cabinet} from './cabinet'
import {room} from './room'
import {props} from './props'

export function world(stage,ui){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,100)
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const canvas=renderer.domElement
 stage.append(canvas)
 lightStudio(scene)
 const targets=[],loop=[],markers=[]
 function interact(o,label,click,item){o.userData.target={label,click,item};targets.push(o)}
 function mark(o,x,y,z,title,icon='lightbulb'){
  const btn=document.createElement('button')
  btn.title=title;btn.ariaLabel=title;btn.className='mark';btn.innerHTML='<i data-lucide="'+icon+'"></i>'
  btn.onclick=()=>o.userData.target.click()
  stage.append(btn)
  markers.push({btn,v:o.localToWorld(new T.Vector3(x,y,z))})
 }
 const rack=cabinet(scene,interact)
 room(scene,loop)
 props(scene,loop,interact,{...ui,mark})
 const pose={yaw:0,pitch:.084,zoom:1,y:4.25}
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
 const time=reduce?0:.39
 const ray=new T.Raycaster(),ndc=new T.Vector2()
 const tip=document.querySelector('#tooltip')
 let mobile,opened,hover,delayed,years,home=4.25,dist=17,frame=-1
 function slide(item,value){
  if(!item)return
  gsap.to(item.o.position,{z:value,duration:time,ease:'power2.out',overwrite:true,onUpdate:()=>renderer.shadowMap.needsUpdate=true})
 }
 function unhover(){
   if(hover&&hover!==opened)slide(hover,0)
   hover=null;tip.hidden=true;stage.style.cursor='grab'
 }
 function close(){
   delayed?.kill();unhover();slide(opened,0);opened=null
 }
 function open(year,query=''){
   close()
   const item=rack.drawers.find(d=>d.year===year)
   if(!item){ui.papers(year,query);return}
   opened=item
   slide(item,1.21);ui.click('drawer')
   delayed=gsap.delayedCall(time*1.09,()=>ui.papers(year,query))
 }
 function setYears(list){
   years=list
   close()
   rack.setYears(list,ui.data().end,open,mobile)
   home=mobile?6.13:4.265
   scene.getObjectByName('radio').position.set(...(mobile?[-9.63,2.18,1.2]:[-3.84,7.36,-.86]))
   scene.getObjectByName('binders').position.set(...(mobile?[10.84,2.18,-.3]:[3.91,7.36,-1.1]))
   pose.y=home
   renderer.shadowMap.needsUpdate=true
 }
 function resize(){
   const w=innerWidth,h=innerHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,1900/w>1?1900/w:1))
   renderer.setSize(w,h)
   const previous=mobile
   camera.aspect=w/h;mobile=camera.aspect<.91
   const footer=document.querySelector('footer').getBoundingClientRect()
   const bottomSpace=mobile?Math.max(0,h-footer.top+12):0
   const height=mobile?Math.max(16.1,7.4/camera.aspect,5.04/Math.max(.22,.5-bottomSpace/h)):Math.max(11.25,Math.min(19.2/camera.aspect,14.1),13.6/camera.aspect)
   dist=.4+height/(2*Math.tan(17*Math.PI/180))
   camera.updateProjectionMatrix()
   if(years&&previous!==mobile){setYears(years);reset()}
 }
 resize()
 window.addEventListener('resize',resize)
 function reset(){
  close()
  gsap.killTweensOf(pose)
  Object.assign(pose,{yaw:0,pitch:.084,zoom:1,y:home})
  frame=-100
  positionCamera()
 }
 const clamp=T.MathUtils.clamp
 function zoom(factor){
  unhover()
   gsap.to(pose,{zoom:clamp(pose.zoom*factor,mobile?.36:.78,2.85),duration:time*.53,overwrite:true})
 }
 function pick(x,y){
  ndc.set(x/innerWidth*2-1,1-y/innerHeight*2)
  ray.setFromCamera(ndc,camera)
  const first=ray.intersectObjects(targets.filter(o=>o.visible),true)[0]
  let o=first?.object
  while(o&&!o.userData.target)o=o.parent
  return o?.userData.target
 }
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-180,180)*.0016))},{passive:false})
 const fingers=new Map()
 let drag=false,start,span
 function spread(){let [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1}
 canvas.onpointerdown=e=>{
  if(e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  gsap.killTweensOf(pose)
  start={x:e.clientX,y:e.clientY}
  fingers.set(e.pointerId,start);drag=fingers.size>1
  if(drag)span=spread()
 }
 canvas.onpointermove=e=>{
  const x=e.clientX,y=e.clientY,prev=fingers.get(e.pointerId)
  if(prev){
   fingers.set(e.pointerId,{x,y})
   if(fingers.size>=2){
    pose.zoom=clamp(pose.zoom*spread()/span,mobile?.36:.78,2.85);span=spread()
   }else if(drag||Math.hypot(x-start.x,y-start.y)>5){
    drag=true;unhover();stage.style.cursor='grabbing'
    pose.yaw=clamp(pose.yaw-(x-prev.x)*.005,-1.04,1.04)
    pose.pitch=clamp(pose.pitch+(y-prev.y)*.004,-.18,.61)
   }
  }else if(e.pointerType==='mouse'&&!opened){
   const hit=pick(x,y)
   if(hit?.item!==hover){unhover();hover=hit?.item;slide(hover,.186)}
   stage.style.cursor=hit?'pointer':'grab'
   tip.hidden=!hit
   if(hit){
    tip.textContent=hit.label()+(hover?' · '+ui.count(hover.year):'')
    tip.style.left=Math.min(innerWidth-tip.offsetWidth-12,x+17)+'px';tip.style.top=Math.min(innerHeight-55,y+15)+'px'
   }
  }
 }
 canvas.onpointerup=e=>{
  if(!fingers.has(e.pointerId))return
  fingers.delete(e.pointerId)
  if(!drag)pick(e.clientX,e.clientY)?.click()
  unhover()
 }
 canvas.onpointercancel=e=>{drag=true;fingers.delete(e.pointerId);unhover()}
 canvas.onpointerleave=unhover
 function positionCamera(){
  const d=dist/Math.max(pose.zoom,.79),r=d*Math.cos(pose.pitch)
  const fov=pose.zoom>=.79?34:2*Math.atan(Math.tan(Math.PI*17/180)*.79/pose.zoom)*180/Math.PI
  if(fov!==camera.fov){camera.fov=fov;camera.updateProjectionMatrix()}
  const yaw=clamp(pose.yaw,-Math.asin(Math.min(1,13.6/r)),Math.asin(Math.min(1,13.6/r)))
  camera.position.set(Math.sin(yaw)*r,Math.max(.48,pose.y+d*Math.sin(pose.pitch)),Math.cos(yaw)*r)
  camera.lookAt(0,pose.y,0)
  camera.updateMatrixWorld()
 }
 renderer.setAnimationLoop(ms=>{
  if(ms-frame<(ui.busy()?90:28))return
  frame=ms
  positionCamera()
  for(let {btn,v} of markers){
   let pos=v.clone().project(camera)
   btn.style.display=Math.abs(pos.x)>.94||Math.abs(pos.y)>.74||Math.abs(pose.yaw)>.47?'none':'flex'
   btn.style.left=(pos.x+1)*50+'%';btn.style.top=(1-pos.y)*50+'%'
  }
  loop.forEach(fn=>fn(ms/1000))
  renderer.render(scene,camera)
 })
 return {setYears,reset,zoom,close,open}
}
