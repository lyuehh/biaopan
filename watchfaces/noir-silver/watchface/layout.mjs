export const hands = [
  {name:'hour', w:21, h:171, pivot:137},
  {name:'minute', w:17, h:216, pivot:192},
  {name:'second', w:17, h:261, pivot:218}
]
// Horizontal centers, vertical centers, available widths, native text sizes.
export const fields = {
  heart:[137,222,95,17], range:[137,257,95,18],
  steps:[340,222,103,17], cal:[340,257,103,17],
  digital:[240,301,124,31], period:[298,301,34,12],
  date:[240,338,180,15], battery:[256,373,56,19]
}
export const weather = { x:176, y:108, w:59, h:53 }
export const tempCenter=298, tempGap=4, tildeWidth=10, sideWidth=46
const offset=tildeWidth/2+tempGap
export const temperatures = [
  ['WEATHER_CURRENT',tempCenter-38,110,76,'CENTER_H'],
  ['WEATHER_LOW',tempCenter-offset-sideWidth,137,sideWidth,'RIGHT'],
  ['WEATHER_HIGH',tempCenter+offset,137,sideWidth,'LEFT']
]
export const batterySlot={x:207,y:370,w:18,h:6,color:0xf1c471}
export const batteryFill=n=>metric(n,100)==='--'?0:Math.round(batterySlot.w*n/100)
export const pad = n => (n < 10 ? '0' : '') + n
export function metric(n,max,min=0) {
  return Number.isInteger(n) && n>=min && n<=max ? String(n) : '--'
}
export function range(samples) {
  let low=Infinity, high=-Infinity
  for(const n of samples || []) if(metric(n,250,1)!=='--'){
    low=Math.min(low,n); high=Math.max(high,n)
  }
  return low===Infinity ? '--' : low+'-'+high
}
export const localeFor=code=>code===0?'zh':'en'
export const weatherSeries=lang=>lang==='zh'?'weather':'weather_en'
const labels={zh:{heart:'心率',steps:'步数',cal:'消耗'},en:{heart:'HR',steps:'Steps',cal:'kcal'}}
export const reading=(lang,key,value)=>lang==='en'&&key==='cal'?value+' kcal':labels[lang][key]+'  '+value
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const days='Mon Tue Wed Thu Fri Sat Sun'.split(' ')
export const dateLabel=(m,d,day,lang='zh')=>lang==='en'
  ?months[m-1]+' '+d+' | '+days[day-1]
  :pad(m)+'月'+pad(d)+'日 | 星期'+'一二三四五六日'[day-1]
