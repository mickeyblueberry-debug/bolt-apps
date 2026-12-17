import {readFileSync as read, writeFileSync as save} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const path=(file)=>pathToFileURL(resolve(process.argv[2]||'..','toolkit/lib',file)).href
const {readPack}=await import(path('pack.mjs'))
const {parseYaml}=await import(path('yamlsubset.mjs'))
const file='return-desk.boltpack'
const parsed=readPack(file)
assert.ok(parsed.ok)
const code=parsed.files.get('utilities/kitback.yaml')
function unpack(n) {
  if(n.t==='s')return n.v
  if(n.t==='l')return n.items.map(unpack)
  return Object.fromEntries(n.entries.map(({key,value})=>[key,unpack(value)]))
}
const ops=unpack(parseYaml(code.toString())).transform.pipe
function run(s,ops){
  for(const step of ops){
    if(step.replace){
      const {from,to,flags}=step.replace
      s=s.replace(new RegExp(from,flags),to)
    }else if(step.split) s=s.split(step.split).join('\n')
    else throw Error('Unexpected operation')
  }
  return s
}
const tests=parsed.meta.listing.tests
console.log('Verified signature and archive content with official readPack')
console.log('SHA256',createHash('sha256').update(read(file)).digest('hex'))
for(const t of tests) assert.equal(run(t.input,ops),t.expect,t.name)
console.log(tests.length,'manifest tests passed using an independent JS runner')
const verdict=(a,b)=>a===b?'OK':a>b?'MISSING '+(a-b):'EXTRA '+(b-a)
let count=0
for(let a=0;a<10;a++)for(let b=0;b<10;b++)for(const delim of ['\t','|',' | '])for(const nl of ['↵','\n','\r\n','\r']){
  let row=['USB-C',a,b].join(delim)
  const output='USB-C  /  '+verdict(a,b)
  assert.equal(run(row+nl+'Clip|2|2'+nl+row,ops),output+'\nClip  /  OK\n'+output)
  count++
}
console.log(count,'cross-checks passed for all count pairs and 12 paste formats')
for(const x of ['9|11','22|1','-1|0','|1','1|','0|0|1','1|2~','1|2:12','3| 4?|5','3.0|4','0|NaN','0|1~X','0|1↵↵C|2|2']){
  assert.ok(run('A|1|1\nB|'+x+'\nC|1|1',ops).startsWith('STOP'))
}
console.log('13 malformed batches rejected')
if(process.argv.includes('--preview')) {
 const raw=read('preview-template.html','utf8')
 save('Return-Desk.html',raw.replace('/*RULES*/','const ops='+JSON.stringify(ops)+'\n'+run.toString()))
}
