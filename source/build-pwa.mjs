import {createHash} from 'node:crypto'
import {readFile,writeFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'
export async function buildPwa(dir){
  const files = (await readdir(dir,{recursive:true,withFileTypes:true}))
    .filter(entry=>entry.isFile() && entry.name!=='sw.js' && !entry.name.endsWith('.tmp'))
    .map(entry=>join(entry.parentPath,entry.name).slice(dir.length+1).replaceAll('\\','/')).sort()
  const template=await readFile(new URL('./sw.template.js',import.meta.url),'utf8')
  const hash=createHash('sha256').update(template)
  for(const name of files)hash.update(name).update(await readFile(join(dir,name)))
  const sw=template.replace('__APP_SHELL__',JSON.stringify(files)).replace('__BUILD_ID__',hash.digest('hex').slice(0,16))
  await writeFile(join(dir,'sw.js'),sw)
}
