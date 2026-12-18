import {createIcons,Search,VolumeX,Volume2,CircleQuestionMark,Maximize,Minimize,Move,Mouse,Plus,Minus,Scan,Archive,CalendarClock,X,ExternalLink,ArrowLeft,Lightbulb,MessageCircle} from 'lucide'
import {world} from './world'
import {organize} from './catalog.mjs'
import {click,playing,toggle} from './audio'
import {installHelp,connectivity} from './pwa'
async function readCatalog(){
 const response=await fetch('./archive.json',{cache:'no-cache'})
 if(!response.ok)throw Error('Archive unavailable')
 connectivity(response.headers.has('X-YMHS-Offline'))
 return response.json()
}
const $=s=>document.querySelector(s)
const dialog=$('#dialog'),stage=$('#stage')
const icons=()=>createIcons({icons:{Search,VolumeX,Volume2,CircleHelp:CircleQuestionMark,Maximize,Minimize,Move,Mouse,Plus,Minus,Scan,Archive,CalendarClock,X,ExternalLink,ArrowLeft,Lightbulb,MessageCircle}})
const icon=name=>'<i data-lucide="'+name+'"></i>'
const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let data,app,page=0,tab='',timer,returnTo,update
function toast(text){
 $('#toast').hidden=false;$('#toast').textContent=text;clearTimeout(timer)
 timer=setTimeout(()=>$('#toast').hidden=true,2500)
}
function mode(name,tip,svg){
 const el=$(name);el.title=el.ariaLabel=tip;el.innerHTML=icon(svg);icons()
}
function audio(radio=false){
 const on=toggle(radio)
 mode('#sound',on?'關閉音效':'開啟音效',on?'volume-2':'volume-x')
 toast(radio?(playing()?'收音機播放中 · 再按一次關閉':'已關閉收音機'):(on?'已開啟音效':'已關閉音效'))
}
function close(){
 tab='';dialog.close();dialog.replaceChildren();returnTo=null;app?.close()
 if(update)refresh()
}
function back(){if(returnTo)returnTo();else close()}
dialog.oncancel=e=>{e.preventDefault();back()}
dialog.onclick=e=>{
 if(e.target!==dialog)return
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)back()
}
function show(view,title,body,extra='',size='slim',previous=null){
 tab=view;returnTo=previous;dialog.className=size
 dialog.innerHTML='<div class="bar">'+(previous?'<button class="round" aria-label="返回剪輯">'+icon('arrow-left')+'</button>':'')+'<h2 id="heading">'+esc(title)+'</h2>'+extra+'<button id="close" class="round" aria-label="關閉">'+icon('x')+'</button></div>'+body
 dialog.setAttribute('aria-labelledby','heading')
 if(previous)dialog.querySelector('button').onclick=previous
 $('#close').onclick=close;icons()
 if(!dialog.open)dialog.showModal()
}
const matches=(f,q)=>(f.title+' '+f.stamp).toLowerCase().includes(q.trim().toLowerCase())
function count(y){return y>data.end?'預留抽屜':data.files.filter(f=>f.year===y).length+' 份'}
function papers(year,q='',scroll=0){
 const files=data.files.filter(f=>f.year===year)
 const empty=year>data.end?'這是為 '+year+' 年預留的抽屜。':'這一年尚未收錄剪輯。'
 show('papers',year+' 年新聞剪輯',(files.length?'<div class="tools"><input id="filter" type="search" aria-label="篩選剪輯" placeholder="輸入主題或日期篩選…" value="'+esc(q)+'"><button id="order">最新在前</button></div>':'')+'<div class="content" id="collection"></div>','<small>'+count(year)+'</small>','')
 const collection=$('#collection')
 let desc=true
 function render(){
  const arr=files.filter(f=>matches(f,q))
  if(!desc)arr.reverse()
  collection.innerHTML=arr.length?'<div class="papers">'+arr.map(f=>'<button class="paper"><time>'+f.stamp+'<small>'+f.ext.toUpperCase()+'</small></time><strong>'+esc(f.title)+'</strong></button>').join('')+'</div>':'<p class="empty">'+(files.length?'查無符合的剪輯，請換個關鍵字。':empty)+'</p>'
  collection.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   const pos=collection.scrollTop,f=arr[i],base='https://drive.google.com/file/d/'+encodeURIComponent(f.id)
   click('paper')
   const preview='<iframe title="剪輯原文" allow="fullscreen" src="'+base+'/preview"></iframe>'
   const offline='<div class="content missing"><p>目前離線，剪輯原文存放在 Google Drive。</p><p>可以先返回瀏覽其他標題，或連網後再試一次。</p><button id="retry" class="solid">重新載入原文</button></div>'
   show('reader',f.title,$('#offline').hidden?preview:offline,'<a aria-label="在雲端硬碟開啟" target="_blank" rel="noopener noreferrer" href="'+base+'/view">'+icon('external-link')+'<span>在雲端硬碟開啟</span></a>','reader',()=>{
     papers(year,q,pos)
     if(!desc){$('#order').click();$('#collection').scrollTop=pos}
   })
   const retry=$('#retry')
   if(retry)retry.onclick=async()=>{
    retry.disabled=true
    retry.textContent='檢查連線中…'
    try{await readCatalog()}catch{connectivity(true)}
    if(!retry.isConnected)return
    if($('#offline').hidden)$('#dialog .missing').outerHTML=preview
    else {retry.disabled=false;retry.textContent='仍在離線中，請稍後再試'}
   }
  })
 }
 render();collection.scrollTop=scroll
 if(files.length){
  $('#filter').oninput=e=>{q=e.target.value;render()}
  $('#order').onclick=e=>{desc=!desc;e.target.textContent=desc?'最新在前':'最早在前';render()}
 }
}
function go(y,q=''){
 close()
 const i=data.pages.findIndex(a=>a.includes(y))
 if(page!==i)select(i)
 app?app.open(y,q):papers(y,q)
}
function search(){
 show('search','搜尋剪輯','<div class="tools"><input autofocus type="search" id="query" placeholder="搜尋主題、日期或年份" aria-label="搜尋主題、日期或年份"></div><div class="content"><p id="hits"></p><div class="years" style="margin-top:16px"></div></div>','','')
 function run(){
   const q=$('#query').value
   const files=data.files.filter(f=>matches(f,q))
   const list=data.pages.flat().reverse().filter(y=>!q||files.some(f=>f.year===y)||String(y).includes(q))
   $('#hits').textContent=list.length?'共 '+files.length+' 份剪輯，請選擇年份開啟抽屜。':'查無符合的剪輯。'
   $('.years').innerHTML=list.map(y=>'<button class="outline">'+y+' 年 · '+(y>data.end?'預留':files.filter(f=>f.year===y).length+' 份')+'</button>').join('')
   document.querySelectorAll('.years button').forEach((b,i)=>b.onclick=()=>go(list[i],q))
 }
 $('#query').oninput=run;run();$('#query').focus()
}
function help(){
 show('help','典藏室導覽','<div class="content"><p><em>查閱剪輯</em>　點選年份拉開抽屜，再點一張剪報即可閱讀原文。也可以透過右上角的搜尋，依標題或日期找出年份。</p><p><em>移動視角</em>　拖曳旋轉，滾輪或雙指縮放。點「回到全景」可還原視角。</p><p><em>探索編輯室</em>　試著點擊檯燈、收音機、統計螢幕或典藏員。音效預設關閉，點收音機可播放音樂。</p><div class="actions"><button class="solid" id="lookup">選擇年份</button><button class="outline" id="guide">找典藏員</button></div></div>')
 $('#lookup').onclick=search;$('#guide').onclick=talk
 $('.actions').insertAdjacentHTML('beforeend','<button id="install" class="outline" aria-controls="instructions">加入主畫面</button>')
 $('.content').insertAdjacentHTML('beforeend','<div id="instructions" hidden><p>iPhone 或 iPad 可在 Safari 的分享選單選擇「加入主畫面」。其他裝置可在瀏覽器選單中尋找「安裝」或「加入主畫面」。</p><p>首次連網載入完成後，可離線搜尋標題。閱讀 Google Drive 原文時需要網路連線。</p></div>')
 installHelp()
}
function talk(){
 show('talk','典藏員小梅','<div class="content"><p>歡迎來到梅高新聞典藏室！從 '+data.pages[0][0]+' 年到現在，這裡已經收藏了 '+data.files.length+' 份剪輯。</p><p>想從哪裡讀起呢？我可以幫你打開最近的抽屜，也可以帶你回顧某一年的校園故事。</p><div class="actions"><button id="current" class="solid">最新年份</button><button class="outline" id="random">隨機選一年</button><button class="outline" id="stats">館藏統計</button></div></div>')
 $('#current').onclick=()=>go(data.files[0].year)
 $('#random').onclick=()=>go(data.files[Math.floor(Math.random()*data.files.length)].year)
 $('#stats').onclick=stats
}
function stats(){
 const years=data.pages.slice(0,-1).flat(),values=years.map(y=>data.files.filter(f=>f.year===y).length)
 show('stats','年度館藏統計','<div class="content"><p>共 '+data.files.length+' 份剪輯，其中 '+data.files.filter(f=>f.ext==='pdf').length+' 份為 PDF。</p><div class="summary">'+values.map((n,i)=>'<div title="'+years[i]+' 年" style="height:'+n/Math.max(...values)*80+'%"><span>'+n+'</span></div>').join('')+'</div><div class="range"><span>'+years[0]+'</span><span>'+data.end+'</span></div><div class="actions"><button id="lookup" class="solid">依年份查閱</button></div></div>')
 $('#lookup').onclick=search
}
function select(i){
 page=i
 const list=data.pages[i]
 app?.setYears(list)
 if(!app){
  stage.innerHTML='<div class="years fallback">'+list.map(y=>'<button class="outline">'+y+' 年</button>').join('')+'</div>'
  stage.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>papers(list[j]))
 }
 document.querySelectorAll('#shelves button').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)})
}
function shelves(){
 $('#shelves').innerHTML=data.pages.map((a,i)=>'<button title="'+a[0]+' – '+a.at(-1)+'">'+(i===data.pages.length-1?icon('calendar-clock')+'未來預留':icon('archive')+(data.pages.length===2?'歷年館藏':a[0]+'–'+a.at(-1)))+'</button>').join('')
 document.querySelectorAll('#shelves button').forEach((b,i)=>b.onclick=()=>{if(page!==i){select(i);app?.reset();click('drawer');toast(b.title+' 年')}})
 select(page);icons()
}
function refresh(){
 if(dialog.open||!update)return
 data=organize(update);page=data.pages.length-2;update=null;shelves()
}
async function start(){
 const local=await readCatalog()
 data=organize(local);page=data.pages.length-2
 try{
  app=world(stage,{data:()=>data,count,click,playing,radio:()=>audio(true),talk,talking:()=>tab==='talk',stats,search,papers,busy:()=>dialog.open})
 }catch(error){
  console.error(error);document.body.classList.add('flat');toast('3D 顯示無法啟動，已切換年份清單。')
 }
 shelves()
 $('#search').onclick=search;$('#help').onclick=help;$('#sound').onclick=()=>audio()
 $('#reset').onclick=()=>app?.reset()
 $('#reset').onpointerup=e=>{if(e.pointerType==='touch')app?.reset()}
 $('#plus').onclick=()=>app?.zoom(1.28);$('#minus').onclick=()=>app?.zoom(1/1.28)
 if(!document.fullscreenEnabled)$('#fullscreen').remove()
 else{
  $('#fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
  document.onfullscreenchange=()=>mode('#fullscreen',document.fullscreenElement?'離開全螢幕':'全螢幕',document.fullscreenElement?'minimize':'maximize')
 }
 let known=JSON.stringify(local)
 const useServer=import.meta.env.DEV || document.documentElement.dataset.local==='true'
 async function check(){
  if(!navigator.onLine)return
  try{
   if(useServer)await fetch('./api/archive')
   const next=await readCatalog()
   if(next?.files?.length&&known!==JSON.stringify(next)){
     known=JSON.stringify(next);update=next;refresh()
   }
  }catch{}
 }
 if(useServer)check()
 window.addEventListener('online',check)
 setInterval(check,900000)
}
start().catch(err=>{
 console.error(err)
 stage.innerHTML='<div class="load-error">無法載入館藏索引，請確認網路連線。<button class="solid">重試</button></div>'
 stage.querySelector('button').onclick=()=>location.reload()
})
