import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { fields, captions, weatherFields, conditionBox, batteryParts } from '../watchface/layout.mjs'
import { moonCount, clockOrigin } from '../watchface/spec.mjs'
import { shortcuts,hitImage } from '../watchface/shortcuts.mjs'

const dir = fileURLToPath(new URL('../assets/t-rex-3/', import.meta.url))
const svg = (w,h,s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`)
const text = (s,x,y,size,color='#f2f2f2',weight=400) =>
  `<text x="${x}" y="${y+size*.34}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="middle">${s}</text>`
const path = (d,fill) => `<path d="${d}" fill="${fill}"/>`
const stroke = (d,color,width=2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const circ = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const at = (x,y,s,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})">${s}</g>`
const save = (name,w,h,body) => sharp(svg(w,h,body)).png().toFile(join(dir,name+'.png'))
const sun = path('M3 14a7 7 0 0 1 14 0Z','#ffd75c')+stroke('M10 1v3 M2 6l2 2 M18 6l-2 2 M1 17h18','#ffe78e',2)
const moon = path('M11 2A9 9 0 1 0 14 19A12 12 0 0 1 11 2Z','#ffe173')
const arrow = down => stroke(down?'M20 5v12m-4 -4 4 4 4 -4':'M20 17V5m-4 4 4 -4 4 4','#fff1a5',2.5)
const bolt = path('M12 3 1 16h7l-2 10 11-15h-7Z','#ffe35a')+text('PWR',37,15,15,'#ffe579',600)
const segments = [[85,62,395,62],[12,143,468,143],[0,265,480,265],[16,333,464,333],[82,404,398,404],
  [303,67,303,139],[296,149,296,260],[305,205,462,205],[214,269,214,330],
  [325,269,325,330],[240,341,240,399]]
let bg = '<rect width="480" height="480" fill="black"/>'+segments.map(([x,y,a,b])=>stroke(`M${x} ${y}L${a} ${b}`,'#383b3c',1.45)).join('')
bg += text('~',98,122,15,'#999')
bg += `<rect x="237" y="156" width="47" height="24" rx="3" fill="#b6b6b6"/>`
bg += captions.map(([s,x,y,z,c])=>text(s,x,y,z,c,600)).join('')
bg += at(179,81,stroke('M2 8h12c6 0 6-8 1-7 M0 12h19 M5 16h6c6 0 6 7 1 6','#80daff',2.5))
bg += at(226,110,path('M7 1C5 6 0 11 0 15a7 7 0 0 0 14 0C14 11 9 5 7 1Z','#71dfff')+stroke('M3 14q0 3 2 4','#deffff',1.5))
bg += at(311,74,path('M0 19 9 3l4 7 3-4 8 13Z','#72decb')+path('M6 9l3-6 4 7-4-2-2 2Z','#ebfff8'))
bg += at(311,109,stroke('M3 18a10 10 0 1 1 17 0 M4 17h15 M12 4v2 M5 8l2 1 M19 8l-2 1 M11 14l4-5','#71e8ca',2.2)+circ(11,14,1.9,'#cefff3'))
bg += [25,121].map((x,i)=>at(x-6,275,sun,0.83)+at(x-2,273,arrow(i===1))+at(x-2,303,moon+arrow(i===1))).join('')
bg += at(232,301,circ(8,4,3.4,'#8fe8ff')+path('M2 20v-5a6 6 0 0 1 12 0v5Z','#77dbff')+path('M21 4l-7 10h4l-2 7 9-12h-5Z','#baff85'))
bg += at(280,304,path('M11 19L2 10C-3 2 5 -2 11 4C17 -2 25 2 20 10Z','#ff637f')+stroke('M3 10h4l2-4 3 8 2-4h5','#fff0f4',1.4))
bg='<rect width="480" height="480" fill="black"/><defs><clipPath id="safe"><circle cx="240" cy="240" r="237.5"/></clipPath></defs><g clip-path="url(#safe)">'+bg+'</g>'
await save('bg',480,480,bg)
for(const [, , , ,w,h] of shortcuts){
  await sharp({create:{width:w,height:h,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
    .png().toFile(join(dir,hitImage(w,h)))
}
const cloud = path('M5 19C-1 19 -1 10 5 9C7 1 17 1 19 8C27 7 30 19 22 19Z','#d4e9ff')+stroke('M7 9q3-7 9-3','#fff',1.4)
const clear=circ(13,12,7,'#edbc55')+stroke('M13 1v2 M2 12h2 M22 12h3 M13 21v2 M4 4l2 2 M21 4l-2 2 M4 20l2-2 M21 20l-2-2','#edbc55',1.6)
const night=at(5,2,moon), front=at(3,5,cloud,.82)
const rain=n=>Array.from({length:n},(_,i)=>stroke(`M${4+i*4} 20l-2 4`,'#7dcaff',1.5)).join('')
const snow=n=>Array.from({length:n},(_,i)=>circ(4+i*4,22+(i%2),1.5,'#d5f5ff')).join('')
const haze=(n,c)=>Array.from({length:n},(_,i)=>stroke(`M${2+i%2*3} ${10+i*3.5}h19`,c,1.7)).join('')
const storm=path('M16 12l-7 9h5l-1 5 9-12h-6Z','#ffdc68')
// Fixed Zepp weather IDs 0..28 (not an intensity scale).
const weather=[at(0,-1,clear,.8)+front,at(0,-1,clear,.8)+front+rain(2),at(0,-1,clear,.8)+front+snow(2),
  clear,cloud,cloud+rain(1),cloud+snow(1),cloud+rain(3),cloud+snow(3),cloud+snow(5),cloud+rain(5),
  haze(4,'#eeb878'),cloud+rain(2)+circ(19,23,1.7,'white'),cloud+haze(2,'#bdcbd1'),haze(3,'#bbb4ae'),
  cloud+rain(2)+storm,cloud+snow(6),haze(2,'#e1c496'),cloud+rain(6),cloud+rain(2)+snow(4),
  cloud+snow(3)+storm,cloud+rain(5)+circ(25,22,1.4,'#76b8f8'),haze(3,'#d09756'),haze(5,'#da9454'),
  cloud+rain(4),text('?',13,13,20,'#aaa'),night+front,night+front+rain(2),night]
const wxScale = conditionBox.w/28
for (const [i,s] of weather.entries()) await save('weather_'+i,conditionBox.w,conditionBox.h,at(0,0,s,wxScale))
// Orthographic lunar disk: the terminator is the projection of a sunlit hemisphere.
function lunar(phase) {
  const a=phase*2*Math.PI/moonCount, points=[]
  for(let j=-15;j<=15;j++){const r=Math.sqrt(225-j*j);points.push(`${16+(phase<=moonCount/2?r:-r)},${16+j}`)}
  for(let j=15;j>=-15;j--){const r=Math.sqrt(225-j*j);points.push(`${16+(phase<=moonCount/2?1:-1)*Math.cos(a)*r},${16+j}`)}
  return circ(16,16,15,'#303133')+`<defs><clipPath id="lit"><polygon points="${points.join(' ')}"/></clipPath></defs><g clip-path="url(#lit)">`+circ(16,16,15,'#c5c5c3')+[[20,9,4],[12,11,3],[23,22,4],[16,25,2],[7,18,3],[16,17,1.5]].map(([x,y,r])=>circ(x,y,r,'#a4a4a3')).join('')+'</g>'
}
for(let i=0;i<moonCount;i++) await save('moon_'+i,32,32,lunar(i))
function digit(n,small=false,dim=false){
  return text(n,small?6.5:19,small?14:34,small?24:72,dim?'#939393':'#f6f6f6')
}
for(let i=0;i<10;i++){
  await save('time_'+i,38,74,digit(i)); await save('second_'+i,38,74,digit(i,false,true))
  await save('font_data_'+i,13,29,digit(i,true))
  await save('font_compact_'+i,14,29,text(i,7,14,24,'#e0e2e3'))
}
await save('colon_small',7,29,text(':',3.5,14,24,'#e0e2e3'))
await save('degree',9,29,text('°',4.5,11,18,'#e0e2e3'))
for(const u of ['C','F']) await save('degree_'+u.toLowerCase(),19,29,text('°'+u,9.5,13,16))
await save('data_invalid',23,29,text('--',11.5,14,23,'#bababa'))
await save('bolt',56,29,bolt)
await save('percent',21,29,text('%',10.5,14,23))
await save('negative',9,29,text('-',4.5,14,22))
await save('colon',10,74,at(0,0,circ(5,23,3.7,'#eee')+circ(5,46,3.7,'#eee')))
const sample = {yearDay:'39',yearTotal:'365',stepGoal:'108%',alt:'-180m',pressure:'999hPa',weekday:'SUN',date:'2026/02/08',format:'24H',distance:'5.30km',cal:280,steps:8670,hard:'0h',charge:'--',heart:86,rhr:60,hrv:53,sleep:80,stress:73,
  temp:'22°C',wind:7,uvi:4,humidity:42,low:'18°',high:'25°',rise:'06:30',set:'06:30',moonrise:'13:40',moonset:'01:18'}
let demo=bg+fields.map(([k,x,y,w,z,c])=>text(sample[k],x,y,z,c)).join('')
for(const p of batteryParts('75')) demo+=at(p.x,p.y,p.name==='bolt'?bolt:p.name==='percent'?text('%',10.5,14,23):digit(p.name.slice(-1),true))
demo+=weatherFields.map(([k,t,x,y,w,format])=>text(sample[k],x,y,format?24:25,format?'#e0e2e3':undefined)).join('')+at(conditionBox.x,conditionBox.y,weather[5],wxScale)+at(66,354,lunar(21))
for(const [i,n] of [...'100936'].entries()) demo+=at(clockOrigin.x+[0,38,95,133,190,228][i],clockOrigin.y,digit(n,false,i>=4))
for(const x of [97,192]) demo+=at(x,185,circ(5,23,3.7,'#eee')+circ(5,46,3.7,'#eee'))
const disk=svg(480,480,`<defs><clipPath id="round"><circle cx="240" cy="240" r="240"/></clipPath></defs><g clip-path="url(#round)">${demo}</g>`)
await sharp(disk).png().toFile(join(dir,'../../preview.png'))
await sharp(disk).resize(324,324).png().toFile(join(dir,'preview_en.png'))
