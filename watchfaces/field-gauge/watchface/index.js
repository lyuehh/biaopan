import * as ui from '@zos/ui'
import * as sensor from '@zos/sensor'
import * as router from '@zos/router'
import { showToast } from '@zos/interaction'
import { installShortcuts } from './shortcuts.mjs'
import { getScene, SCENE_AOD } from '@zos/app'
import { getDistanceUnit, DISTANCE_UNIT_IMPERIAL, getTemperatureUnit, TEMPERATURE_UNIT_FAHRENHEIT } from '@zos/settings'
import { clockOrigin, digitsName, moonCount, formatDistance } from './spec.mjs'
import { fields, weatherFields, conditionBox, batteryParts } from './layout.mjs'

const normal = ui.show_level.ONLY_NORMAL
const aod = ui.show_level.ONLY_AOD
const dash = '--'
const attempt = fn => { try { return fn() } catch (_) { return undefined } }
const valid = n => typeof n === 'number' && Number.isFinite(n)
const num = (n,min=0,max=999999) => valid(n) && n>=min && n<=max ? String(Math.round(n)) : dash
const pad = n => n<10 ? '0'+n : String(n)
function yearDay(year,month,date) {
  const leap=year%4===0 && (year%100!==0 || year%400===0)
  const offset=[0,31,59,90,120,151,181,212,243,273,304,334][month-1]
  return [String(offset+date+(leap && month>2?1:0)),leap?'366':'365']
}
const digits = p => [0,1,2,3,4,5,6,7,8,9].map(n=>digitsName(p,n))
const img = (src,x,y,level=normal) => ui.createWidget(ui.widget.IMG,{src,x,y,show_level:level})
const optionalSensors = ['Barometer','Distance','Calorie','Step','FatBurning','HeartRate','Sleep','Stress','Battery']

function clock(level,seconds) {
  const numbers=digits('time'), {x,y}=clockOrigin
  const p={}
  for(const [key,left,font] of [['hour',x,numbers],['minute',x+95,numbers],...(seconds?[['second',x+190,digits('second')]]:[])]) {
    p[key+'_startX']=left; p[key+'_startY']=y; p[key+'_array']=font
    p[key+'_zero']=1; p[key+'_space']=0; p[key+'_align']=ui.align.LEFT; p[key+'_follow']=0
  }
  ui.createWidget(ui.widget.IMG_TIME,{...p,show_level:level})
  img('colon.png',x+79,y,level)
  if(seconds) img('colon.png',x+174,y,level)
}

WatchFace({
  build() {
    clock(aod,false)
    img('bg.png',0,0)
    clock(normal,true)
    const views={}, cache={}, devices={}
    let interval=null, visible=false
    const time=new sensor.Time()
    for(const [k,cx,cy,w,size,color] of fields) {
      const h=size+10
      views[k]=ui.createWidget(ui.widget.TEXT,{x:Math.round(cx-w/2),y:Math.round(cy-h/2),w,h,
        text:dash,text_size:size,color:color?parseInt(color.slice(1),16):0xf2f2f2,
        align_h:ui.align.CENTER_H,align_v:ui.align.CENTER_V,show_level:normal})
    }
    for(const [,type,cx,cy,w,format] of weatherFields) {
      if(typeof ui.data_type[type]==='number') {
        const unit = format==='degree'?'degree.png':format==='temperature'?
          (attempt(getTemperatureUnit)===TEMPERATURE_UNIT_FAHRENHEIT?'degree_f.png':'degree_c.png'):undefined
        ui.createWidget(ui.widget.TEXT_IMG,{x:cx-Math.floor(w/2),y:cy-14,w,h:29,
          type:ui.data_type[type],font_array:digits(format&&format!=='temperature'?'font_compact':'font_data'),h_space:0,
          ...(unit?{unit_sc:unit,unit_tc:unit,unit_en:unit,imperial_unit_sc:unit,imperial_unit_tc:unit,imperial_unit_en:unit}:{}),
          ...(format==='time'?{dot_image:'colon_small.png'}:{}),
          invalid_image:'data_invalid.png',negative_image:'negative.png',align_h:ui.align.CENTER_H,show_level:normal})
      } else img('data_invalid.png',cx-11,cy-14)
    }
    const icons=Array.from({length:29},(_,i)=>digitsName('weather',i))
    if(typeof ui.data_type.WEATHER==='number') {
      ui.createWidget(ui.widget.IMG_LEVEL,{...conditionBox,image_array:icons,image_length:icons.length,
        type:ui.data_type.WEATHER,show_level:normal})
    } else img('weather_25.png',conditionBox.x,conditionBox.y)
    ui.createWidget(ui.widget.IMG_LEVEL,{x:66,y:354,w:32,h:32,type:ui.data_type.MOON,
      image_array:Array.from({length:moonCount},(_,i)=>digitsName('moon',i)),image_length:moonCount,show_level:normal})
    const footer=Array.from({length:5},()=>{
      const slot=img('data_invalid.png',240,378)
      slot.setProperty(ui.prop.VISIBLE,false)
      return slot
    })
    const update=(k,value)=>{
      if(cache[k]!==value){ views[k].setProperty(ui.prop.TEXT,value); cache[k]=value }
    }
    const read=(name,method)=>attempt(()=>devices[name][method]())
    function refresh(){
      if(!visible) return
      const day=time.getDay()
      update('weekday',['MON','TUE','WED','THU','FRI','SAT','SUN'][day-1]||dash)
      const year=time.getFullYear(),month=time.getMonth(),date=time.getDate()
      update('date',`${year}/${pad(month)}/${pad(date)}`)
      const [ordinal,total]=yearDay(year,month,date)
      update('yearDay',ordinal); update('yearTotal',total)
      update('format',time.getHourFormat()===sensor.TIME_HOUR_FORMAT_12?(time.getHours()<12?'AM':'PM'):'24H')
      const suffix=(n,unit,min,max)=>{const s=num(n,min,max); return s===dash?s:s+unit}
      update('alt',suffix(read('Barometer','getAltitude'),'m',-500,10000))
      update('pressure',suffix(read('Barometer','getAirPressure'),'hPa',250,1100))
      const distance=read('Distance','getCurrent'), hard=read('FatBurning','getCurrent')
      update('distance',formatDistance(distance,attempt(getDistanceUnit)===DISTANCE_UNIT_IMPERIAL))
      update('hard',valid(hard)&&hard>=0?(Math.round(hard/6)/10)+'h':dash)
      const steps=read('Step','getCurrent'),goal=read('Step','getTarget')
      update('steps',num(steps,0,99999))
      update('stepGoal',valid(steps)&&steps>=0&&valid(goal)&&goal>0?Math.floor(steps*100/goal)+'%':dash)
      for(const [k,s,m,lo,hi] of [['cal','Calorie','getCurrent',0,9999],
        ['heart','HeartRate','getLast',1,255],['rhr','HeartRate','getResting',1,255]]) {
        update(k,num(read(s,m),lo,hi))
      }
      read('Sleep','updateInfo')
      const sleep=read('Sleep','getInfo'), stress=read('Stress','getCurrent')
      update('sleep',num(sleep&&sleep.score,1,100)); update('stress',num(stress&&stress.value,1,100))
      const battery=num(read('Battery','getCurrent'),0,100)
      if(cache.battery!==battery){
        const parts=batteryParts(battery)
        footer.forEach((slot,i)=>{
          const p=parts[i]
          if(p)slot.setProperty(ui.prop.MORE,{x:p.x,y:p.y,src:p.name+'.png',w:p.width,h:29})
          slot.setProperty(ui.prop.VISIBLE,!!p)
        })
        cache.battery=battery
      }
    }
    const resume=()=>{
      if(visible||getScene()===SCENE_AOD)return
      visible=true
      for(const n of optionalSensors) if(!devices[n])devices[n]=attempt(()=>new sensor[n]())
      refresh(); interval=setInterval(refresh,30000)
    }
    const pause=()=>{
      visible=false
      if(interval!==null){clearInterval(interval);interval=null}
    }
    this.stop=pause
    installShortcuts(ui,router,showToast)
    ui.createWidget(ui.widget.WIDGET_DELEGATE,{resume_call:resume,pause_call:pause})
    resume()
  },
  onDestroy(){if(this.stop)this.stop()}
})
