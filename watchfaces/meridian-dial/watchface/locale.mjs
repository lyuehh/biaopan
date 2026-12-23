export const localeFor=code=>code===0||code===1?'zh':'en'
export const backgroundFor=lang=>lang==='zh'?'bg.png':'bg_en.png'
export const copy={
  zh:{goal:'步数目标',wind:'风力',sleep:'睡眠时长',burn:'燃脂时间',rise:'日出',set:'日落',uv:'紫外',humidity:'湿度',rhr:'静息心率',
    steps:'步数',cal:'卡路里',score:'睡眠评分',charge:'HBC',distance:'',units:['公里','英里'],minute:'分',
    stress:['压力 --','压力放松','压力正常','压力中等','压力偏高'],unsupported:'当前固件不支持此详情入口'},
  en:{goal:'Step goal',wind:'Bft',sleep:'Sleep time',burn:'Fat burn',rise:'Rise',set:'Set',uv:'UVI',humidity:'RH',rhr:'Rest HR',
    steps:'Steps',cal:'kcal',score:'Sleep pts',charge:'HBC',distance:'',units:['km','mi'],minute:' min',
    stress:['Stress --','Relaxed','Normal','Moderate','High'],unsupported:'Details unavailable on this watch'}
}
export const distanceLabel=(lang,imperial)=>copy[lang].units[imperial?1:0]
export const minutesLabel=(lang,value)=>value==='--'?'--':value+(lang==='en'&&Number(value)>=1000?'m':copy[lang].minute)
export function stressLabel(lang,s){
  const i=!Number.isFinite(s)||s<1||s>100?0:s<40?1:s<60?2:s<80?3:4
  return copy[lang].stress[i]
}
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export function weekday(day,lang='zh'){
  if(!Number.isInteger(day)||day<1||day>7)return '--'
  return lang==='zh'?'周'+'一二三四五六日'[day-1]:days[day-1]
}
export function dateLabel(lang,m,d){
  if(!Number.isInteger(m)||m<1||m>12||!Number.isInteger(d)||d<1||d>31)return '--'
  const pad=n=>(n<10?'0':'')+n
  return lang==='zh'?pad(m)+'月'+pad(d)+'日':months[m-1]+' '+d
}
