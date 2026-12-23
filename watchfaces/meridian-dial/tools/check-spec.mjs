import assert from 'node:assert/strict'
import sharp from 'sharp'
import { zones,hitImage,installShortcuts } from '../watchface/shortcuts.mjs'
import { clock, separators, distance, fields, fonts, levels, goalPercent, metrics, sleepTime, batterySlot, batteryState } from '../watchface/layout.mjs'
import { copy,localeFor,weekday,dateLabel,stressLabel,minutesLabel,distanceLabel } from '../watchface/locale.mjs'

const root=new URL('../',import.meta.url),dir='assets/t-rex-3/'
const png=path=>sharp(decodeURIComponent(new URL(path,root).pathname))
async function size(path,w,h){
  const meta=await png(path).metadata()
  assert.deepEqual([meta.width,meta.height],[w,h],path)
}
for(const [name,w] of [['preview.png',480],['preview-360.png',360],[dir+'preview_en.png',324],[dir+'bg.png',480]])await size(name,w,w)
for(const [name,w] of [['preview-en.png',480],['preview-en-360.png',360],[dir+'preview_sc.png',324],[dir+'bg_en.png',480]])await size(name,w,w)
assert.deepEqual([0,1,2,5,undefined].map(localeFor),['zh','zh','en','en','en'])
assert.deepEqual([1,7,0].map(d=>weekday(d,'en')),['Mon','Sun','--'])
assert.deepEqual([dateLabel('en',9,30),dateLabel('zh',2,8),dateLabel('en',0,1)],['Sep 30','02月08日','--'])
assert.deepEqual([0,39,40,60,80].map(v=>stressLabel('en',v)),copy.en.stress)
assert.deepEqual([distanceLabel('en',false),distanceLabel('en',true),distanceLabel('zh',true)],['km','mi','英里'])
assert.deepEqual([minutesLabel('en','35'),minutesLabel('en','1440'),minutesLabel('en','--')],['35 min','1440m','--'])
for(const [key,label] of [['burnTime',minutesLabel('en','999')],['burnTime',minutesLabel('en','1440')],['stressLabel','Moderate'],['date',dateLabel('en',9,30)]]){
  const [,,,w,z]=fields.find(f=>f[0]===key)
  const {width}=await sharp({text:{text:label,font:`Arial Bold ${z}`,dpi:72}}).metadata()
  assert.ok(width<=w,`${label}: ${width}px > ${w}px`)
}
assert.ok(!/\p{Script=Han}/u.test(JSON.stringify(copy.en)))
assert.notDeepEqual(await png(dir+'preview_en.png').raw().toBuffer(),await png(dir+'preview_sc.png').raw().toBuffer())
const targets={
  STEP:['goal','steps'], WEATHER:['weather','temp','low','high','wind','uv','humidity'],
  SLEEP:['sleepTime','sleep'], FAT_BURNING:['burnTime'], SUN_AND_MOON:['rise','set'],
  CALENDAR:['week','date'], DISTANCE:['distanceUnit','distance'], CAL:['cal'],
  BIO_CHARGE:['charge'], PRESSURE:['stress','stressLabel'], HR:['hr','min','max','rhr'], BATTERY:['battery']
}
const tapAt=(x,y)=>zones.find(([,,a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)?.[1]
for(const [dest,keys] of Object.entries(targets))for(const key of keys){
  const icon=levels.find(l=>l[0]===key)
  const point=fields.find(f=>f[0]===key)?.slice(1,3)??metrics.find(m=>m[0]===key)?.slice(2,4)??(icon&&[icon[2]+icon[4]/2,icon[3]+icon[5]/2])
  assert.ok(point,key)
  assert.equal(tapAt(...point),dest,key)
}
for(const [x,y,dest] of [[190,29,'STEP'],[184,443,'BATTERY'],[70,217,'ALARM'],[266,240,'ALARM'],[150,145,'FAT_BURNING']])
  assert.equal(tapAt(x,y),dest)
assert.ok(!fields.some(([key])=>key==='period'))
assert.deepEqual(clock.map(([k,,y,g])=>[k,y,g]),['hour','minute','second'].map(k=>[k,clock[0][2],'time']))
assert.equal(separators.length,2)
for(const [i,[x,y]] of separators.entries()){
  assert.ok(clock[i][1]+2*fonts.time[0]<=x && x+14<=clock[i+1][1])
  assert.equal(tapAt(x+7,y+32),'ALARM')
}
assert.equal(tapAt(clock[2][1]+2*fonts.time[0]-1,224),'ALARM')
const pressed=[],opened=[],messages=[]
const router={checkSystemApp:()=>true,launchApp:o=>opened.push(o)}
const ui={show_level:{ONLY_NORMAL:1},widget:{IMG_CLICK:1,BUTTON:2},data_type:{},
  createWidget:(kind,props)=>pressed.push([kind,props])}
zones.forEach(([kind,target],i)=>{
  if(kind==='app')router['SYSTEM_APP_'+target]=i+1
  else if(target!=='BIO_CHARGE')ui.data_type[target]=i
})
let lang='zh'
installShortcuts(ui,router,m=>messages.push(m),()=>lang)
for(const [i,[kind,target,x,y,w,h]] of zones.entries()){
  for(const [,,a,b,c,d] of zones.slice(0,i))
    assert.ok(x+w<=a||a+c<=x||y+h<=b||b+d<=y,'overlapping zones: '+target)
  for(const [cy,r] of [[30,21],[439,32]])
    assert.ok(Math.hypot(Math.max(x-240,240-x-w,0),Math.max(y-cy,cy-y-h,0))>=r,'system overlay: '+target)
  const [widget,p]=pressed[i],src=hitImage(w,h)
  assert.deepEqual([p.x,p.y,p.w,p.h,p.show_level],[x,y,w,h,1])
  await size(dir+src,w,h)
  assert.ok((await png(dir+src).extractChannel('alpha').raw().toBuffer()).every(v=>v===0))
  if(kind==='data'&&target!=='BIO_CHARGE')assert.deepEqual([widget,p.src,p.type],[1,src,ui.data_type[target]])
  else {
    assert.deepEqual([widget,p.normal_src,p.press_src],[2,src,src])
    p.click_func()
    if(kind==='app')assert.deepEqual(opened.pop(),{appId:router['SYSTEM_APP_'+target],native:true})
    else assert.ok(messages.pop().content)
  }
}
router.checkSystemApp=()=>false
lang='en'
pressed[zones.findIndex(z=>z[0]==='app')][1].click_func()
assert.equal(messages.pop().content,copy.en.unsupported);assert.equal(opened.length,0)
for(const [g,,, ,w,h,n] of levels)for(let i=0;i<n;i++)await size(`${dir}${g}_${i}.png`,w,h)
for(const [g,[w,h]] of Object.entries(fonts))for(let i=0;i<10;i++)await size(`${dir}${g}_${i}.png`,w,h)
const extremes={temp:'-100c',low:'-100d',high:'100d',wind:'12级',rise:'23:59',set:'23:59',
  uv:'15',humidity:'100%',steps:'99999',cal:'9999',charge:'100',stress:'100',hr:'250'}
for(const [key,,,,g,,w] of metrics){
  for(const str of [extremes[key],'?']){
    let width=0
    for(const c of str){
      const k=({'-':'neg',d:'deg','%':'pct',':':'colon','?':'invalid','级':'grade'})[c]||c
      width+=(await png(`${dir}${g}_${k}.png`).metadata()).width
    }
    assert.ok(width<=w,`${key}: ${str} needs ${width}px; available ${w}px`)
  }
}
for(const [m,imperial,out] of [[0,false,'0.00'],[9995,false,'10.0'],[99950,false,'100'],[1609.344,true,'1.00'],[-1,false,'--'],[undefined,false,'--']])
  assert.equal(distance(m,imperial),out)
for(const [s,t,out] of [[0,8000,'0%'],[8670,8000,'108%'],[9000,0,'--'],[undefined,8000,'--'],[99999,1,'999%+']])assert.equal(goalPercent(s,t),out)
const active=fields.concat(metrics,levels).map(([k])=>k)
for(const key of ['goal','sleep','sleepTime','burnTime','rhr','week','date','battery'])assert.ok(active.includes(key))
for(const key of ['city','lunar','moon','branch','vo2','spo2','alt','pressure'])assert.ok(!active.includes(key))
for(const [v,out] of [[452,'7h32'],[601,'10h01'],[1440,'24h00'],[0,'--'],[undefined,'--']])assert.equal(sleepTime(v),out)
assert.deepEqual([1,7,0].map(d=>weekday(d,'zh')),['周一','周日','--'])
for(const [pct,width] of [[0,0],[1,1],[25,10],[50,20],[75,30],[100,40]])
  assert.deepEqual(batteryState(pct),{text:pct+'%',width})
for(const v of [-1,101,undefined,NaN])assert.deepEqual(batteryState(v),{text:'--',width:0})
const {x:left,y:top,w:width,h:height}=batterySlot
const fill=await png('preview.png').extract({left,top,width,height}).removeAlpha().raw().toBuffer()
for(let i=0;i<width*height;i++)assert.equal(fill.readUIntBE(i*3,3),i%width<30?0xffc152:0x232a28)
for(const image of [dir+'bg.png',dir+'bg_en.png','preview.png','preview-en.png']){
  const pixels=await png(image).removeAlpha().raw().toBuffer()
  for(const [x,y] of [[240,30],[240,86],[225,174],[333,220],[245,278],[241,291],[240,438]])
    assert.equal(pixels.readUIntBE((480*y+x)*3,3),0,`${image}: background must stay black`)
}
async function countLit(path,validate){
  const {data,info}=await png(path).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  let count=0
  for(let p=0;p<data.length;p+=4)if(data[p+3]&&(data[p]||data[p+1]||data[p+2])){
    count++;if(validate)validate((p/4)%info.width,Math.floor(p/4/info.width))
  }
  return count
}
for(const file of ['preview.png','preview-en.png'])await countLit(file,(x,y)=>assert.ok(Math.hypot(x-239.5,y-239.5)<238.8,'outside safe circle'))
for(const [,x,y,g] of clock.slice(0,2))assert.ok(x>=0&&y>=0&&x+2*fonts[g][0]<=480&&y+fonts[g][1]<=480)
const lit=await Promise.all(Array.from({length:10},(_,i)=>countLit(`${dir}time_${i}.png`)))
const sep=await countLit(dir+'separator.png')
let worst=0
for(let h=0;h<24;h++)for(let m=0;m<60;m++)
  worst=Math.max(worst,sep+lit[Math.floor(h/10)]+lit[h%10]+lit[Math.floor(m/10)]+lit[m%10])
const area=worst/(Math.PI*240**2)
assert.ok(area<0.1)
console.log(`尺寸、图集、字段宽度与格式、圆屏边缘通过；最坏息屏亮点 ${(area*100).toFixed(2)}%。`)
