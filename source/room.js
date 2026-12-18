import * as T from 'three'
import {add,group,box,plane,mat,basic,gold,bronze,edge,oak,dark,black,cream,enamel,print,oval,disc,cyl,ring,pipe,glow,rand,batch,texture,contact} from './studio'
const books=[0x773629,0x334335,0x283839,0xa47942,0x734234,0x364f4f,0x483328]
function library(p,x,y,z,count){
 for(let i=0;i<count;i++){
  const w=.155+rand()*.18,h=.78+rand()*.58,d=.55+rand()*.15
  const b=group(p,x+w/2,y,z)
  box(b,books[Math.floor(rand()*books.length)],0,h/2,0,w,h,d,.022)
  for(let j of [.09,.16,h-.1,h-.16])box(b,bronze,0,j,d/2,w*.95,.021,.01)
  box(b,0xc4a372,0,h-.39,d/2,w*.66,.22,.012)
  x+=w+.018
 }
}
function building(p){
 const school=group(p,-13,0,-12)
 school.rotation.y=.17
 box(school,cream,0,2.7,0,19,7,3)
 for(let j=0;j<4;j++){
   for(let i=-9;i<=9;i++){
     box(school,0x69858b,i,j*1.8,1.54,.85,1.3,.2)
     box(school,cream,i+.48,j*1.8,2,.11,1.9,.14)
   }
   box(school,0xa65536,0,j*1.8+.88,2,20,.35,.58)
 }
 box(school,0x994523,0,6.75,0,20,.67,4.8)
 box(school,cream,0,7.05,0,20.2,.15,4.9)
 for(let i=0;i<55;i++)oval(p,[0x828641,0x576935,0x99ad68][i%3],-6-rand()*12,rand()*3.8,-7-rand()*2,.6+rand())
 plane(p,basic(0xfffadf),-14,7,-17,34,30)
}
function plant(p,x,y,z,h){
 const o=group(p,x,y,z);o.scale.setScalar(h)
 cyl(o,0x9b5032,0,.22,0,.32,.44,.225);cyl(o,0xcd7c4d,0,.43,0,.345,.095);cyl(o,0x302519,0,.49,0,.3,.025)
 for(let i=0;i<21;i++){
  const a=i*2.4,r=.28+rand()*.42,b=group(o,0,.475,0)
  b.rotation.y=a
  const high=.44+rand()*.74
  pipe(b,0x535932,.012,[0,0,0],[r*.32,high*.63,0],[r,high,0])
  const leaf=oval(b,[0x355425,0x557432,0x748437][i%3],r,high,0,.37,.042,.122)
  leaf.rotation.z=.19+rand()*.64;leaf.rotation.x=rand()-.5
 }
}
function clock(p,x,y,z,loop){
 const o=group(p,x,y,z)
 disc(o,dark,0,0,0,1.22,.24);ring(o,gold,0,0,.126,1.088,.055)
 const face=print(512,512,'#f4dfb4','#543516','梅 高','bold 26px serif', (c)=>{
  c.translate(256,256);c.fillStyle='#2a2119'
  for(let i=0;i<60;i++){
   c.rotate(Math.PI/30);c.fillRect(-2,-242,i%5?3:6,i%5?11:22)
   if(!(i%5)){c.save();c.translate(0,-188);c.rotate(-i*Math.PI/30);c.font='bold 52px "Times New Roman"';c.fillText(i/5||12,0,0);c.restore()}
  }
 })
 const f=disc(o,face,0,0,.145,1.051,.03);f.rotation.set(Math.PI/2,Math.PI,0)
 // Use a front plane clipped to a circle for readable numerals.
 const dial=new T.Mesh(new T.CircleGeometry(1.05,64),face);add(o,dial,0,0,.17)
 const hands=[.52,.79,.895].map((h,i)=>{
   const pivot=group(o,0,0,.184+i*.018)
   box(pivot,i===2?0x9c2c16:black,0,h*.44,0,i===2?.015:.05,h,.018)
   return pivot
 })
 disc(o,gold,0,0,.253,.069,.04)
 loop.push(()=>{const t=new Date();const a=t.getSeconds()/60,b=(t.getMinutes()+a)/60
 ;[(t.getHours()+b)/12,b,a].forEach((v,i)=>hands[i].rotation.z=-v*Math.PI*2)})
}
function pinboard(p){
 box(p,dark,0,0,0,4.8,3.54,.16,.055)
 box(p,0x975631,0,0,.09,4.53,3.28,.06)
 for(let i=0;i<7;i++){
   const w=.98+rand()*.41,h=1.28+rand()*.42
   const o=group(p,(i%4-1.5)*1.04+(i>3?.35:0),i>3?-.58:.6,.15+.024*i)
   o.rotation.z=(rand()-.5)*.39
   const m=print(256,352,i%2?'#ede0c0':'#ffefd5','#34281c',['楊梅校訊','校園剪影','梅高報導'][i%3],'bold 38px serif',(c)=>{
    c.fillStyle='#f5e7cd';c.fillRect(0,0,256,352);c.fillStyle='#221a0e';c.fillText(['楊梅校訊','校園剪影','梅高報導'][i%3],128,35)
    c.fillRect(14,61,228,4)
    for(let j=0;j<43;j++)for(let k=0;k<3;k++)c.fillRect(14+78*k,75+j*6,52+rand()*18,2)
    c.fillStyle='#766d58';c.fillRect(14,80,147,101);c.fillStyle='#b0a687';c.fillRect(14,80,147,45)
    for(let j=0;j<7;j++){c.fillStyle='#d4ccad';c.fillRect(19+j*20,129,13,32);c.fillStyle='#453e32';c.fillRect(22+j*20,134,7,14)}
   })
   box(o,m,0,0,0,w,h,.014)
   oval(o,i%2?0x96342c:gold,0,h*.44,.036,.049)
 }
}
export function room(scene,loop){
 const p=group(scene)
 const wall=mat(0x394e47,{map:texture(256,256,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,256,256)
  for(let i=0;i<256;i+=16){c.fillStyle='#e5e3bf';c.fillRect(i,0,2,256)}
  for(let i=0;i<26000;i++){c.fillStyle='#39290713';c.fillRect(rand()*256,rand()*256,2,2)}
 })})
 wall.map.wrapS=wall.map.wrapT=T.RepeatWrapping;wall.map.repeat.set(6,4)
 box(p,wall,5,19,-3.85,22.6,40,.2)
 box(p,wall,-10.25,26,-3.85,8,30,.2)
 for(let x=-6;x<15;x+=2.2)box(p,dark,x,6,-3.61,.132,13,.17)
 for(let y of [3.4,11])box(p,dark,2,y,-3.53,28,.18,.41)
 for(let i=-14;i<50;i++){
   box(p,i%2?dark:oak,0,-.08,i*.84,32,.16,.836)
 }
 for(let s of [-1,1])box(p,wall,s*14.3,14,15,.26,32,56)
 building(p)
 box(p,dark,-10.25,1,-3.65,8,2,.35)
 for(let x=-14;x<-6;x+=1.9)box(p,dark,x,7,-3.46,.148,11,.33)
 for(let y=2.3;y<13;y+=2.42)box(p,dark,-10.25,y,-3.46,7.9,.158,.32)
 box(p,oak,-10.25,2.23,-3.46,8,.2,1.04)
 for(let i=0;i<13;i++)box(p,edge,-10.25,10.7-i*.242,-3.18,7.88,.052,.34).rotation.x=-.43
 for(let x of [-13,-7.04])box(p,cream,x,9,-3.02,.026,4,.019)
 const haze=plane(p,new T.MeshBasicMaterial({color:0xffeabb,transparent:true,opacity:.38,depthWrite:false}),-10.25,7,-3.72,7.85,9.5)
 glow(p,-8,6.8,-2.84,10,'#ffe9bb',.84)
 plant(p,-7.36,2.39,-3,1.27)
 plant(p,-11.53,0,-1.72,3.21)
 for(let i=0;i<3;i++){
   let x=7.83+i*3.32
   box(p,0x231712,x,5,-3.19,3.4,11,.59)
   for(let s of [-1,1])box(p,oak,x+1.64*s,5,-2.71,.16,11,1)
   for(let j=0;j<7;j++){
    box(p,dark,x,j*1.6,-2.57,3.33,.155,1.07)
    if(i||j<2||j>4)library(p,x-1.56,j*1.6+.09,-2.59,10)
   }
 }
 const pin=group(p,8.86,6,-1.84);pinboard(pin)
 box(p,black,8.84,8.22,-1.95,2.86,.81,.34,.07)
 box(p,basic(0x91221a),8.84,8.22,-1.766,2.69,.67,.07)
 const on=print(512,112,'#ab2114','#ffeebf','●  ON AIR','bold 84px Arial')
 plane(p,basic(0xffffff,on.map),8.84,8.22,-1.716,2.52,.58)
 glow(p,8.85,8.22,-1.6,3.88,'#ff4125',.48)
 // the editor's work surfaces
 for(let s of [-1,1]){
  box(p,dark,s*9,1,.12,5.86,1.94,3.55,.08)
  box(p,edge,s*9,2,.18,6.05,.15,3.84,.052)
  box(p,oak,s*9,2.11,.18,6.13,.135,3.96,.05)
  box(p,bronze,s*9,1.89,1.94,5.96,.032,.025)
  for(let j=0;j<3;j++){
    box(p,oak,s*(6.93+1.86*j),1,1.94,1.73,1.51,.094,.05)
    box(p,gold,s*(6.93+1.86*j),1.39,2,.4,.069,.09)
  }
 }
 for(let j=0;j<6;j++){
   const b=group(p,-6.95,2.29+j*.21,1.13)
   b.rotation.y=rand()*.51-.3
   box(b,0xd7b989,0,0,0,1.31,.166,.91)
   for(let y of [-.085,.085])box(b,books[j],0,y,0,1.38,.038,.97)
   box(b,books[j],0,0,.47,1.36,.19,.067,.03)
   for(let x of [-.55,-.48,.48,.55])box(b,gold,x,0,.506,.024,.18,.012)
 }
 plant(p,-6.85,3.46,1.17,.66)
 batch(p)
 clock(scene,0,9.02,-3.24,loop)
 const dust=new T.BufferGeometry(),pos=[]
 for(let i=0;i<850;i++)pos.push(rand()*24-12,rand()*12,rand()*7-4)
 dust.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const motes=add(scene,new T.Points(dust,new T.PointsMaterial({size:.016,color:0xffdf9e,transparent:true,opacity:.6,depthWrite:false})))
 loop.push(t=>{motes.position.y=.32*Math.sin(t*.37);motes.rotation.y=t*.015})
}
