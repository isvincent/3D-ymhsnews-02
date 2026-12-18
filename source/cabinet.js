import * as T from 'three'
import {group,box,plane,mat,basic,gold,bronze,edge,oak,dark,wood,print,oval,disc,pipe,shadow,rand,batch,texture} from './studio'
const W=1.82,H=1.51,top=6.53
const body=[wood(0xd9a680),wood(0xc89b7d),wood(0xe5b28a),wood(0xe4a879),wood(0xd8a581)]
const trim=mat(0x47291b,{roughness:.4})
const ao=new T.MeshBasicMaterial({map:texture(256,256,c=>{
 for(let i=0;i<4;i++){
   c.translate(256,0);c.rotate(Math.PI/2)
   let g=c.createLinearGradient(0,0,0,38);g.addColorStop(0,'#1c0700aa');g.addColorStop(.3,'#1c070045');g.addColorStop(1,'#1c070000');c.fillStyle=g;c.fillRect(0,0,256,40)
 }
}),transparent:true,depthWrite:false})
const plate=print(1024,116,'#26241b','#ffda91','歷  年  新  聞  剪  輯','bold 72px "Noto Serif TC",serif',(c,w,h)=>{
 c.strokeStyle='#e2ac58';c.lineWidth=3;c.strokeRect(9,9,w-18,h-18)
 for(let x of [104,w-104]){
  c.fillRect(x-60,56,120,2);c.translate(x,57);c.rotate(.7854);c.fillRect(-9,-9,18,18);c.setTransform(1,0,0,1,0,0)
 }
})
export function cabinet(scene,interact){
 const shell=group(scene)
 // Rails, cornice and fluted stiles
 box(shell,dark,0,3.58,-1.4,11.6,7.16,2.16,.06)
 box(shell,0x180c07,0,4.27,-.22,11.1,4.65,.22)
 for(const [y,w,h,z,m] of [[top+.04,11.7,.15,2.62,dark],[top+.13,11.84,.066,2.72,edge],[top+.36,11.72,.43,2.62,oak],[top+.6,11.9,.09,2.77,edge],[top+.68,12.08,.12,2.95,dark],[top+.77,12.17,.095,3.03,edge],[1.94,11.72,.13,2.8,edge],[1.81,11.92,.16,2.97,dark],[1.68,11.76,.11,2.8,oak],[.3,11.95,.27,2.87,dark]]){
   box(shell,m,0,y,-1.12,w,h,z,.035)
 }
 const plaque=group(scene,0,top+.36,0)
 box(plaque,gold,0,0,.21,3.95,.45,.06,.03)
 plane(plaque,plate,0,0,.245,3.9,.43)
 for(let s of [-1,1]){
   for(let j=0;j<4;j++)box(shell,[dark,edge,oak,dark][j],s*(5.505+j*.092),4.27,.01,.102,4.5,.38+.07*(j%2),.025)
   for(let j=0;j<3;j++)box(shell,bronze,s*(5.554+j*.073),4.27,.253,.015,4.21,.02)
   box(shell,bronze,s*3.78,top+.36,.2,3.15,.022,.016)
   for(let x of [2.18,5.38])box(shell,gold,s*x,top+.36,.211,.085,.085,.03).rotation.z=Math.PI/4
 }
 for(let i=0;i<4;i++){
   const x=-4.26+2.84*i
   box(shell,dark,x,1,-.016,2.8,1.22,.46,.05)
   box(shell,edge,x,1,.224,2.48,1,.07,.065)
   box(shell,oak,x,1,.255,2.37,.89,.075,.06)
   plane(shell,ao,x,1,.295,2.34,.87)
   box(shell,bronze,x,1.25,.32,.72,.08,.09,.03)
 }
 batch(shell)
 const rack=group(scene)
 const drawers=[]
 for(let i=0;i<18;i++){
   const row=Math.floor(i/6),col=i%6
   const o=group(rack,W*(col-2.5),top-H*(row+.5),0)
   const m=body[Math.floor(rand()*5)]
   box(o,dark,0,0,-.77,W-.04,H-.04,1.8,.024)
   box(o,m,0,0,.134,W-.072,H-.073,.17,.042)
   plane(o,ao,0,0,.22,W-.09,H-.09)
   // cast label holder with inset paper and four rivets
   plane(o,shadow,0,.187,.229,1.88,1)
   box(o,trim,0,.223,.251,1.34,.63,.06,.032)
   box(o,gold,0,.247,.288,1.32,.61,.066,.03)
   box(o,bronze,0,.247,.318,1.11,.515,.038,.023)
   const label=plane(o,basic(0xffffff),0,.247,.34,1.04,.45);label.userData.live=true
   for(const x of [-.599,.599]){
     disc(o,bronze,x,.247,.326,.041,.026)
     box(o,trim,x,.247,.341,.052,.009,.005).rotation.z=i*.76
   }
   plane(o,shadow,0,-.427,.229,1.48,.65)
   for(const s of [-1,1]){
     disc(o,bronze,s*.4,-.292,.26,.115,.054)
     disc(o,gold,s*.4,-.292,.293,.084,.052)
   }
   pipe(o,gold,.044,[-.4,-.29,.31],[-.397,-.34,.44],[-.31,-.425,.484],[0,-.44,.5],[.31,-.425,.484],[.397,-.34,.44],[.4,-.29,.31])
   oval(o,bronze,0,-.44,.5,.31,.063,.061)
   for(let x of [-.261,.261])oval(o,gold,x,-.433,.493,.036,.061,.061)
   batch(o)
   const item={o,label}
   interact(o,()=>item.year+' 年',()=>item.open(item.year),item)
   drawers.push(item)
 }
 function setYears(years,end,open,mobile){
   const limit=mobile?3:6
   const cols=mobile&&years.length===10?2:Math.min(limit,Math.ceil(years.length/Math.ceil(years.length/limit))),rows=Math.ceil(years.length/cols)
   const sy=mobile?2:1
   shell.scale.set(mobile?.5:1,sy,1)
   shell.position.y=1.95*(1-sy)
   plaque.position.y=1.95+(top+.36-1.95)*sy
   plaque.scale.setScalar(mobile?.88:1)
   drawers.forEach((item,i)=>{
     const {o,label}=item,year=years[i]
     o.visible=!!year;item.open=open;item.year=year
     if(!year)return
     const col=i%cols,row=Math.floor(i/cols)
     const sx=Math.min(1.5,limit/cols),dy=Math.min(1.5,sy*3/rows)
     o.scale.set(sx,dy,1)
     o.position.set(W*sx*(col-(Math.min(cols,years.length-row*cols)-1)/2),2+H*(sy*1.5+dy*((rows-1)*.5-row)),0)
     label.material.map?.dispose()
     label.material.map=print(360,156,year>end?'#c2b49a':'#ffe6b6','#301e13',year,'bold 141px "Times New Roman",serif',(c,w,h)=>{
       for(let j=0;j<4800;j++){c.fillStyle='rgba(102,49,9,'+rand()*.15+')';c.fillRect(rand()*w,rand()*h,2,2)}
     }).map
     label.material.needsUpdate=true
   })
 }
 return {drawers,setYears,rack}
}
