import sharp from 'sharp'
import { zones,hitImage } from '../watchface/shortcuts.mjs'
import { access, mkdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { fields, metrics, fonts, clock, separators, levels, tabs, sleepTime, batterySlot, batteryState, warm } from '../watchface/layout.mjs'
import { copy, weekday, dateLabel, minutesLabel, distanceLabel, stressLabel, backgroundFor } from '../watchface/locale.mjs'

const root=fileURLToPath(new URL('../',import.meta.url)), out=root+'assets/t-rex-3/'
await mkdir(out,{recursive:true})
for(const [,,, ,w,h] of zones)
  await sharp({create:{width:w,height:h,channels:4,background:'#00000000'}}).png().toFile(out+hitImage(w,h))
const svg=(w,h,s)=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${s}</svg>`)
const text=(s,x,y,z,c='#f6f6f6',bold=600)=>`<text x="${x}" y="${y+z*.34}" text-anchor="middle" font-family="Arial,Hiragino Sans GB,sans-serif" font-weight="${bold}" font-size="${z}" fill="${c}">${s}</text>`
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const line=(x,y,a,b,c='#25272b',w=1.4)=>`<path d="M${x} ${y}L${a} ${b}" fill="none" stroke="${c}" stroke-width="${w}"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const save=(name,w,h,s)=>sharp(svg(w,h,s)).png().toFile(out+name+'.png')
const round=s=>`<defs><clipPath id="disk"><circle cx="240" cy="240" r="237.5"/></clipPath></defs><g clip-path="url(#disk)">${s}</g>`
const {x:bx,y:by,w:bw,h:bh}=batterySlot
function background(t){
let bg=[42,93,166,281,359].map(y=>line(0,y,480,y)).join('')+line(0,427,207,427)+line(273,427,480,427)
for(const [x,y,h] of [[122,93,73],[210,93,73],[321,93,73],[337,180,85],[181,359,68],[302,359,68]])bg+=line(x,y,x,y+h)
bg+=text(t.goal,190,29,16,warm.honey)
bg+=text('·',265,69,17,'#a6a6a7')+text(t.wind,326,69,15)
bg+=text(t.sleep,84,146,15,warm.peach)+text(t.burn,166,146,15,warm.orange)
for(const [s,x,y,c] of [[t.rise,232,115,warm.honey],[t.set,232,145,warm.honey],[t.uv,349,115,warm.peach],[t.humidity,349,145,warm.peach]])bg+=text(s,x,y,15,c,700)
for(const [x,key,c,ink='#101316'] of tabs)bg+=rect(x-32,295,64,22,c,4)+text(t[key],x,306,t===copy.en?13:15,ink,700)
bg+=dot(110,375,4.4,warm.peach)+`<path d="M101 389q0-16 10-10l3 6 6-6 3 3-9 10-5-6-1 5Z" fill="${warm.peach}"/>
<path d="M224 389l-9-9c-6-8 4-13 9-6 5-7 15-2 9 6Z" fill="${warm.rose}"/>`
bg+=text('▾',194,409,12,'#acafb2')+text('·',242,408,19)+text('▴',287,409,12,'#acafb2')
bg+=`<path d="M315 382h6l3-6 4 12 3-6h6" fill="none" stroke="${warm.rose}" stroke-width="2.5" stroke-linejoin="round"/>`
bg+=text(t.rhr,349,407,15,'#ced1d2')
bg+=rect(bx-2,by-2,bw+4,bh+4,'#d6d9dc',2)+rect(bx,by,bw,bh,'#232a28')+rect(bx+bw+2,by+4,3,6,'#d6d9dc',1)
return bg
}

const symbols={deg:'°',pct:'%',c:'°C',f:'°F',neg:'-',colon:':',invalid:'--',grade:'级'}
const fontfile=root+'fonts/MapleMono-SC-NF-Light.ttf'
await access(fontfile)
for(const ch of '0123456789:'){
  const [digitW,h,z,color]=fonts.time,w=ch===':'?14:digitW
  const {data,info}=await sharp({text:{text:`<span foreground="${color}">${ch}</span>`,
    font:`Maple Mono SC NF Light ${z}`,fontfile,dpi:72,rgba:true}}).png().toBuffer({resolveWithObject:true})
  if(info.width>w||info.height>h)throw new Error(`Clock glyph ${ch} exceeds ${w}x${h}`)
  await sharp({create:{width:w,height:h,channels:4,background:'#00000000'}})
    .composite([{input:data,left:Math.floor((w-info.width)/2),top:Math.floor((h-info.height)/2)}])
    .png().toFile(out+(ch===':'?'separator':'time_'+ch)+'.png')
}
function glyph(group,k){
  const [digitW,h,z,color]=fonts[group]
  const s=symbols[k]||k, w=({grade:16,deg:8,pct:Math.ceil(z*.9),c:z,f:z,neg:8,colon:6,invalid:22})[k]||digitW
  const body=`<g transform="translate(${w/2} 0)">${text(s,0,h/2,k==='grade'?15:z,color,700)}</g>`
  return {w,h,body}
}
for(const group of Object.keys(fonts).filter(g=>g!=='time'))for(const k of [...'0123456789',...Object.keys(symbols)]){
  const {w,h,body}=glyph(group,k); await save(group+'_'+k,w,h,body)
}
// Remove the retired generated atlas when upgrading an existing workspace.
for(let i=0;i<30;i++)await rm(out+`moon_${i}.png`,{force:true})
for(let i=0;i<10;i++)await rm(out+`sec_${i}.png`,{force:true})
for(const src of ['tap_290x113.png','tap_152x113.png'])await rm(out+src,{force:true})
for(const [name,,, ,w,h,count] of levels)for(let i=0;i<count;i++){
  const filename=name+'_'+i+'.png'
  await sharp(root+'../field-gauge/assets/t-rex-3/'+filename).resize(w,h,{fit:'contain',background:'#00000000'})
    .recomb([[.68,.44,.10],[.19,.71,.12],[.08,.12,.60]]).png().toFile(out+filename)
}
const battery=batteryState(75)
for(const lang of ['zh','en']){
const bg=background(copy[lang])
await save(backgroundFor(lang).slice(0,-4),480,480,rect(0,0,480,480,'black')+round(bg))
const sample={goal:'108%',sleepTime:sleepTime(452),burnTime:minutesLabel(lang,'35'),week:weekday(7,lang),date:dateLabel(lang,2,8),distanceUnit:distanceLabel(lang,false),distance:'5.30',stressLabel:stressLabel(lang,47),min:'56',max:'94',battery:battery.text,sleep:'82',rhr:'60',
  temp:'22c',low:'16d',high:'25d',wind:lang==='zh'?'2级':'2',rise:'06:30',set:'06:30',uv:'4',humidity:'42%',steps:'8670',cal:'280',charge:'67',stress:'47',hr:'86'}
let demo=rect(0,0,480,480,'black')+bg+rect(bx,by,battery.width,bh,warm.honey)
for(const [k,x,y,,size,c] of fields)demo+=text(sample[k],x,y,size,c)
const put=(s,x,y)=>`<g transform="translate(${x} ${y})">${s}</g>`
for(const [k,,x,y,group] of metrics){
  const gs=[...sample[k]].map(v=>glyph(group,({d:'deg','%':'pct',':':'colon','级':'grade'})[v]||v))
  let left=x-gs.reduce((a,g)=>a+g.w,0)/2
  for(const g of gs){demo+=put(g.body,left,y-g.h/2);left+=g.w}
}
const layers=[{input:svg(480,480,round(demo))},...levels.map(([key,,left,top])=>({input:out+key+'_0.png',left,top}))]
for(const [key,x,y,g] of clock)for(const [i,n] of [...({hour:'10',minute:'09',second:'36'})[key]].entries())
  layers.push({input:out+g+'_'+n+'.png',left:x+i*fonts[g][0],top:y})
for(const [left,top] of separators)layers.push({input:out+'separator.png',left,top})
const png=await sharp({create:{width:480,height:480,channels:4,background:'#00000000'}}).composite(layers).png().toBuffer()
const stem=lang==='zh'?'preview':'preview-en'
for(const [size,path] of [[480,root+stem+'.png'],[324,out+`preview_${lang==='zh'?'sc':'en'}.png`],[360,root+stem+'-360.png']])
  await sharp(png).resize(size,size).png().toFile(path)
}
