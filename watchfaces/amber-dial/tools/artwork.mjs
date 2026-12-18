import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { fields, captions, weatherFields, conditionBox } from '../watchface/layout.mjs'

const dir = fileURLToPath(new URL('../assets/t-rex-3/', import.meta.url))
const svg = (w,h,s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`)
const text = (s,x,y,size,color='#f2f2f2',weight=400) =>
  `<text x="${x}" y="${y+size*.34}" font-family="Arial,sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="middle">${s}</text>`
const path = (d,fill) => `<path d="${d}" fill="${fill}"/>`
const stroke = (d,color,width=2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const circ = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const at = (x,y,s,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})">${s}</g>`
const save = (name,w,h,body) => sharp(svg(w,h,body)).png().toFile(join(dir,name+'.png'))
const sun = circ(10,10,5,'#e5b548')+stroke('M10 1v2 M2 6l2 1 M17 7l2 -1 M1 14h18','#edc363',1.6)
const moon = path('M14 1A9 9 0 1 0 19 16A11 11 0 0 1 14 1Z','#d6b04e')
const segments = [[85,56,395,56],[12,143,468,143],[0,265,480,265],[16,333,464,333],[82,412,398,412],
  [303,67,303,139],[296,149,296,260],[305,205,462,205],[214,269,214,330],
  [325,269,325,330],[240,344,240,401]]
let bg = '<rect width="480" height="480" fill="black"/>'+segments.map(([x,y,a,b])=>stroke(`M${x} ${y}L${a} ${b}`,'#383b3c',1.45)).join('')
bg += text('~',98,122,15,'#999')
bg += `<rect x="237" y="156" width="47" height="24" rx="3" fill="#b6b6b6"/>`
bg += captions.map(([s,x,y,z,c])=>text(s,x,y,z,c)).join('')+text('°',125,79,22)
bg += at(179,75,stroke('M1 6h15q8 0 5 -6 M0 11h18 M5 16h7q7 0 5 4','#63b8df',2.8))
bg += at(226,110,path('M7 1C5 6 0 11 0 15a7 7 0 0 0 14 0C14 11 9 5 7 1Z','#83cce3'))
bg += at(311,73,path('M0 23L10 2l2 21Z M15 3h3v20h-3Z','#7bc4cb')+stroke('M18 6h4 M18 11h3 M18 16h4','#7bc4cb'))
bg += at(311,109,stroke('M4 2L1 19 M11 2L8 19 M18 2L15 19 M1 14h19','#4fbba1',3))
bg += [27,121].map((x,i)=>at(x,273,sun)+at(x,304,moon)+text(i?'↓':'↑',x+16,311,13,'#dbc260')).join('')
bg += at(234,302,circ(7,6,5,'#62b9df')+path('M0 20q0 -10 8 -10t8 10Z M19 9v4h4v3h-4v4h-3v-4h-3v-3h3V9Z','#62b9df'))
bg += at(280,304,path('M11 19L2 10C-3 2 5 -2 11 4C17 -2 25 2 20 10Z','#ec4860'))
bg += at(199,423,path('M11 0L1 12h7l-2 9 12 -15h-7Z','#f0d24b'))
await save('face',480,480,bg)
const cloud = path('M5 19C-1 19 -1 10 5 9C7 1 17 1 19 8C27 7 30 19 22 19Z','#c8d9ed')
const weather = {cloud, rain:cloud+stroke('M8 21l-2 4 M16 21l-2 4','#65b3dc'), sun:circ(13,12,8,'#edbc55')+stroke('M13 0v2 M1 12h2 M23 12h3 M13 22v2','#edbc55'), snow:cloud+text('***',13,22,12,'#bfe4ef'), unknown:text('?',13,13,20,'#666')}
const wxScale = conditionBox.w/28
for (const [k,s] of Object.entries(weather)) await save('wx-'+k,conditionBox.w,conditionBox.h,at(0,0,s,wxScale))
// Orthographic lunar disk: the terminator is the projection of a sunlit hemisphere.
function lunar(phase) {
  const a=phase*Math.PI/4, points=[]
  for(let j=-15;j<=15;j++){const r=Math.sqrt(225-j*j);points.push(`${16+(phase<=4?r:-r)},${16+j}`)}
  for(let j=15;j>=-15;j--){const r=Math.sqrt(225-j*j);points.push(`${16+(phase<=4?1:-1)*Math.cos(a)*r},${16+j}`)}
  return circ(16,16,15,'#303133')+`<defs><clipPath id="lit"><polygon points="${points.join(' ')}"/></clipPath></defs><g clip-path="url(#lit)">`+circ(16,16,15,'#c5c5c3')+[[20,9,4],[12,11,3],[23,22,4],[16,25,2],[7,18,3],[16,17,1.5]].map(([x,y,r])=>circ(x,y,r,'#a4a4a3')).join('')+'</g>'
}
for(let i=0;i<8;i++) await save('moon-'+i,32,32,lunar(i))
function digit(n,small=false,dim=false){
  return text(n,small?6.5:19,small?14:34,small?24:72,dim?'#939393':'#f6f6f6')
}
for(let i=0;i<10;i++){
  await save('time-'+i,38,74,digit(i)); await save('sec-'+i,38,74,digit(i,false,true))
  await save('wx-digit-'+i,13,29,digit(i,true))
  await save('compact-'+i,14,29,text(i,7,14,24,'#e0e2e3'))
}
await save('separator',7,29,text(':',3.5,14,24,'#e0e2e3'))
await save('degree',9,29,text('°',4.5,11,18,'#e0e2e3'))
await save('invalid',23,29,text('--',11.5,14,23,'#bababa'))
await save('minus',9,29,text('-',4.5,14,22))
await save('colon',10,74,at(0,0,circ(5,23,3.7,'#eee')+circ(5,46,3.7,'#eee')))
const sample = {yearDay:'DAY 352 / 365',stepGoal:'34%',alt:'-180m',pressure:'999hPa',weekday:'FRI',date:'2026-12-18',format:'24H',distance:'1.98km',cal:96,steps:2727,hard:'0h',pai:55,heart:73,rhr:60,hrv:53,sleep:80,stress:73,battery:'67%',
  temp:30,wind:7,uvi:2,humidity:78,low:'26°',high:'31°',rise:'06:59',set:'19:02',moonrise:'13:40',moonset:'01:18'}
let demo=bg+fields.map(([k,x,y,w,z,c])=>text(sample[k],x,y,z,c)).join('')
demo+=weatherFields.map(([k,t,x,y,w,format])=>text(sample[k],x,y,format?24:25,format?'#e0e2e3':undefined)).join('')+at(conditionBox.x,conditionBox.y,weather.rain,wxScale)+at(65,354,lunar(3))
for(const [i,n] of [...'171327'].entries()) demo+=at([18,56,113,151,208,246][i],185,digit(n,false,i>=4))
for(const x of [97,192]) demo+=at(x,185,circ(5,23,3.7,'#eee')+circ(5,46,3.7,'#eee'))
const disk=svg(480,480,`<defs><clipPath id="round"><circle cx="240" cy="240" r="240"/></clipPath></defs><g clip-path="url(#round)">${demo}</g>`)
await sharp(disk).png().toFile(join(dir,'../../preview.png'))
await sharp(disk).resize(324,324).png().toFile(join(dir,'icon.png'))
