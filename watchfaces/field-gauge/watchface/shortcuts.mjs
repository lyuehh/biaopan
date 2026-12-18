// Keep the system indicators at the top and bottom outside the hit rectangles.
// Native data shortcuts request a metric-specific destination, not a guessed URL.
export const shortcuts = [
  ['app','CALENDAR',151,6,66,52], ['app','CALENDAR',263,6,66,52],
  ['app','WEATHER',42,64,260,78], ['app','ALTIMETER',303,65,142,77],
  ['app','CALENDAR',20,145,214,39],
  ['data','DISTANCE',298,145,97,58], ['data','CAL',395,145,69,58],
  ['data','STEP',298,205,91,58], ['data','FAT_BURNING',389,205,84,58],
  ['app','SUN_AND_MOON',16,266,197,65],
  ['data','BIO_CHARGE',215,266,51,65], ['app','HR',266,266,123,65],
  ['data','HRV',389,266,71,65],
  ['app','SUN_AND_MOON',56,339,47,58], ['app','SLEEP',104,336,65,64],
  ['app','PRESSURE',169,336,70,64], ['data','STEP',242,336,167,64],
  ['data','BATTERY',143,413,63,48], ['data','BATTERY',274,413,67,48]
]
export const hitImage = (w,h)=>`tap_${w}x${h}.png`

export function installShortcuts(ui,router,notify) {
  for(const [kind,target,x,y,w,h] of shortcuts){
    const src=hitImage(w,h)
    const props={x,y,w,h,show_level:ui.show_level.ONLY_NORMAL}
    if(kind==='data' && typeof ui.data_type[target]==='number'){
      ui.createWidget(ui.widget.IMG_CLICK,{...props,src,type:ui.data_type[target]})
      continue
    }
    ui.createWidget(ui.widget.BUTTON,{...props,text:'',normal_src:src,press_src:src,
      click_func:()=>{
        const appId=kind==='app'?router['SYSTEM_APP_'+target]:undefined
        try{
          if(typeof appId==='number' && router.checkSystemApp({appId})!==false){
            router.launchApp({appId,native:true})
            return
          }
        }catch(_){ /* A system app may be absent on a regional firmware. */ }
        notify({content:'当前固件不支持此详情入口'})
      }
    })
  }
}
