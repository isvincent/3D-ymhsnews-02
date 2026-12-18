import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {sync} from './sync.mjs'

const host='127.0.0.1',port=Number(process.env.PORT || 4186)
const url='http://'+host+':'+port+'/'
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',woff:'font/woff',woff2:'font/woff2',jpg:'image/jpeg',json:'application/json; charset=utf-8'}
Object.assign(mime,{webmanifest:'application/manifest+json',png:'image/png'})
let job,last=0
function refresh(){
 if(!job||Date.now()-last>=900000){
   last=Date.now()
   job=sync().catch(err=>{console.warn('沿用原索引',err.message);return null})
 }
 return job
}
function launch(){
 console.log('楊梅高中新聞典藏室　'+url)
 if(process.argv.includes('--open')&&process.platform==='win32'){
  execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true})
 }
}
const server=createServer(async(req,res)=>{
 try{
   const path=decodeURIComponent(new URL(req.url,url).pathname)
   res.setHeader('Cache-Control','no-cache')
   res.setHeader('X-Content-Type-Options','nosniff')
   if(path==='/api/archive'){
     const data=await refresh()
     res.writeHead(data?200:503,{'Content-Type':mime.json});res.end(JSON.stringify(data));return
   }
   const file=path==='/'?'/index.html':path
   if(!/^\/(index\.html|archive\.json|sw\.js|manifest\.webmanifest|icons\/[\w-]+\.png|assets\/[\w校徽.-]+\.(?:js|css|woff2?|jpg))$/.test(file)){
    res.writeHead(404).end();return
   }
   const folder=file==='/archive.json'?'public':'dist'
   const bytes=await readFile(new URL(folder+file,import.meta.url))
   res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]})
   res.end(file==='/index.html'?bytes.toString().replace('<html lang=','<html data-local="true" lang='):bytes)
 }catch{res.writeHead(404).end()}
})
server.on('error',async err=>{
 if(err.code==='EADDRINUSE'){
  try{
   const page=await (await fetch(url,{signal:AbortSignal.timeout(2500)})).text()
   if(page.includes('<title>楊梅高中新聞典藏室</title>')){launch();return}
  }catch{}
 }
 console.error(err.message);process.exitCode=1
})
server.listen(port,host,launch)
