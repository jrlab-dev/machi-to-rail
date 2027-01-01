// Airflow and rotor run on the audio clock. Game events supply the load and the nozzle position.
let ctx,bus,gate,noise,motor,enabled=false,away=false
const active=new Set(),impacts=new Set()
let inCut=false
const buttons=document.querySelectorAll('[data-sound]')
const isOn=()=>enabled&&!away
export {isOn}
let silent=new URLSearchParams(location.search).get('sound')==='0'
export const muted=()=>silent
const mix=(param,v,t,s)=>{param.cancelScheduledValues(t);param.setTargetAtTime(v,t,s)}
function gain(to,level=1){
 const g=ctx.createGain();g.gain.value=level;g.connect(to);return g
}
function filter(to,type,f,q){
 const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;n.connect(to);return n
}
function air(){
 const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;return src
}
function engine(){
 const bed=gain(bus,.69)
 const power=gain(bed,0),whine=gain(power,.026),rumble=gain(power,.061)
 const intake=filter(gain(power,.42),'bandpass',880,.85)
 const exhaust=filter(gain(power,.14),'bandpass',3000,.98)
 const hiss=air();hiss.connect(intake);hiss.connect(exhaust);hiss.start()
 const rotors=[rumble,whine,gain(power,.016)].map((g,i)=>{
  const n=ctx.createOscillator();n.type=i===0?'triangle':'sine'
  n.frequency.value=[80,170,400][i];n.connect(g);n.start();return n
 })
 const wobble=ctx.createOscillator()
 wobble.frequency.value=4.8
 const mod=gain(rotors[2].frequency,6);wobble.connect(mod);wobble.start()
 // A small, higher motor follows the helper, independent of the main fan.
 const tiny=gain(bed,0),wheel=ctx.createOscillator()
 wheel.frequency.value=674;wheel.connect(gain(tiny,.018));wheel.start()
 hiss.connect(filter(gain(tiny,.14),'bandpass',2210,1.2))
 let last='',spin=false
 function drive(i,running,under,load,moving=false,helper=false,force=false){
  const t=ctx.currentTime,on=isOn()&&running
  const toy=isOn()&&helper
  const state=[on?i:-1,on&&under,on&&load,on&&moving,toy].join('/')
  if(!force&&state===last)return
  last=state
  mix(tiny.gain,toy?1:0,t,.04)
  const [rpm,high,mid,top,level]=[[142,568,810,2560,.7],[202,814,1210,3380,.68],[87,354,590,1850,1.03],[247,982,1420,3800,.56],[126,478,708,2080,.5]][i]
  const rate=(under?1.09:1)*(1-.075*load)*(moving?1:.93)
  const glide=on?(spin?.065:.09):.16
  if(on&&!spin){
   puff(410,1360,.18,.32)
  }
  spin=on
  const f=on?rate:.44
  ;[rpm,rpm*2.016,high].forEach((hz,j)=>mix(rotors[j].frequency,hz*f,t,glide))
  mix(intake.frequency,mid*(under?.72:1)*rate,t,glide)
  mix(exhaust.frequency,top*rate,t,glide)
  mix(whine.gain,i===2?.064:.024,t,.04)
  mix(rumble.gain,i===2?.11:.067,t,.04)
  mix(power.gain,on?level*(under?.87:1)*(moving?1:.64):0,t,on?.041:.082)
 }
 function duck(){
  const t=ctx.currentTime
  mix(bed.gain,.21,t,.013)
  bed.gain.setTargetAtTime(.69,t+.185,.068)
 }
 return {drive,duck}
}
function setup(){
 ctx=new AudioContext()
 ctx.onstatechange=update
 gate=gain(ctx.destination,0)
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-14;limiter.knee.value=8;limiter.ratio.value=6
 limiter.attack.value=.003;limiter.release.value=.14;limiter.connect(gate)
 voiceBus=gain(limiter,1.28)
 bus=gain(limiter,1.14)
 noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 motor=engine()
}
function strike(source,amp,at,dur,peak,attack){
 const g=amp.gain
 g.setValueAtTime(0,at);g.linearRampToValueAtTime(peak,at+attack)
 g.exponentialRampToValueAtTime(.00005,at+dur)
 if(inCut)impacts.add(source)
 active.add(source)
 source.onended=()=>{active.delete(source);impacts.delete(source);source.disconnect();amp.disconnect()}
 source.start(at,source.buffer?Math.random():0);source.stop(at+dur+.015)
}
function tone(a,b,d,level,delay=0,wave='sine',attack=.007){
 const o=ctx.createOscillator(),g=gain(bus,0),t=ctx.currentTime+delay
 o.type=wave;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d*.84)
 o.connect(g);strike(o,g,t,d,level,attack)
}
function puff(a,b,d,level,delay=0,q=1.3){
 const src=air(),g=gain(bus,0),f=filter(g,'bandpass',a,q),t=ctx.currentTime+delay
 f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d*.73)
 src.connect(f);strike(src,g,t,d,level,d*.28)
}
function click(delay=0){
 puff(3400,740,.056,.47,delay)
 tone(420,150,.066,.09,delay,'triangle')
}
function turbine(){
 puff(190,950,.53,.55);puff(810,160,.76,.65,.23)
 tone(112,43,1.05,.23,0,'triangle',.06)
 tone(218,81,.86,.084,.015,'triangle',.05)
 for(let i=0;i<3;i++)tone(150,64,.25,.115,.19+i*.16)
}
export function drive(...args){if(ctx)motor.drive(...args)}
// Keep the current transformation in control even while a clip is loading.
const calls=new Map()
let voiceBus,speaker,sequence=0
function prepareCalls(decoder=ctx){
 for(const [index,name] of ['filter','cyclone','hole','stick','robo','ham',...(decoder===ctx?['care-stick','care-robo','bin-voices']:[])].entries()){
  if(calls.has(index))continue
  const path=new URL((index<6?'./call-':'./')+name+'.mp3',import.meta.url)
  if(index>=2&&index<8)path.searchParams.set('v',index===4||index===7?'voice2':'voice3')
  calls.set(index,fetch(path).then(response=>{
   if(!response.ok)throw Error('voice')
   return response.arrayBuffer()
  }).then(data=>decoder.decodeAudioData(data)).catch(()=>{calls.delete(index);return null}))
 }
}
// Decode before the first 3D cut-in can occupy the main thread.
// The offline decoder does not open an output device.
if(!silent&&typeof OfflineAudioContext==='function'){
 try{prepareCalls(new OfflineAudioContext(1,1,44100))}catch{/* Retry on the first gesture. */}
}
function silenceCall(){
 sequence++
 if(speaker){speaker.stop();speaker=null}
 mix(bus.gain,1.14,ctx.currentTime,.03)
}
// One voice at a time. Changing form always interrupts an earlier report.
const reports={
 empty:[[6,0,2.18],[7,0,.8]],
 charging:[[6,3.52,1.19],[7,3.73,.98]],
 ready:[[6,5.25,.65],[7,5.9,1.34]],
 // Filter, cyclone, black hole, stick, robot. Stick keeps its original clip.
 bin:[[8,0,1.85],[8,1.9,1.85],[8,3.8,1.85],[6,8.6,1.34],[8,5.7,1.85]]
}
export function report(event,id){
 if(!ctx||!isOn())return
 announce(...reports[event][event==='bin'?id:Number(id===4)],.06)
}
async function announce(index,offset=0,duration,delay=.38){
 silenceCall()
 if(!calls.has(index))prepareCalls()
 const ticket=sequence,when=ctx.currentTime+delay
 const clip=await calls.get(index)
 if(!clip||ticket!==sequence||!isOn())return
 const at=Math.max(ctx.currentTime,when)
 const source=ctx.createBufferSource()
 source.buffer=clip;source.connect(voiceBus)
 speaker=source
 source.onended=()=>{if(speaker===source)speaker=null;source.disconnect()}
 bus.gain.setTargetAtTime(.31,Math.max(0,at-.015),.024)
 bus.gain.setTargetAtTime(1.14,at+(duration??clip.duration)-.055,.066)
 source.start(at,offset,duration??clip.duration)
}
function assemble(){
 click(.32);click(.52);click(.69)
 puff(420,2500,.32,.21,.38)
 tone(158,60,.21,.13,.82,'sine',.005)
}
export function cue(type,n=0){
 if(!isOn()||!ctx)return
 if(['crumb','fluff','leaf','brush','echo','jam'].includes(type))motor.duck()
 if(type==='switch'||type==='toy'){
  for(const source of impacts)source.stop()
  impacts.clear()
 }
 inCut=['switch','toy','strike','land'].includes(type)
 switch(type){
 case 'strike':
  puff(3900,340,.17,.52,0,.86)
  tone(n===5?340:194,54,.27,.24,0,'triangle',.003)
  break
 case 'land':
  puff(1580,94,.31,.44,0,.72)
  tone(n===2?122:168,n===2?36:56,.32,.22,0,'sine',.003)
  click(.045)
  if(n===5)tone(1290,2220,.144,.068,.056,'triangle')
  break
 case 'switch':
  announce(n)
  click();click(.068)
  if(n!==undefined)assemble()
  puff(2350,310,.17,.31,.145)
  tone([169,218,118,340,270][n],68,.18,.12,.19,'sine',.004)
  if(n===3)puff(900,4050,.23,.28,.08)
  if(n===4)tone(1090,1580,.085,.048,.27,'triangle',.01)
  if(n===2)turbine()
  else{puff(420,1250+n*520,.32,.46,.065);tone(145+n*85,382+n*207,.25,.067,.078,'triangle',.046)}
  break
 case 'crumb':
  puff(600,2600,.135,.27)
  for(let i=0;i<5;i++){
   const f=570+Math.random()*820
   tone(f,f*.53,.084,.122,.05+i*.032,'triangle',.002)
   tone(f*.37,f*.26,.067,.071,.052+i*.032,'sine',.002)
   puff(f*3,f,.045,.39,.045+i*.024)
  }
  break
 case 'fluff':
  puff(550,2240,.204,.54);tone(211,572,.2,.127,.01,'sine',.045)
  tone(430,137,.125,.135,.12)
  break
 case 'leaf':
  for(let i=0;i<6;i++)puff(4900-i*450,1100,.103,.38,.039*i,.87)
  tone(296,132,.12,.094,.135,'triangle')
  break
 case 'brush':puff(1850,450,.22,.45,0,.65);break
 case 'full':
  tone(265,87,.29,.15,.1,'triangle');click(.24)
  puff(840,270,.26,.43,.16);break
 case 'ready':click();tone(636,867,.17,.066,.066);break
 case 'poco':
  puff(1080,3600,.114,.19)
  tone(740,1230,.11,.049,.018,'triangle',.01)
  break
 case 'toy':case 'echo':{
  if(type==='toy'){announce(5);assemble()}
  const f=type==='toy'?630:Math.min(1450,n*1.84)
  const d=type==='toy'?.095:.072
  tone(f,f*1.44,d,.079,0,'triangle',.013)
  tone(f*1.15,f*.81,d*1.42,.078,d*.94,'triangle',.008)
  break
 }
 case 'jam':
  puff(520,2730,.25,.72);tone(480,94,.3,.14,0,'triangle')
  tone(150,42,.4,.23,.21);click(.32)
  puff(460,1320,.2,.47,.7);tone(328,878,.19,.11,.74)
  tone(146,73,.18,.13,1.04);break
 case 'clear':
  puff(860,4200,.49,.24)
  for(let i=0;i<9;i++){
   const f=880+Math.random()*1620
   tone(f,f*1.08,.34,.032,i*.049)
  }
  break
 case 'boss':turbine();break
 }
 inCut=false
}
export function stop(){
 if(!ctx)return
 silenceCall()
 motor.drive(0,false,false,0,false,false,true)
 for(const node of active)node.stop()
 active.clear()
}
function gateAudio(){
 if(!ctx)return
 if(!isOn())stop()
 mix(gate.gain,isOn()?1:0,ctx.currentTime,.006)
}
function update(){
 const playing=enabled&&ctx?.state==='running'
 for(const b of buttons){
  b.textContent=playing?'音 ON':enabled?'音を再開':silent?'音 OFF':'音を出す'
  b.setAttribute('aria-pressed',String(playing))
  b.setAttribute('aria-label',playing?'音を消す':'音を出す（AI生成音声）')
 }
}
function lost(){away=true;gateAudio()}
function back(){away=document.hidden;gateAudio();if(!away)wake()}
window.addEventListener('blur',lost)
window.addEventListener('focus',back)
window.addEventListener('pagehide',lost)
window.addEventListener('pageshow',back)
document.addEventListener('visibilitychange',()=>document.hidden?lost():back())
function wake(){
 if(!enabled||document.hidden||!ctx)return
 if(away){away=false;gateAudio()}
 if(ctx.state!=='running')ctx.resume().then(update,update)
}
function start(){
 try{
  if(!ctx)setup()
  enabled=true;silent=false;away=document.hidden
  wake();gateAudio();update()
  prepareCalls();cue('ready')
 }catch{
  enabled=false;update()
  for(const b of buttons)b.textContent='音を再試行'
 }
}
for(const b of buttons)b.onclick=()=>{
 if(!enabled||ctx?.state!=='running'){start();return}
 enabled=false;silent=true;gateAudio();update()
}
// Start on a real play gesture. Mobile browsers may unlock on release.
function interact(e){
 if(document.hidden||e.target.closest?.('[data-sound]'))return
 if(enabled){wake();return}
 if(silent||document.querySelector('dialog[open]'))return
 const play=e.type==='keydown'?/^(Arrow(Up|Down|Left|Right)|[1-5])$/.test(e.key):
  e.target.closest?.('#stage > canvas,#tools button,#toy,#sand,#low,#power button')
 if(play)start()
}
for(const event of ['pointerdown','pointerup','touchend','keydown','click']){
 window.addEventListener(event,interact,{capture:true,passive:true})
}
update()
