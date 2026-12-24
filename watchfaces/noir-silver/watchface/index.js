import * as ui from '@zos/ui'
import * as sensor from '@zos/sensor'
import { getScene, SCENE_AOD } from '@zos/app'
import { getLanguage, getTemperatureUnit, TEMPERATURE_UNIT_FAHRENHEIT } from '@zos/settings'
import { hands, fields, weather, temperatures, dateLabel, metric, range, batterySlot, batteryFill, localeFor, weatherSeries, reading } from './layout.mjs'

const normal=ui.show_level.ONLY_NORMAL, idle=ui.show_level.ONLY_AOD
const safe=f=>{try{return f()}catch(_){return undefined}}
const seq=(name,n)=>Array.from({length:n},(_,i)=>name+'_'+i+'.png')
const img=(src,x,y,level)=>ui.createWidget(ui.widget.IMG,{src,x,y,show_level:level})
function pointers(level){
  const p={show_level:level}
  for(const {name,w,pivot} of hands){
    if(level===idle && name==='second')continue
    for(const [key,value] of Object.entries({centerX:240,centerY:240,posX:(w-1)/2,posY:pivot,
      path:(level===idle?'idle_':'')+name+'.png'}))p[name+'_'+key]=value
  }
  ui.createWidget(ui.widget.TIME_POINTER,p)
}
WatchFace({
  build(){
    const lang=localeFor(safe(getLanguage))
    img('bg.png',0,0,normal)
    const charge=ui.createWidget(ui.widget.FILL_RECT,{...batterySlot,w:1,show_level:normal})
    const views={},last={}
    for(const [k,[x,y,w,z]] of Object.entries(fields)){
      if(k==='digital')continue
      views[k]=ui.createWidget(ui.widget.TEXT,{x:x-w/2,y:y-(z+9)/2,w,h:z+9,text_size:z,text:'',
        align_h:ui.align.CENTER_H,align_v:ui.align.CENTER_V,color:0xf1f2f4,show_level:normal})
    }
    function set(k,text){
      if(last[k]!==text){views[k].setProperty(ui.prop.TEXT,text);last[k]=text}
    }
    ui.createWidget(ui.widget.IMG_LEVEL,{...weather,type:ui.data_type.WEATHER,image_array:seq(weatherSeries(lang),29),
      image_length:29,show_level:normal})
    for(const [type,x,y,w,align] of temperatures){
      const unit=type==='WEATHER_CURRENT', opts={}
      for(const lang of ['sc','tc','en']){
        const suffix=unit?(safe(getTemperatureUnit)===TEMPERATURE_UNIT_FAHRENHEIT?'f':'c'):'degree'
        opts['unit_'+lang]=opts['imperial_unit_'+lang]=suffix+'.png'
      }
      ui.createWidget(ui.widget.TEXT_IMG,{type:ui.data_type[type],x,y,w,h:22,align_h:ui.align[align],
        font_array:seq('temp',10),negative_image:'neg.png',invalid_image:'temp_invalid.png',h_space:0,...opts,show_level:normal})
    }
    const clock={show_level:normal}
    for(const [part,x] of [['hour',202],['minute',244]]){
      for(const [key,value] of Object.entries({startX:x,startY:281,array:seq('clock',10),zero:1,
        space:0,align:ui.align.LEFT,follow:0}))clock[part+'_'+key]=value
    }
    ui.createWidget(ui.widget.IMG_TIME,clock)
    img('colon.png',236,281,normal)
    pointers(normal);img('cap.png',232,232,normal)
    pointers(idle)

    const time=new sensor.Time(),devices={}
    const read=(k,method)=>safe(()=>devices[k][method]())
    let timer=null,lastMinute=-1
    function refresh(){
      set('heart',reading(lang,'heart',metric(read('HeartRate','getLast'),250,1)))
      set('steps',reading(lang,'steps',metric(read('Step','getCurrent'),99999)))
      set('cal',reading(lang,'cal',metric(read('Calorie','getCurrent'),9999)))
      const level=read('Battery','getCurrent'), b=metric(level,100), width=batteryFill(level)
      if(last.fill!==width){
        if(width)charge.setProperty(ui.prop.MORE,{...batterySlot,w:width})
        charge.setProperty(ui.prop.VISIBLE,width>0)
        last.fill=width
      }
      set('battery',b==='--'?b:b+'%')
      const minute=Math.floor(time.getTime()/60000)
      if(lastMinute===minute)return
      lastMinute=minute
      set('range',range(read('HeartRate','getToday')))
      set('period',time.getHourFormat()===sensor.TIME_HOUR_FORMAT_12?(time.getHours()<12?'AM':'PM'):'')
      set('date',dateLabel(time.getMonth(),time.getDate(),time.getDay(),lang))
    }
    const pause=()=>{if(timer!==null){clearInterval(timer);timer=null}}
    const resume=()=>{
      if(timer!==null || getScene()===SCENE_AOD)return
      for(const name of ['HeartRate','Battery','Step','Calorie'])
        if(!devices[name])devices[name]=safe(()=>new sensor[name]())
      lastMinute=-1;refresh();timer=setInterval(refresh,15000)
    }
    this.stop=pause
    ui.createWidget(ui.widget.WIDGET_DELEGATE,{pause_call:pause,resume_call:resume})
    resume()
  },
  onDestroy(){if(this.stop)this.stop()}
})
