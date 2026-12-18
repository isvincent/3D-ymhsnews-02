import {sync} from './sync.mjs'
import {buildPwa} from './build-pwa.mjs'
import {resolve} from 'node:path'
let last=0,job
function endpoint(server){
  server.middlewares.use('/api/archive',async(req,res)=>{
    res.setHeader('Content-Type','application/json')
    res.setHeader('Cache-Control','no-store')
    if(!job || Date.now()-last>900000){
      last=Date.now()
      job=sync().catch(error=>{console.warn(error.message);return null})
    }
    const data=await job
    res.statusCode=data?200:503
    res.end(JSON.stringify(data))
  })
}
export default {base:'./',plugins:[
  {name:'ymhs',configureServer:endpoint,configurePreviewServer:endpoint},
  {name:'ymhs-offline',apply:'build',async writeBundle({dir}){await buildPwa(resolve(dir))}}
]}
