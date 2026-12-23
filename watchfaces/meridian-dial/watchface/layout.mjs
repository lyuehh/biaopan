export const warm={lemon:'#ffdf70',honey:'#ffc152',orange:'#ff8843',peach:'#f4b8a5',rose:'#ff637b',berry:'#862947'}
// [field, center X, center Y, width, font size, color]
export const fields = [
  ['goal',289,29,80,18,warm.honey], ['sleepTime',84,116,74,22], ['burnTime',166,116,84,22],
  ['week',401,203,116,21],
  ['date',401,242,122,24],
  ['distanceUnit',150,306,66,15,'#ffe2c1'], ['distance',150,337,79,24],
  ['stressLabel',128,407,81,15,'#cacbd0'], ['min',220,408,40,20,warm.lemon],
  ['max',264,408,40,20,warm.rose], ['battery',298,443,56,20],
  ['sleep',329,337,79,25], ['rhr',367,382,50,25]
]
// Native TEXT_IMG fields: key, system type, center, font set, unit, width.
export const metrics = [
  ['temp','WEATHER_CURRENT',174,69,'main','temp',83],
  ['low','WEATHER_LOW',238,69,'cold','deg',57], ['high','WEATHER_HIGH',292,69,'hot','deg',57],
  ['wind','WIND',361,69,'small','grade',40], ['rise','SUN_RISE',284,115,'small','',63],
  ['set','SUN_SET',284,145,'small','',63], ['uv','UVI',384,115,'small','',35],
  ['humidity','HUMIDITY',389,145,'small','pct',57],
  ['steps','STEP',62,337,'main','',84], ['cal','CAL',240,337,'main','',76],
  ['charge','BIO_CHARGE',417,337,'main','',77],
  ['stress','STRESS',148,382,'main','',45], ['hr','HEART',258,382,'main','',52]
]
export const fonts = {
  main:[14,32,25,'#f4f5f6'], small:[11,27,20,'#f4f5f6'],
  cold:[11,26,20,warm.lemon], hot:[11,26,20,warm.rose],
  time:[46,94,96,'#fafafa']
}
export const clock = [['hour',20,177,'time'],['minute',128,177,'time'],['second',236,177,'time']]
export const separators=clock.slice(0,2).map(([,x,y])=>[x+2*fonts.time[0]+1,y])
export const batterySlot={x:163,y:436,w:40,h:14}
export function batteryState(raw){
  if(!Number.isFinite(raw)||raw<0||raw>100)return {text:'--',width:0}
  const pct=Math.round(raw)
  return {text:pct+'%',width:pct===0?0:Math.max(1,Math.round(batterySlot.w*pct/100))}
}
export const levels = [['weather','WEATHER',102,51,36,34,29]]
export const tabs = [[62,'步数',warm.lemon],[150,'','#844526'],[240,'卡路里',warm.orange],[329,'睡眠评分',warm.berry,'#fff0f3'],[417,'HBC',warm.rose]]

export function sleepTime(minutes) {
  if(!Number.isInteger(minutes)||minutes<=0||minutes>1440)return '--'
  return Math.floor(minutes/60)+'h'+(minutes%60<10?'0':'')+minutes%60
}
export function weekday(day) {
  return Number.isInteger(day)&&day>=1&&day<=7?'周'+'一二三四五六日'[day-1]:'--'
}
export function distance(m,imperial) {
  const n=m/(imperial?1609.344:1000)
  return !Number.isFinite(m)||m<0||n>=9999.5?'--':n.toFixed(n<9.995?2:n<99.95?1:0)
}
export function goalPercent(steps,target) {
  if(!Number.isInteger(steps)||steps<0||!Number.isInteger(target)||target<=0)return '--'
  const pct=Math.floor(100*steps/target)
  return pct>999?'999%+':pct+'%'
}
