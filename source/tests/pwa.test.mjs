import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const root=new URL('../public/',import.meta.url)
test('安裝設定使用專案相對路徑和適合大小的 PNG 校徽',async()=>{
 const m=JSON.parse(await readFile(new URL('manifest.webmanifest',root),'utf8'))
 assert.equal(m.id,'./')
 assert.equal(m.scope,'./')
 assert.equal(m.start_url,'./index.html')
 assert.equal(m.display,'standalone')
 for(const size of [192,512])assert(m.icons.some(icon=>icon.sizes===size+'x'+size&&icon.purpose==='any'))
 assert(m.icons.some(icon=>icon.purpose==='maskable'))
 for(const icon of m.icons){
   const path=new URL(icon.src,root)
   assert(fileURLToPath(path).startsWith(fileURLToPath(root)))
   const png=await readFile(path)
   assert.equal(png.toString('ascii',1,4),'PNG')
   assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes)
 }
})
