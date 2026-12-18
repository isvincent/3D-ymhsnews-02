export function parseEntry({year,name,id}) {
  const ext = name.split('.').pop().toLowerCase()
  const base = name.replace(/\.(pdf|png|jpe?g)$/i,'')
  const date = base.match(/^(\d{4})[.\/-](\d\d?)[.\/-](\d\d?)/) || base.match(/^(\d{4})(\d\d)(\d\d)/)
  const title = base.slice(date?.[0].length || 0).replace(/_/g,' ').trim() || base
  const stamp = date ? date.slice(1).map(n=>n.padStart(2,'0')).join('.') : String(year)
  return {year,stamp,title,id,ext}
}
export function organize(data,now=new Date().getFullYear()) {
  const files=data.files.map(parseEntry).sort((a,b)=>b.stamp.localeCompare(a.stamp))
  const end=Math.max(...data.years,now),start=Math.min(...data.years)
  const years=Array.from({length:end-start+1},(_,i)=>start+i)
  const pages=[]
  const size=Math.ceil(years.length/Math.ceil(years.length/18))
  for(let i=0;i<years.length;i+=size) pages.push(years.slice(i,i+size))
  pages.push(Array.from({length:10},(_,i)=>end+1+i))
  return {files,pages,end}
}
