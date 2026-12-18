// Coordinates are shared by the watch renderer and the 480 px store artwork.
// Each field is [key, horizontal center, vertical center, width, font size, color].
export const fields = [
  ['yearDay',191,27,54,23,'#ede7d6'], ['yearTotal',289,27,54,23,'#ede7d6'],
  ['stepGoal',332,365,136,26,'#adff87'],
  ['alt',381,87,91,26], ['pressure',386,121,105,26],
  ['weekday',53,168,55,25,'#ffab67'], ['date',160,168,141,23,'#bfbfbf'],
  ['format',260,168,47,19,'#151515'],
  ['distance',348,165,89,23], ['cal',428,165,61,25],
  ['steps',343,224,87,25], ['hard',425,224,64,23],
  ['heart',291,286,50,26],
  ['rhr',362,286,55,26],
  ['sleep',135,365,58,25], ['stress',203,365,62,25]
]
// The firmware renders these from its weather cache even without a companion app.
export const weatherFields = [
  ['temp','WEATHER_CURRENT',99,92,72,'temperature'], ['wind','WIND',219,92,28],
  ['uvi','UVI',201,121,27], ['humidity','HUMIDITY',260,121,40],
  ['low','WEATHER_LOW',65,122,60,'degree'], ['high','WEATHER_HIGH',130,122,60,'degree'],
  ['rise','SUN_RISE',83,284,67,'time'], ['set','SUN_SET',177,284,67,'time'],
  ['moonrise','MOON_RISE',83,314,67,'time'], ['moonset','MOON_SET',177,314,67,'time'],
  ['hrv','HRV',423,286,55], ['charge','BIO_CHARGE',245,286,49]
]
export const captions = [
  ['DAY',191,48,12,'#d5dcdf'], ['TOTAL',289,48,12,'#d5dcdf'],
  ['WIND',252,94,14,'#d5dcdf'], ['UVI',176,122,16,'#d3a5ff'], ['%',288,122,19,'#dee7ea'],
  ['DISTANCE',347,193,15,'#ffe579'], ['KCAL',428,193,15,'#ffa788'],
  ['STEPS',343,251,16,'#9cffad'], ['GO HARD',425,251,15,'#e5fa82'],
  ['RHR',362,316,16,'#ff919b'], ['HRV',423,316,16,'#a0e7ff'],
  ['SLEEP',135,389,15,'#dcbaff'], ['STRESS',203,389,15,'#9effdf'], ['STEP GOAL',332,389,15,'#9cffad']
]
export const conditionBox = { x:137, y:78, w:32, h:30 }

// Mirrored columns leave the center clear for the system voice overlay.
export function batteryParts(value) {
  const parts=[]
  if(value==='--') parts.push(['data_invalid',23])
  else {
    for(const n of String(value)) parts.push(['font_data_'+n,13])
    parts.push(['percent',21])
  }
  let x=Math.round(304-parts.reduce((sum,p)=>sum+p[1],0)/2)
  return [{name:'bolt',width:56,x:148,y:426},...parts.map(([name,width])=>{
    const pos={name,width,x,y:426}
    x+=width
    return pos
  })]
}
