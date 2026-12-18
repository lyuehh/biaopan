import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import sharp from 'sharp'
import { moonCount,formatDistance } from '../watchface/spec.mjs'
import { conditionBox } from '../watchface/layout.mjs'
import { shortcuts,hitImage,installShortcuts } from '../watchface/shortcuts.mjs'

const dir=fileURLToPath(new URL('../assets/t-rex-3/',import.meta.url))
async function size(file,w,h){
  const meta=await sharp(join(dir,file)).metadata()
  assert.deepEqual([meta.width,meta.height],[w,h],file)
}
for(let i=0;i<29;i++)await size(`weather_${i}.png`,conditionBox.w,conditionBox.h)
for(let i=0;i<moonCount;i++)await size(`moon_${i}.png`,32,32)
await size('preview_en.png',324,324)
await size('../../preview.png',480,480)
const widgets=[], opened=[], messages=[]
const dataTypes=Object.fromEntries(shortcuts.filter(s=>s[0]==='data'&&s[1]!=='BIO_CHARGE').map((s,i)=>[s[1],i]))
const router={checkSystemApp:()=>true,launchApp:options=>opened.push(options)}
shortcuts.filter(s=>s[0]==='app').forEach((s,i)=>{router['SYSTEM_APP_'+s[1]]=100+i})
installShortcuts({data_type:dataTypes,widget:{BUTTON:1,IMG_CLICK:2},show_level:{ONLY_NORMAL:1},
  createWidget:(kind,props)=>widgets.push([kind,props])},router,msg=>messages.push(msg))
for(const [i,[kind,target,x,y,w,h]] of shortcuts.entries()){
  await size(hitImage(w,h),w,h)
  assert.ok(x>=0 && y>=0 && x+w<=480 && y+h<=480)
  for(const [, ,a,b,c,d] of shortcuts.slice(0,i))assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y,'overlap: '+target)
  const [widget,p]=widgets[i]
  assert.equal(p.show_level,1)
  if(kind==='app'){
    p.click_func()
    assert.deepEqual(opened.pop(),{appId:router['SYSTEM_APP_'+target],native:true})
  }else if(target==='BIO_CHARGE'){
    p.click_func()
    assert.ok(messages.pop().content)
  }else{
    assert.equal(widget,2);assert.equal(p.type,dataTypes[target])
  }
}
for(const [meters,result] of [[0,'0.00km'],[5300,'5.30km'],[9994,'9.99km'],[9999,'10.0km'],[99960,'100km'],[-1,'--']]){
  assert.equal(formatDistance(meters),result)
}
assert.equal(formatDistance(1609.344,true),'1.00mi')

const preview=await sharp(join(dir,'../../preview.png')).flatten({background:'#000'}).removeAlpha().raw().toBuffer()
for(let y=0;y<480;y++)for(let x=0;x<480;x++){
  const outside=Math.hypot(x+.5-240,y+.5-240)>238
  const status=Math.hypot(x+.5-240,y+.5-30)<21
  const voice=Math.hypot(x+.5-240,y+.5-439)<32
  if(outside||status||voice){
    const p=(480*y+x)*3
    assert.ok(!(preview[p]||preview[p+1]||preview[p+2]),`reserved pixel ${x},${y}`)
  }
}
async function lit(file){
  const pixels=await sharp(join(dir,file)).ensureAlpha().raw().toBuffer()
  let count=0
  for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]&&(pixels[i]||pixels[i+1]||pixels[i+2]))count++
  return count
}
const counts=await Promise.all(Array.from({length:10},(_,i)=>lit(`time_${i}.png`)))
const colon=await lit('colon.png')
let worst=0
for(let h=0;h<24;h++)for(let m=0;m<60;m++){
  worst=Math.max(worst,colon+counts[Math.floor(h/10)]+counts[h%10]+counts[Math.floor(m/10)]+counts[m%10])
}
const percent=100*worst/(Math.PI*240**2)
assert.ok(percent<=10)
console.log(`AOD: ${worst} lit pixels, ${percent.toFixed(2)}% of circular screen (maximum over 1440 times).`)
