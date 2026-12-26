// The drive throws a weighted belt tensioner over centre. It stays latched
// until the rotor stops. A hand push is speed-limited, so a heavy rim stores
// more energy at release. The stream can keep accelerating a paddle wheel.
// Units: radians, seconds, and relative inertia and torque.
const turn=2*Math.PI
const load={
  latchWork:40,
  batchAngle:3*turn,
  torque:4,
  handSpeed:7.5,
  streamSpeed:6,
  streamTorque:12
}
const rotors=new Map([
  ['WHEEL', {inertia:1}],
  ['FLYWHEEL', {inertia:3}],
  ['WATERWHEEL', {inertia:2.5,stream:true}]
])

const energy=(rotor,speed)=>rotor.inertia*speed*speed/2
export function engages(word){
  const rotor=rotors.get(word)
  return !!rotor&&energy(rotor,rotor.stream?load.streamSpeed:load.handSpeed)>=load.latchWork
}
export function createMill(){
  return {angle:0,shaft:0,speed:0,progress:0,rotor:null,attempted:false,latched:false,tension:0}
}
export function fitsAxle(word){
  return rotors.has(word)
}
function mount(m,word){
  const rotor=rotors.get(word)
  const next=rotor?word:null
  // Ground grain and shaft position persist. The outgoing wheel takes
  // its momentum with it, and the tensioner drops back down.
  if(next!==m.rotor){
    m.speed=m.tension=m.angle=0
    m.attempted=m.latched=false
    m.rotor=next
  }
  return rotor
}
function tension(m,rotor){
  const lift=energy(rotor,m.speed)/load.latchWork
  m.latched=m.speed>0&&(m.latched||lift>=1)
  m.tension=m.latched?1:lift
}
export function crank(m,word){
  const rotor=mount(m,word)
  if(!rotor||rotor.stream||m.progress>=1)return false
  m.attempted=true
  m.speed=load.handSpeed
  tension(m,rotor)
  return true
}

// Integrate separately before and after the belt catches, including when a
// single long frame covers the entire run-up and all three grinding turns.
export function advanceMill(m,word,dt){
  const rotor=mount(m,word)
  if(!rotor||!Number.isFinite(dt)||dt<=0)return false
  const target=rotor.stream?load.streamSpeed:0
  const acceleration=((rotor.stream?load.streamTorque:0)-load.torque)/rotor.inertia
  const ramp=Math.min(dt,(target-m.speed)/acceleration)
  const speed=ramp<dt?target:m.speed+acceleration*ramp
  const distance=(m.speed+speed)*ramp/2+speed*(dt-ramp)
  let travel=m.latched?distance:0
  if(!m.latched&&rotor.stream&&energy(rotor,speed)>=load.latchWork){
    const runUp=(load.latchWork-energy(rotor,m.speed))/(rotor.inertia*acceleration)
    travel=Math.max(0,distance-runUp)
  }
  m.angle=(m.angle+distance)%turn
  m.shaft=(m.shaft+travel)%turn
  m.speed=speed
  tension(m,rotor)
  if(!travel||m.progress>=1)return false
  m.progress=Math.min(1,m.progress+travel/load.batchAngle)
  return m.progress===1
}
