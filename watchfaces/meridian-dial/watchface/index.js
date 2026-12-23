import * as ui from '@zos/ui'
import * as sensor from '@zos/sensor'
import * as router from '@zos/router'
import { showToast } from '@zos/interaction'
import { installShortcuts } from './shortcuts.mjs'
import { getScene, SCENE_AOD } from '@zos/app'
import { getDistanceUnit, DISTANCE_UNIT_IMPERIAL, getLanguage, getTemperatureUnit, TEMPERATURE_UNIT_FAHRENHEIT } from '@zos/settings'
import { fields, metrics, fonts, clock, separators, levels, goalPercent, distance, sleepTime, batterySlot, batteryState, warm } from './layout.mjs'
import { localeFor, backgroundFor, weekday, dateLabel, stressLabel, minutesLabel, distanceLabel } from './locale.mjs'

const normal=ui.show_level.ONLY_NORMAL, aod=ui.show_level.ONLY_AOD
const images=(g,n)=>Array.from({length:n},(_,i)=>`${g}_${i}.png`)
const safe=fn=>{try{return fn()}catch(_){return undefined}}
const number=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max?String(Math.round(v)):'--'
const img=(src,x,y,show_level)=>ui.createWidget(ui.widget.IMG,{src,x,y,show_level})
function drawClock(level){
  const p={show_level:level}
  for(const [key,x,y,g] of clock){
    if(key==='second'&&level===aod)continue
    for(const [attr,v] of Object.entries({startX:x,startY:y,array:images(g,10),zero:1,space:0,align:ui.align.LEFT,follow:0}))
      p[key+'_'+attr]=v
  }
  ui.createWidget(ui.widget.IMG_TIME,p)
  for(const [x,y] of (level===aod?separators.slice(0,1):separators))img('separator.png',x,y,level)
}

WatchFace({
  build(){
    drawClock(aod)
    let lang=localeFor(safe(getLanguage))
    const background=img(backgroundFor(lang),0,0,normal)
    drawClock(normal)
    for(const [,type,cx,cy,g,unit,w] of metrics){
      const h=fonts[g][1], y=Math.round(cy-h/2), invalid=g+'_invalid.png'
      if(typeof ui.data_type[type]!=='number'){img(invalid,cx-11,y,normal);continue}
      const options={}
      if(unit)for(const suffix of ['sc','tc','en']){
        if(unit==='grade'&&suffix==='en')continue
        const symbol=unit==='temp'?(safe(getTemperatureUnit)===TEMPERATURE_UNIT_FAHRENHEIT?'f':'c'):unit
        options['unit_'+suffix]=options['imperial_unit_'+suffix]=g+'_'+symbol+'.png'
      }
      ui.createWidget(ui.widget.TEXT_IMG,{x:Math.round(cx-w/2),y,w,h,align_h:ui.align.CENTER_H,
        type:ui.data_type[type],font_array:images(g,10),h_space:0,negative_image:g+'_neg.png',
        dot_image:g+'_colon.png',invalid_image:invalid,...options,show_level:normal})
    }
    for(const [g,type,x,y,w,h,n] of levels){
      if(typeof ui.data_type[type]==='number')ui.createWidget(ui.widget.IMG_LEVEL,{x,y,w,h,
        image_array:images(g,n),image_length:n,type:ui.data_type[type],show_level:normal})
      else img(g==='weather'?'weather_25.png':'small_invalid.png',x,y,normal)
    }
    const batteryBar=ui.createWidget(ui.widget.FILL_RECT,{...batterySlot,w:1,color:parseInt(warm.honey.slice(1),16),show_level:normal})
    const views={},cache={},devices={}
    for(const [key,x,y,w,z,c] of fields){
      views[key]=ui.createWidget(ui.widget.TEXT,{x:Math.round(x-w/2),y:Math.round(y-(z+8)/2),w,h:z+8,
        text:'--',text_size:z,color:c?parseInt(c.slice(1),16):0xf4f5f6,
        align_h:ui.align.CENTER_H,align_v:ui.align.CENTER_V,show_level:normal})
    }
    function set(key,text){
      if(text!==cache[key]){views[key].setProperty(ui.prop.TEXT,text);cache[key]=text}
    }
    const time=new sensor.Time(), read=(k,f)=>safe(()=>devices[k][f]())
    let timer=null,statsMinute=-1
    function refresh(){
      const mm=time.getMonth(),dd=time.getDate()
      set('week',weekday(time.getDay(),lang))
      set('date',dateLabel(lang,mm,dd))
      set('goal',goalPercent(read('Step','getCurrent'),read('Step','getTarget')))
      const imperial=safe(getDistanceUnit)===DISTANCE_UNIT_IMPERIAL
      set('distanceUnit',distanceLabel(lang,imperial))
      set('distance',distance(read('Distance','getCurrent'),imperial))
      const burn=number(read('FatBurning','getCurrent'),0,1440)
      set('burnTime',minutesLabel(lang,burn))
      const stress=read('Stress','getCurrent'),s=stress&&stress.value
      set('stressLabel',stressLabel(lang,s))
      const battery=batteryState(read('Battery','getCurrent'))
      if(cache.battery!==battery.text){
        if(battery.width)batteryBar.setProperty(ui.prop.MORE,{...batterySlot,w:battery.width})
        batteryBar.setProperty(ui.prop.VISIBLE,battery.width>0)
        set('battery',battery.text)
      }
      const minute=Math.floor(time.getTime()/60000)
      if(minute!==statsMinute){
        statsMinute=minute
        const sleep=read('Sleep','getInfo')
        set('sleepTime',sleepTime(sleep&&sleep.totalTime))
        set('sleep',number(sleep&&sleep.score,1,100))
        set('rhr',number(read('HeartRate','getResting'),1,250))
        let lo=Infinity,hi=-Infinity
        for(const bpm of read('HeartRate','getToday')||[]){
          if(Number.isFinite(bpm)&&bpm>0&&bpm<=250){lo=Math.min(lo,bpm);hi=Math.max(hi,bpm)}
        }
        set('min',number(lo,1,250));set('max',number(hi,1,250))
      }
    }
    const pause=()=>{if(timer!==null){clearInterval(timer);timer=null}}
    const resume=()=>{
      if(timer!==null||getScene()===SCENE_AOD)return
      const selected=localeFor(safe(getLanguage))
      if(selected!==lang){lang=selected;background.setProperty(ui.prop.SRC,backgroundFor(lang))}
      for(const k of ['FatBurning','Distance','Stress','HeartRate','Battery','Step','Sleep'])
        if(!devices[k])devices[k]=safe(()=>new sensor[k]())
      statsMinute=-1;refresh();timer=setInterval(refresh,15000)
    }
    this.stop=pause
    installShortcuts(ui,router,showToast,()=>lang)
    ui.createWidget(ui.widget.WIDGET_DELEGATE,{pause_call:pause,resume_call:resume})
    resume()
  },
  onDestroy(){if(this.stop)this.stop()}
})
