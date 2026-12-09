// Sounds of the glass lift in the sea-city tower, synthesised with Web Audio
// (no recorded files). The timing follows island-ship-visit.mjs: in the 'up'
// and 'down' phases the doors close over 0-1 s, the car travels 1-21 s and the
// doors open over 21-22 s.
const smooth=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
// Travel speed as a share of the top speed, from the eased height curve.
export function liftTravelSpeed(seconds){
  const t=(seconds-1)/20;
  return t<=0||t>=1?0:6*t*(1-t)/1.5;
}
// Discrete sounds crossed between two moments of the same ride phase.
export function liftEvents(phase,from,to){
  if(phase!=='up'&&phase!=='down'||!(to>from)||to-from>3)return [];
  const out=[];
  for(const [at,name] of [[0,'close'],[.93,'thud'],[20.55,'chime'],[21,'open']])
    if(from<at&&to>=at)out.push(name);
  return out;
}
export function createLiftAudio(context,output){
  const bus=context.createGain(),tone=context.createBiquadFilter();
  tone.type='lowpass';tone.frequency.value=12000;tone.Q.value=.4;
  bus.gain.value=1;bus.connect(tone);tone.connect(output);
  const noise=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
  {const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  let hum=null,last=null;
  // Travel: a quiet motor hum only (no wind hiss). The second tone is high
  // enough for small phone speakers to carry.
  function startHum(){
    const t=context.currentTime,gain=context.createGain();gain.gain.value=0;gain.connect(bus);
    const motor=context.createOscillator(),motorTone=context.createBiquadFilter(),motorGain=context.createGain();
    motor.type='sawtooth';motor.frequency.value=52;motorTone.type='lowpass';motorTone.frequency.value=170;
    motorGain.gain.value=0;motor.connect(motorTone);motorTone.connect(motorGain);motorGain.connect(gain);
    const whine=context.createOscillator(),whineGain=context.createGain();
    whine.type='sine';whine.frequency.value=156;whineGain.gain.value=0;whine.connect(whineGain);whineGain.connect(gain);
    motor.start(t);whine.start(t);gain.gain.setTargetAtTime(1,t,.08);
    hum={gain,motor,motorGain,whine,whineGain};
  }
  function stopHum(){
    if(!hum)return;const t=context.currentTime,h=hum;hum=null;
    h.gain.gain.cancelScheduledValues(t);h.gain.gain.setTargetAtTime(0,t,.06);
    h.motor.stop(t+.4);h.whine.stop(t+.4);h.whine.onended=()=>h.gain.disconnect();
  }
  // Door panels sliding: a soft geared whirr that rises and falls over the stroke.
  function door(){
    const t=context.currentTime,src=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain();
    src.buffer=noise;f.type='bandpass';f.frequency.setValueAtTime(240,t);f.frequency.linearRampToValueAtTime(330,t+.9);f.Q.value=1.4;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11,t+.18);g.gain.setValueAtTime(.11,t+.7);g.gain.linearRampToValueAtTime(0,t+.98);
    src.connect(f);f.connect(g);g.connect(bus);src.start(t,Math.random());src.stop(t+1.05);src.onended=()=>g.disconnect();
  }
  // The two panels meeting.
  function thud(){
    const t=context.currentTime,o=context.createOscillator(),g=context.createGain();
    o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(48,t+.14);
    g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+.2);o.onended=()=>g.disconnect();
  }
  // Arrival bell: one clear "pong" with a few bell partials.
  function chime(){
    const t=context.currentTime,g=context.createGain();g.connect(bus);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+2.2);
    for(const [f,a] of [[880,1],[1760,.22],[2640,.07],[3520,.03]]){
      const o=context.createOscillator(),p=context.createGain();o.type='sine';o.frequency.value=f;p.gain.value=a;
      o.connect(p);p.connect(g);o.start(t);o.stop(t+2.3);
    }
    setTimeout(()=>g.disconnect(),2600);
  }
  const play={close:door,open:door,thud,chime};
  function update(state){
    const phase=state?.phase,seconds=state?.seconds??0,riding=phase==='up'||phase==='down';
    for(const name of last&&last.phase===phase?liftEvents(phase,last.seconds,seconds):
      riding?liftEvents(phase,-.01,seconds):[])play[name]();
    last={phase,seconds};
    const t=context.currentTime;
    // From outside the tower the car is far and behind glass and steel.
    tone.frequency.setTargetAtTime(state?.outside?750:12000,t,.12);
    bus.gain.setTargetAtTime(state?.outside?.45:1,t,.12);
    if(!riding){stopHum();return;}
    if(!hum)startHum();
    const speed=liftTravelSpeed(seconds),idle=smooth((seconds-.6)/.5)*(1-smooth((seconds-21)/.6));
    hum.motorGain.gain.setTargetAtTime(.035*idle+.11*speed,t,.08);
    hum.motor.frequency.setTargetAtTime(48+20*speed,t,.1);
    hum.whineGain.gain.setTargetAtTime(.006*idle+.022*speed,t,.1);
    hum.whine.frequency.setTargetAtTime(144+60*speed,t,.1);
  }
  function reset(){stopHum();last=null;}
  return {update,reset};
}
