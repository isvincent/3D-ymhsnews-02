let promptEvent
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone
const ready = () => document.getElementById('install')
function label(){
 const button=ready()
 if(button)button.textContent=standalone()?'已加入主畫面':promptEvent?'安裝典藏室':'加入主畫面'
}
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault()
  promptEvent=e
  label()
})
window.addEventListener('appinstalled',()=>{
  promptEvent=null
  label()
})
export function installHelp(){
 const button=ready()
 label()
 button.onclick=async()=>{
   if(promptEvent&&!standalone()){
     const event=promptEvent
     promptEvent=null
     await event.prompt()
     await event.userChoice
     label()
   }else{
     const instructions=document.getElementById('instructions')
     instructions.hidden=!instructions.hidden
     button.setAttribute('aria-expanded',String(!instructions.hidden))
     if(!instructions.hidden)instructions.scrollIntoView({block:'nearest'})
   }
 }
}
export function connectivity(fromCache=false){
  const offline=fromCache || !navigator.onLine
  document.body.classList.toggle('offline',offline)
  document.getElementById('offline').hidden=!offline
}
connectivity()
window.addEventListener('online',()=>connectivity())
window.addEventListener('offline',()=>connectivity())

if(import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext){
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
   .then(registration=>{
     document.addEventListener('visibilitychange',()=>{
       if(document.visibilityState==='visible'&&navigator.onLine) registration.update().catch(()=>{})
     })
   }).catch(err=>console.warn('無法啟用離線典藏',err))
}
