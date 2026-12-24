import assert from 'node:assert/strict'
import sharp from 'sharp'
import { hands, fields, weather, temperatures, tempCenter, tempGap, tildeWidth, batterySlot, batteryFill, dateLabel, metric, range, localeFor, weatherSeries, reading } from '../watchface/layout.mjs'

const asset='assets/t-rex-3/'
async function size(path,w,h){
  const meta=await sharp(path).metadata()
  assert.deepEqual([meta.width,meta.height],[w,h],path)
}
for(const [path,px] of [['preview.png',480],['preview-hd.png',1440],['preview-360.png',360],[asset+'preview_en.png',324],[asset+'bg.png',480]])
  await size(path,px,px)
for(const [path,px] of [['preview-en.png',480],['preview-en-hd.png',1440],['preview-en-360.png',360],[asset+'preview_sc.png',324]])await size(path,px,px)
assert.deepEqual([0,1,2,undefined].map(localeFor),['zh','en','en','en'])
for(const lang of ['en','zh'])for(let i=0;i<29;i++){
  const path=asset+weatherSeries(lang)+'_'+i+'.png'
  await size(path,weather.w,weather.h)
  const {data,info}=await sharp(path).extract({left:0,top:27,width:weather.w,height:26}).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  for(let y=0;y<info.height;y++)for(const x of [0,weather.w-1])assert(data[(y*info.width+x)*4+3]<8,path+' label touches edge')
}
for(let i=0;i<10;i++){
  await size(asset+`clock_${i}.png`,17,40)
  await size(asset+`temp_${i}.png`,10,22)
}
await size(asset+'temp_invalid.png',17,22)
let idleBound=0
for(const hand of hands){
  const {name,w,h,pivot}=hand
  assert.equal(w%2,1)
  await size(asset+name+'.png',w,h)
  assert(Math.hypot((w-1)/2,Math.max(pivot,h-pivot))<238)
  if(name==='second')continue
  await size(asset+'idle_'+name+'.png',w,h)
  // Rotating can soften an edge by a pixel. Bound the entire tile, not just its lit pixels.
  idleBound+=(w+4)*(h+4)
}
assert(idleBound<0.1*Math.PI*240**2)
assert.deepEqual([metric(99999,99999),metric(0,9999),metric(100,100),metric(undefined,100),metric(-1,100)],
  ['99999','0','100','--','--'])
assert.equal(metric(10000,9999),'--')
assert.equal(range([0,null,250,50,251]),'50-250')
assert.equal(range([]),'--')
assert.equal(dateLabel(2,8,7),'02月08日 | 星期日')
assert.equal(dateLabel(2,8,7,'en'),'Feb 8 | Sun')
assert.deepEqual([0,50,100,undefined].map(batteryFill),[0,9,batterySlot.w,0])
await size(asset+'degree.png',8,22)
const [,low,high]=temperatures
assert.equal(low[4],'RIGHT');assert.equal(high[4],'LEFT')
assert.equal(tempCenter-tildeWidth/2-low[1]-low[3],tempGap)
assert.equal(high[1]-tempCenter-tildeWidth/2,tempGap)
for(const t of [low,high])assert(t[3]>=7+3*10+8,'space for -108°')
for(const [k,[x,y,w,z]] of Object.entries(fields)){
  assert(Math.hypot(Math.abs(x-240)+w/2,Math.abs(y-240)+(z+9)/2)<238,k)
}
// Measure representative long labels independently of their layout boxes.
for(const lang of ['zh','en'])for(const [k,value] of Object.entries({heart:reading(lang,'heart',250),steps:reading(lang,'steps',99999),range:'100-250',cal:reading(lang,'cal',9999),
  battery:'100%',date:dateLabel(12,31,4,lang)})){
  const [,,w,z]=fields[k]
  const buf=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="60"><text x="8" y="40" font-family="Arial, PingFang SC, sans-serif" font-weight="600" font-size="${z}" fill="white">${value}</text></svg>`)
  const {info}=await sharp(buf).trim().png().toBuffer({resolveWithObject:true})
  assert(info.width<=w,`${k}: ${info.width} > ${w}`)
}
console.log(`素材、长读数、空值和指针通过；息屏两针任意角度的亮点上界 ${(100*idleBound/(Math.PI*240**2)).toFixed(2)}%。`)
