import * as T from 'three'
import {add,group,box,plane,mat,basic,gold,bronze,edge,oak,dark,black,cream,enamel,print,oval,disc,cyl,ring,pipe,glow,rand,batch,texture,contact} from './studio'
export function props(scene,loop,interact,ui){
 const lamp=group(scene,-7.96,2.19,.27)
 contact(lamp,0,0,0,1.94,1.48)
 oval(lamp,bronze,0,.091,0,.672,.104,.56)
 oval(lamp,gold,0,.151,0,.52,.12,.42)
 cyl(lamp,gold,0,1,0,.073,1.55)
 cyl(lamp,bronze,0,.49,0,.11,.64,.18)
 for(let y of [.27,.76,.86,1.64])cyl(lamp,gold,0,y,0,.16,.07)
 for(const s of [-1,1]){
   pipe(lamp,gold,.041,[0,1.6,0],[s*.83,1.79,0],[s*.98,2.01,0],[s*.98,2.39,.08])
   oval(lamp,gold,s*.965,2.39,.08,.089)
 }
 const green=mat(0x087153,{roughness:.18,emissive:0x008146})
 box(lamp,green,0,2.36,.13,1.899,.71,.91,.3)
 box(lamp,green,0,2.154,.13,1.897,.27,.94,.088)
 const bulb=box(lamp,basic(0xffefb4),0,2.025,.13,1.82,.093,.92,.046)
 cyl(lamp,gold,.66,1.59,.16,.012,.9)
 oval(lamp,gold,.66,1.14,.16,.051,.096)
 const halo=glow(lamp,0,1.97,.62,3.56,'#ffd366',.55)
 const light=add(lamp,new T.PointLight(0xffc34e,13,5),0,1.73,.23)
 interact(lamp,()=>'切換檯燈',()=>{
  bulb.visible=halo.visible=light.visible=!light.visible;green.emissiveIntensity=light.visible?1:0;ui.click()
 })
 ui.mark(lamp,0,3,.15,'切換檯燈')
 const radio=group(scene,-3.84,7.36,-.86)
 radio.rotation.y=.08
 box(radio,dark,0,.67,0,2.61,1.31,1.05,.14)
 box(radio,edge,0,.67,.5,2.45,1.17,.09,.065)
 box(radio,0x331e13,0,.67,.546,2.3,1.02,.071,.047)
 for(let j=0;j<16;j++)box(radio,bronze,-1.08+.066*j,.67,.599,.027,.88,.042,.01)
 const gauge=print(360,140,'#ffc975','#4d2d14','FM    88    96    104','bold 34px Georgia',(c,w)=>{
   for(let i=0;i<42;i++)c.fillRect(14+i*8,12,2,i%4?19:32)
   c.fillStyle='#9d3620';c.fillRect(204,0,5,140)
 })
 plane(radio,basic(0xffffff,gauge.map),.55,.868,.59,1,.36)
 for(let x of [.24,.85]){disc(radio,gold,x,.425,.629,.181,.114);disc(radio,black,x,.425,.69,.139,.051)}
 const pilot=disc(radio,basic(0xf63c10),.559,.43,.604,.041,.037)
 batch(radio)
 interact(radio,()=>'收音機',ui.radio)
 loop.push(t=>pilot.material.color.set(ui.playing()?0x66ff77:0xe44922))
 const files=group(scene,3.91,7.36,-1.1)
 for(let i=0;i<7;i++){
  const w=.351,x=i*.383-1.21
  const b=group(files,x,0,0);if(i===6){b.rotation.z=-.24;b.position.x+=.04}
  box(b,[0x485649,0x734537,0x96683c][i%3],0,.682,0,w,1.359,1.13,.029)
  box(b,cream,0,.911,.57,.234,.639,.019)
  disc(b,gold,0,.256,.573,.072,.016);disc(b,black,0,.256,.589,.052,.019)
  for(let k=0;k<5;k++)box(b,black,0,1.11-k*.061,.59,.149,.013,.013)
 }
 batch(files)
 radio.name='radio';files.name='binders'
 // Live collection monitor
 const tv=group(scene,6.94,2.183,1.13)
 tv.rotation.y=-.21
 contact(tv,0,.002,0,2,1.4)
 box(tv,enamel,0,.651,0,1.765,1.3,.83,.106)
 box(tv,black,0,.69,.393,1.627,1.042,.098,.061)
 const display=texture(512,300,()=>{})
 const ctx=display.image.getContext('2d')
 plane(tv,basic(0xffffff,display),0,.697,.449,1.51,.939)
 let last=-1
 loop.push(t=>{
  if(t-last<.27)return;last=t
  const {files,end}=ui.data()
  ctx.fillStyle='#102b28';ctx.fillRect(0,0,512,300);ctx.fillStyle='#8ed9b9';ctx.font='bold 30px sans-serif';ctx.fillText('館藏統計',29,53)
  ctx.fillStyle='#ffdb8c';ctx.font='bold 54px Georgia';ctx.fillText(files.length,364,58)
  for(let i=0;i<18;i++){
    let n=files.filter(f=>f.year===end-17+i).length
    ctx.fillStyle=i===17?'#ffdc92':'#77c8af';ctx.fillRect(29+i*26,247,17,-n*3.7)
  }
  ctx.fillStyle='#a5e4b6';ctx.font='25px Georgia';ctx.fillText(end-17,26,282);ctx.fillText(end,430,282)
  ctx.fillStyle='#ffffff16';ctx.fillRect(0,t*90%300,512,4);display.needsUpdate=true
 })
 disc(tv,basic(0x9cff71),.679,.102,.422,.028,.022)
 interact(tv,()=>'館藏統計',ui.stats)
 // Seated editor
 const staff=group(scene,8.31,2.18,-.27)
 staff.rotation.y=-.31
 const skin=0xedb083,hair=0x291b17,shirt=0xf7e5c3,vest=0x324a49
 box(staff,0x422821,0,.83,-.64,1.68,2.34,.29,.14)
 oval(staff,vest,0,.691,0,.792,.999,.49)
 cyl(staff,skin,0,1.61,0,.281,.56)
 for(let s of [-1,1]){
   oval(staff,shirt,s*.236,1.481,.253,.21,.257,.11).rotation.z=s*.54
   pipe(staff,shirt,.214,[s*.55,1.23,.02],[s*.91,.55,.27],[s*.615,.343,.941])
   oval(staff,skin,s*.53,.34,1.095,.184,.141,.262)
 }
 oval(staff,0x8b3b28,0,1.139,.461,.103,.303,.058)
 const head=group(staff,0,2.21,0)
 oval(head,skin,0,.06,0,.654,.711,.625)
 oval(head,hair,0,.273,-.119,.705,.709,.631)
 oval(head,hair,0,.895,-.497,.426,.4,.394)
 oval(head,bronze,0,.726,-.49,.389,.124,.371)
 for(let s of [-1,1]){
  oval(head,skin,s*.626,.027,.011,.132,.181,.123)
  oval(head,gold,s*.668,-.109,.086,.052)
  oval(head,hair,s*.343,.542,.285,.424,.23,.296).rotation.z=s*-.59
  oval(head,hair,s*.589,.253,.006,.101,.38,.29)
  ring(head,0x382720,s*.276,.026,.623,.215,.026)
  pipe(head,black,.024,[s*.478,.031,.614],[s*.63,.09,.32],[s*.68,.101,.047])
  oval(head,black,s*.267,.029,.576,.047,.073,.037)
  oval(head,hair,s*.259,.247,.543,.126,.027,.034).rotation.z=-s*.083
  oval(head,0xe59272,s*.361,-.122,.504,.093,.041,.036)
 }
 box(head,black,0,.043,.627,.129,.035,.041)
 oval(head,skin,0,-.082,.60,.071,.078,.087)
 pipe(head,0x954632,.016,[-.119,-.237,.542],[0,-.273,.543],[.119,-.237,.542])
 batch(head)
 loop.push(t=>{
   head.rotation.x=ui.talking()?-.065:.19+.05*Math.sin(t*1.45)
   head.rotation.y=ui.talking()?.079:.123*Math.sin(t*.79)-.175
   head.position.y=2.24+.02*Math.sin(2*t)
 })
 interact(staff,()=>'和典藏員交談',ui.talk)
 ui.mark(staff,0,3.91,0,'和典藏員交談','message-circle')
 const type=group(scene,8.22,2.19,1.36)
 type.rotation.y=-.26
 box(type,enamel,0,.141,0,1.82,.312,1.05,.119)
 box(type,black,0,.38,-.214,1.71,.31,.47,.066)
 box(type,cream,0,.776,-.264,1.26,.677,.032).rotation.x=-.14
 for(let row=0;row<3;row++)for(let col=0;col<11;col++)cyl(type,cream,(col-5)*.135,.318,.067+row*.138,.049,.101)
 batch(type)
 interact(type,()=>'搜尋剪輯',ui.search)
}
