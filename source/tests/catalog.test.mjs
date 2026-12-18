import test from 'node:test'
import assert from 'node:assert/strict'
import {parseEntry,organize} from '../catalog.mjs'
import {readFile} from 'node:fs/promises'

test('檔名格式',()=>{
 for(const name of ['2021.01.08_校園_新聞.pdf','2021.1.8校園_新聞.pdf','20210108_校園_新聞.png','2021-01-08_校園_新聞.PDF']){
   const item=parseEntry({year:2021,name,id:'sample'})
   assert.equal(item.stamp,'2021.01.08')
   assert.equal(item.title,'校園 新聞')
 }
})
test('實際館藏每筆有獨立檔案，日期有效且倒序排列',async()=>{
 const data=JSON.parse(await readFile(new URL('../public/archive.json',import.meta.url)))
 const {files}=organize(data)
 assert.ok(files.length>=341)
 assert.equal(new Set(files.map(f=>f.id)).size,files.length)
 files.forEach(({year,stamp,title},i)=>{
  assert.ok(title);assert.ok(data.years.includes(year))
  if(i)assert.ok(files[i-1].stamp>=stamp)
 })
})
test('即使中間有空年份也能安排抽屜，逐年保留十年',()=>{
 for(let end=2026;end<2100;end++){
  const {pages}=organize({years:[2009,end],files:[]},2026)
  assert.ok(pages.every(p=>p.length<=18))
  assert.deepEqual(pages.at(-1),Array.from({length:10},(_,i)=>end+1+i))
  assert.deepEqual(pages.flat(),Array.from({length:end-2009+11},(_,i)=>2009+i))
 }
})
