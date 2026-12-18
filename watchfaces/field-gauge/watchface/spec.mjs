export const moonCount=30
export const clockOrigin={x:18,y:185}
export const digitsName=(prefix,n)=>`${prefix}_${n}.png`

export function formatDistance(meters,imperial=false){
  if(!Number.isFinite(meters)||meters<0)return '--'
  const n=meters/(imperial?1609.344:1000)
  // Choose the precision after rounding at each display boundary.
  const value=n<9.995?n.toFixed(2):n<99.95?n.toFixed(1):n<9999.5?n.toFixed(0):null
  return value===null?'--':value+(imperial?'mi':'km')
}
