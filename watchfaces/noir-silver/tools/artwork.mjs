import sharp from 'sharp'
import { mkdir, readFile } from 'node:fs/promises'
import { hands, fields, weather, temperatures, tempCenter, tildeWidth, batterySlot, batteryFill, dateLabel, reading, weatherSeries } from '../watchface/layout.mjs'

const out='assets/t-rex-3'
await mkdir(out,{recursive:true})
const defs=`<defs>
  <radialGradient id="lacquer" cx=".36" cy=".27" r=".84"><stop stop-color="#171b20"/><stop offset=".47" stop-color="#0c0f13"/><stop offset="1" stop-color="#030405"/></radialGradient>
  <linearGradient id="metal" x2=".78" y2="1"><stop stop-color="#ffffff"/><stop offset=".3" stop-color="#ebedf6"/><stop offset=".53" stop-color="#a4abbc"/><stop offset=".56" stop-color="#e3e6ef"/><stop offset="1" stop-color="#a4acbd"/></linearGradient>
  <linearGradient id="blade"><stop stop-color="#858e9c"/><stop offset=".49" stop-color="#fff"/><stop offset=".51" stop-color="#54606f"/><stop offset="1" stop-color="#dce0ec"/></linearGradient>
  <radialGradient id="pin" cx=".32" cy=".26" r=".79"><stop stop-color="white"/><stop offset=".46" stop-color="#ccd2dd"/><stop offset=".73" stop-color="#687381"/><stop offset="1" stop-color="#e8edf3"/></radialGradient>
  </defs>`
const svg=(w,h,s,scale=1)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w*scale}" height="${h*scale}" viewBox="0 0 ${w} ${h}">${defs}${s}</svg>`)
const render=(w,h,s,path,scale=1)=>sharp(svg(w,h,s,4)).resize(Math.round(w*scale),Math.round(h*scale)).png().toFile(path)
const asset=(w,h,s,name)=>render(w,h,s,`${out}/${name}.png`)
function text(str,x,y,z,weight=600,color='#f1f2f4'){
  return `<text x="${x}" y="${y+z*.35}" fill="${color}" text-anchor="middle" font-family="Arial, PingFang SC, sans-serif" font-size="${z}" font-weight="${weight}">${str}</text>`
}
// Upright, wide, softened square forms traced as centerlines, not a system font.
const glyphs=[
  'M10 2 H16 Q25 2 25 12 V22 Q25 32 16 32 H10 Q2 32 2 22 V12 Q2 2 10 2 Z',
  'M3 2 V32',
  'M2 3 H16 Q25 3 25 11 Q25 18 17 18 H10 Q2 18 2 25 V32 H25',
  'M2 3 H16 Q25 3 25 10 Q25 17 16 17 H4 M16 17 Q26 17 26 25 Q26 32 17 32 H2',
  'M20 32 V2 L1 23 H26',
  'M25 3 H3 V17 H16 Q26 17 26 24 Q26 32 17 32 H2',
  'M24 3 H11 Q2 3 2 13 V23 Q2 32 12 32 H17 Q25 32 25 24 Q25 17 17 17 H3',
  'M2 3 H26 L8 32',
  'M10 17 Q2 17 2 10 Q2 2 11 2 H17 Q25 2 25 10 Q25 17 17 17 H10 Q1 17 1 24 Q1 32 11 32 H17 Q26 32 26 24 Q26 17 17 17',
  'M24 17 H11 Q2 17 2 10 Q2 2 11 2 H16 Q25 2 25 12 V22 Q25 32 16 32 H3'
]
function numeral(n,x,y){
  const digits=String(n).split(''), widths=digits.map(d=>d==='1'?6:28)
  let left=-(widths.reduce((a,b)=>a+b,0)+(digits.length-1)*5)/2
  const shapes=digits.map((d,i)=>{
    const p=`<path transform="translate(${left} -17)" d="${glyphs[d]}"/>`
    left+=widths[i]+5
    return p
  }).join('')
  return `<g transform="translate(${x} ${y}) scale(1.08 1.08)" fill="none" stroke-linejoin="round" stroke-linecap="square">
    <g transform="translate(.6 1.4)" stroke="#000" stroke-width="6">${shapes}</g>
    <g stroke="#8e97a9" stroke-width="5.7">${shapes}</g><g stroke="url(#metal)" stroke-width="4.3">${shapes}</g>
    <g transform="translate(-.9 -.5)" stroke="#fff" opacity=".66" stroke-width=".9">${shapes}</g></g>`
}
let plate='<circle cx="240" cy="240" r="238" fill="url(#lacquer)"/>'
for(let i=0;i<60;i++){
  const major=i%5===0
  // Recess the polar markers to leave space for native system overlays.
  const y=i===0?23:i===30?25:12
  if(i===30)continue // The 6 and the offline voice overlay share this meridian.
  plate+=`<g transform="rotate(${i*6} 240 240)"><rect x="${major?237.5:239}" y="${y}" width="${major?5:2}" height="${major?9:7}" rx=".65" fill="${major?'url(#blade)':'#c6cad3'}"/></g>`
}
for(let n=1;n<=12;n++){
  const a=n*Math.PI/6
  plate+=numeral(n,240+190*Math.sin(a),240-186*Math.cos(a))
}
plate+=`<path d="M96 240h82 M295 240h91 M238 111v46" stroke="#9ba1ac" stroke-width="1.2"/>
  <path transform="translate(${tempCenter-tildeWidth/2} 148)" d="M.6 1Q2.5 -2.6 5 0T9.4 -1" fill="none" stroke="#d8dce4" stroke-linecap="round" stroke-width="1.4"/>
  <g transform="translate(${batterySlot.x} ${batterySlot.y})">
    <rect x="-3" y="-3" width="24" height="12" rx="3" fill="#14171c" stroke="url(#metal)" stroke-width="1.5"/>
    <rect x="22.5" y="1" width="2.2" height="4" rx="1" fill="#bcc3cd"/>
  </g>`
await asset(480,480,plate,'bg')

function blade({name,w,pivot},idle=false){
  const c=(w-1)/2, b=name==='hour'?8:5.5,tail=name==='hour'?30:20
  if(name==='second')return `<path d="M${c} 2 L${c+1.3} 20 V${pivot+33} h-2.6 V20z" fill="#edf1f6" stroke="#626a76" stroke-width=".55"/>
    <path d="M${c} 2 l1.6 18h-3.2z" fill="#d45956"/><circle cx="${c}" cy="${pivot+35}" r="4.3" fill="#171a21" stroke="#d6dbe5" stroke-width="2.2"/>`
  const shape=`M${c} 2 L${c+b} ${pivot-14} L${c+3} ${pivot+9} L${c} ${pivot+tail} L${c-3} ${pivot+9} L${c-b} ${pivot-14} Z`
  return `<path d="${shape}" fill="${idle?'white':'url(#blade)'}" stroke="${idle?'black':'#454b55'}" stroke-width="1"/>`+
    (idle?'':`<path d="M${c} 8 L${c+b*.52} ${pivot-32} L${c} ${pivot-34}Z" fill="#242a33"/>
    <path d="M${c} 6 L${c-b*.59} ${pivot-31} L${c} ${pivot-34}Z" fill="#f9faff"/>`)
}
const cap='<circle cx="8" cy="8" r="7" fill="url(#blade)" stroke="#41464f"/><circle cx="8" cy="8" r="4.6" fill="url(#pin)"/>'
for(const h of hands){
  await asset(h.w,h.h,blade(h),h.name)
  if(h.name!=='second')await asset(h.w,h.h,blade(h,true),'idle_'+h.name)
}
await asset(16,16,cap,'cap')
for(let i=0;i<10;i++){
  await asset(10,22,text(i,5,11,17),'temp_'+i)
  await asset(17,40,text(i,8.5,20,30,700),'clock_'+i)
}
await asset(8,40,text(':',4,20,27),'colon')
for(const [n,v,w] of [['neg','-',7],['temp_invalid','--',17],['c','°C',20],['f','°F',20],['degree','°',8]])
  await asset(w,22,text(v,w/2,11,16),n)
const labels='多云 阵雨 阵雪 晴 阴 小雨 小雪 中雨 中雪 大雪 大雨 沙尘暴 雨夹雪 雾 霾 雷阵雨 暴雪 浮尘 特大暴雨 雨加冰雹 雷雨冰雹 大暴雨 扬尘 强沙尘暴 暴雨 -- 多云 阵雨 晴'.split(' ')
const english=['Cloudy','Showers','Flurries','Sunny','Overcast','Lt rain','Lt snow','Rain','Snow','Hv snow','Hv rain','Sand','Sleet','Fog','Haze','T-storm','Blizzard','Dust','Deluge','Ice rain','T-hail','Downpour','Dusty','Hv sand','Rainstorm','--','Cloudy','Showers','Clear']
const sun={}
for(const [i,label] of labels.entries()){
  const raw=await readFile(`../field-gauge/assets/t-rex-3/weather_${i}.png`)
  const icon=i===3?`<g transform="translate(29.5 13)" stroke="#ffc35f" stroke-width="2.2" stroke-linecap="round">
    ${Array.from({length:8},(_,k)=>`<path transform="rotate(${k*45})" d="M0 -9v-2.5"/>`).join('')}
    <circle r="6.4" fill="#ffca69"/></g>`:
    `<image x="16" y="0" width="27" height="26" xlink:href="data:image/png;base64,${raw.toString('base64')}"/>`
  for(const lang of ['zh','en']){
    const word=lang==='zh'?label:english[i]
    const size=lang==='zh'?(word.length>3?13:16):Math.min(15,Math.floor(92/word.length))
    const art=icon+text(word,29.5,39,size)
    await asset(weather.w,weather.h,art,weatherSeries(lang)+'_'+i)
    if(i===3)sun[lang]=art
  }
}
let common=
  text('22°C',tempCenter,121,17)+`<rect x="${batterySlot.x}" y="${batterySlot.y}" width="${batteryFill(75)}" height="${batterySlot.h}" fill="#${batterySlot.color.toString(16)}"/>`
// Use the native tile widths and anchors so both gaps match the device layout.
for(const [i,value] of ['12','24'].entries()){
  const [ ,x,y,w,align]=temperatures[i+1]
  const left=align==='RIGHT'?x+w-(value.length*10+8):x
  for(const [j,digit] of [...value].entries())common+=text(digit,left+j*10+5,y+11,17)
  common+=text('°',left+value.length*10+4,y+11,16)
}
let overlay=''
for(const [i,h] of hands.entries()){
  overlay+=`<g transform="translate(240 240) rotate(${[304.5,54,216][i]}) translate(${-(h.w-1)/2} ${-h.pivot})">${blade(h)}</g>`
}
overlay+=`<g transform="translate(232 232)">${cap}</g>`
for(const lang of ['zh','en']){
  const sample={heart:reading(lang,'heart',86),range:'55-117',steps:reading(lang,'steps',8670),cal:reading(lang,'cal',280),
    digital:'10:09',date:dateLabel(2,8,7,lang),battery:'75%'}
  let example=plate+`<g transform="translate(${weather.x} ${weather.y})">${sun[lang]}</g>`+common
  for(const [k,v] of Object.entries(sample)){
    const [x,y,,z]=fields[k]
    example+=text(v,x,y,z,k==='digital'?700:600)
  }
  const base=lang==='zh'?'preview':'preview-en', suffix=lang==='zh'?'sc':'en'
  for(const [path,px] of [[base+'.png',480],[base+'-hd.png',1440],[base+'-360.png',360],[`${out}/preview_${suffix}.png`,324]])
    await render(480,480,example+overlay,path,px/480)
}
