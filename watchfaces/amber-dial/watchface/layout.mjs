// Coordinates are shared by the watch renderer and the 480 px store artwork.
// Each field is [key, horizontal center, vertical center, width, font size, color].
export const fields = [
  ['yearDay',240,34,170,20,'#cac5b6'], ['stepGoal',332,368,136,29,'#a5db95'],
  ['alt',381,87,91,26], ['pressure',386,121,105,26],
  ['weekday',53,168,55,25,'#dd8154'], ['date',160,168,141,23,'#bfbfbf'],
  ['format',260,168,47,19,'#151515'],
  ['distance',348,165,89,23], ['cal',428,165,61,25],
  ['steps',343,224,87,25], ['hard',425,224,64,23],
  ['pai',245,286,49,26], ['heart',291,286,50,26],
  ['rhr',362,286,55,26],
  ['sleep',135,368,58,28], ['stress',203,368,62,28], ['battery',249,433,65,24]
]
// The firmware renders these from its weather cache even without a companion app.
export const weatherFields = [
  ['temp','WEATHER_CURRENT',99,86,50], ['wind','WIND',219,86,28],
  ['uvi','UVI',201,121,27], ['humidity','HUMIDITY',260,121,40],
  ['low','WEATHER_LOW',70,122,51,'degree'], ['high','WEATHER_HIGH',125,122,51,'degree'],
  ['rise','SUN_RISE',83,284,67,'time'], ['set','SUN_SET',177,284,67,'time'],
  ['moonrise','MOON_RISE',83,314,67,'time'], ['moonset','MOON_SET',177,314,67,'time'],
  ['hrv','HRV',423,286,55]
]
export const captions = [
  ['WIND',252,88,14,'#aaaeb1'], ['UVI',168,122,20,'#9870e8'], ['%',288,122,19,'#bcbfc1'],
  ['DISTANCE',347,193,15,'#dfc66b'], ['KCAL',428,193,15,'#df8d75'],
  ['STEPS',343,251,16,'#87cd8c'], ['GO HARD',425,251,15,'#c3d36e'],
  ['RHR',362,316,16,'#e25d66'], ['HRV',423,316,16,'#90c3dc'],
  ['SLEEP',135,394,15,'#a685dc'], ['STRESS',203,394,15,'#8ecdbd'], ['STEP GOAL',332,394,15,'#87cd8c']
]
export const conditionBox = { x:135, y:72, w:32, h:30 }
