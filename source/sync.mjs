import { readFile,writeFile,rename } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
const root='13BCUSDr706Oahv922mA8EaUQfSoAPxsb'
const folderType='application/vnd.google-apps.folder'
const snapshot=new URL('./public/archive.json',import.meta.url)
async function get(url) {
  const res=await fetch(url,{signal:AbortSignal.timeout(14000)})
  if(!res.ok) throw Error('Drive HTTP '+res.status)
  return res
}
async function list(id) {
  if(!/^[\w-]+$/.test(id)) throw Error('Invalid Drive ID')
  if(process.env.DRIVE_API_KEY) {
    let token='',rows=[]
    do {
      const params=new URLSearchParams({key:process.env.DRIVE_API_KEY,q:"'"+id+"' in parents and trashed=false",fields:"nextPageToken,files(id,name,mimeType)",pageSize:"1000",pageToken:token})
      const batch=await (await get('https://www.googleapis.com/drive/v3/files?'+params)).json()
      rows.push(...batch.files)
      token=batch.nextPageToken
    }while(token)
    return rows
  }
  // Public Drive pages include a quoted JSON array. Never execute remote scripts.
  const html=await (await get('https://drive.google.com/drive/folders/'+id)).text()
  const raw=html.match(/_DRIVE_ivd'\]\s*=\s*'((?:\\.|[^'\\])*)'/)?.[1]
  if(!raw) throw Error('Drive listing unavailable')
  const data=JSON.parse(JSON.parse('"'+raw.replace(/\\x([\da-f]{2})/gi,'\\u00$1').replace(/\\'/g,"'")+'"'))
  if(data[1]||data[0]?.length>=50) console.warn('Possible paginated folder '+id+'. Set DRIVE_API_KEY for complete listing.')
  return (data[0]||[]).map(row=>({id:row[0],name:row[2],mimeType:row[3]}))
}
export async function sync() {
  const old=JSON.parse(await readFile(snapshot,'utf8'))
  const folders=(await list(root)).filter(f=>f.mimeType===folderType&&/^\d{4}年?$/.test(f.name))
  const years=[...new Set([...old.years,...folders.map(f=>parseInt(f.name))])].sort()
  if(!folders.length)throw Error('Missing year folders')
  const files=new Map(old.files.map(file=>[file.id,file]))
  for(let i=0;i<folders.length;i+=4){
    await Promise.all(folders.slice(i,i+4).map(async folder=>{
      const year=parseInt(folder.name)
      for(const {id,name,mimeType} of await list(folder.id)){
        if(/^(application\/pdf|image\/(png|jpeg))$/.test(mimeType)&&/^[\w-]+$/.test(id))
          files.set(id,{id,year,name})
      }
    }))
  }
  const result={years,files:[...files.values()]}
  if(JSON.stringify(result)!==JSON.stringify(old)){
    const temp=new URL('archive.tmp',snapshot)
    await writeFile(temp,JSON.stringify(result,null,1))
    await rename(temp,snapshot)
  }
  return result
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const data=await sync()
  console.log(data.years.length+' 年，'+data.files.length+' 份剪輯')
}
