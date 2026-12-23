import { copy } from './locale.mjs'
// [destination kind, Zepp constant suffix, x, y, width, height].
// Split the top and bottom rows around the system status and voice indicators.
export const zones=[
  ['data','STEP',145,14,74,28], ['data','STEP',262,14,68,28],
  ['app','WEATHER',97,52,290,40],
  ['app','SLEEP',44,94,78,71], ['data','FAT_BURNING',123,94,87,71],
  ['app','SUN_AND_MOON',211,94,110,71], ['app','WEATHER',322,94,109,71],
  ['app','ALARM',15,167,321,113], ['app','CALENDAR',338,167,127,113],
  ['data','STEP',20,282,86,76], ['data','DISTANCE',106,282,89,76],
  ['data','CAL',195,282,90,76], ['app','SLEEP',285,282,88,76],
  ['data','BIO_CHARGE',373,282,87,76],
  ['app','PRESSURE',66,360,115,66], ['app','HR',182,360,120,47],
  ['app','HR',182,407,42,4], ['app','HR',256,407,46,4],
  ['app','HR',303,360,109,66],
  ['data','BATTERY',149,428,59,34], ['data','BATTERY',273,428,59,34]
]
export const hitImage=(w,h)=>`tap_${w}x${h}.png`

export function installShortcuts(ui,router,notify,getLocale=()=>'zh'){
  for(const [kind,target,x,y,w,h] of zones){
    const src=hitImage(w,h), props={x,y,w,h,show_level:ui.show_level.ONLY_NORMAL}
    if(kind==='data' && typeof ui.data_type[target]==='number'){
      ui.createWidget(ui.widget.IMG_CLICK,{...props,src,type:ui.data_type[target]})
      continue
    }
    ui.createWidget(ui.widget.BUTTON,{...props,text:'',normal_src:src,press_src:src,click_func:()=>{
      const appId=kind==='app'?router['SYSTEM_APP_'+target]:undefined
      try{
        if(typeof appId==='number' && router.checkSystemApp({appId})!==false){
          router.launchApp({appId,native:true})
          return
        }
      }catch(_){ /* Some firmware versions do not expose the system app. */ }
      notify({content:copy[getLocale()].unsupported})
    }})
  }
}
