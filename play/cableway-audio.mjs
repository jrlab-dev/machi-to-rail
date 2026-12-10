// Sounds of the funicular and the ropeway on the mountain line, synthesised with Web Audio (no recorded files).
// Everything follows the two timetables (cableCarFrame / ropewayFrame), so the sounds come from the clock alone:
// a bell before the funicular leaves, a chime before the ropeway leaves, doors, the running noise and the arrival.
import {cableCarFrame,CABLE_TIMING} from './cable-car-data.mjs?v=cable-1';
import {ropewayFrame,ROPEWAY_TIMING,ROPEWAY_TOWERS,ROPEWAY_HANG,ropewayArc} from './ropeway-data.mjs?v=ropeway-1';
const clamp=v=>Math.max(0,Math.min(1,v));
// Moments within each half round trip (one stop and one run), in seconds after the car or cabin has stopped.
const CD=CABLE_TIMING.dwell,RD=ROPEWAY_TIMING.dwell;
export const CABLE_EVENTS=[[0,'arrive'],[.15,'open'],[CD-7,'bell'],[CD-2.5,'close'],[CD,'depart']];
export const ROPEWAY_EVENTS=[[0,'arrive'],[1,'open'],[RD-6,'signal'],[RD-3.5,'close'],[RD,'depart']];
// The ropeway's half trip starts `lead - dwell` seconds before the funicular's (see ropewayFrame).
const CABLE_OFFSET=0,ROPEWAY_OFFSET=ROPEWAY_TIMING.lead-ROPEWAY_TIMING.dwell;
// Longest step between two updates that still counts as running on; a longer jump (a transfer moving the clock,
// a seek in a recording) or any step back sounds nothing.
export const MAX_STEP=1.5;
function timed(table,period,offset,from,to){
 if(!(to>from)||to-from>MAX_STEP)return [];
 const out=[];
 for(const [at,name]of table){const t=offset+at+(Math.floor((from-offset-at)/period)+1)*period;if(t<=to)out.push({name,at:t});}
 return out.sort((a,b)=>a.at-b.at);
}
// Places along the track where a wheel set makes a sound, crossed between two positions (either way).
// `at` is when it is crossed, taking the car to move steadily between the two updates.
function crossings(spots,a,b,from,to,name){if(a===b)return [];const lo=Math.min(a,b),hi=Math.max(a,b);return spots.filter(s=>s>lo&&s<=hi).map(s=>({name,s,at:from+(to-from)*(s-a)/(b-a)})).sort((x,y)=>x.at-y.at);}
// Funicular: rail joints every 25 m under both bogies (5.4 m apart).
const JOINTS=[];for(let s=25;s<1000;s+=25)JOINTS.push(s-2.7,s+2.7);
// Ropeway: the carriage's two wheel trains (2.6 m apart) roll over the five sheaves of each tower saddle.
export const TOWER_HITS=[];for(const t of ROPEWAY_TOWERS){const at=ropewayArc(t.d);for(const off of[-5.6,-2.8,0,2.8,5.6])for(const w of[-1.3,1.3])TOWER_HITS.push(at+off+w);}
TOWER_HITS.sort((a,b)=>a-b);
export function cableCarEvents(from,to,car=0){
 const out=timed(CABLE_EVENTS,CABLE_TIMING.cycle/2,CABLE_OFFSET,from,to);
 if(to>from&&to-from<=MAX_STEP){const a=cableCarFrame(from).cars[car].s,b=cableCarFrame(to).cars[car].s;out.push(...crossings(JOINTS,a,b,from,to,'joint'));}
 return out;
}
export function ropewayEvents(from,to,cabin=0){
 const out=timed(ROPEWAY_EVENTS,ROPEWAY_TIMING.cycle/2,ROPEWAY_OFFSET,from,to);
 if(to>from&&to-from<=MAX_STEP){const a=ropewayFrame(from).cabins[cabin].s,b=ropewayFrame(to).cabins[cabin].s;out.push(...crossings(TOWER_HITS,a,b,from,to,'tower'));}
 return out;
}
// Running speed as a share of the cruising speed.
export const cableCarSpeed=time=>cableCarFrame(time).speed/CABLE_TIMING.cruise;
export const ropewaySpeed=time=>ropewayFrame(time).speed/ROPEWAY_TIMING.cruise;
const near=(d,ref)=>1/(1+(d/ref)**2);
// How loud each line is from where the player is, and how muffled. Riding: full; waiting on the platform: full
// but fading with distance; watching from outside: quieter and dull; every other view: silent.
export function cablewayListening({mode,waiting=false,cableTime=0,ropewayTime=0,car=0,cabin=0,listener=null}){
 const quiet={level:0,tone:12000,inside:false};
 const distance=p=>listener?Math.hypot(p[0]-listener[0],p[1]-listener[1],p[2]-listener[2]):0;
 if(mode==='cable-ride'||mode==='cable-view'){
  const c=cableCarFrame(cableTime).cars[car]||cableCarFrame(cableTime).cars[0],d=distance([c.pose[0],c.pose[3]+1.8,-c.pose[1]]);
  const cable=mode==='cable-view'?{level:.7*near(d,28),tone:2800,inside:false,distance:d}:waiting?{level:near(d,22),tone:12000,inside:false,distance:d}:{level:1,tone:9000,inside:true,distance:0};
  return {cable,ropeway:quiet};
 }
 if(mode==='ropeway-ride'||mode==='ropeway-view'){
  const c=ropewayFrame(ropewayTime).cabins[cabin]||ropewayFrame(ropewayTime).cabins[0],d=distance([c.pose[0],c.pose[3]-ROPEWAY_HANG+1.2,-c.pose[1]]);
  const ropeway=mode==='ropeway-view'?{level:.7*near(d,30),tone:2800,inside:false,distance:d}:waiting?{level:near(d,22),tone:12000,inside:false,distance:d}:{level:1,tone:6500,inside:true,distance:0};
  return {cable:quiet,ropeway};
 }
 return {cable:quiet,ropeway:quiet};
}

export function createCablewayAudio(context,output){
 const rate=context.sampleRate;
 const noise=context.createBuffer(1,rate*2,rate);{const d=noise.getChannelData(0);let seed=9137;for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=seed/2147483648-1;}}
 // The departure bell: a small hammer striking a gong about 22 times a second, for 2.8 s.
 const bellBuffer=context.createBuffer(1,Math.ceil(rate*2.8),rate);{const d=bellBuffer.getChannelData(0),parts=[[1180,1],[1745,.55],[2490,.35],[3320,.15]];
  for(let i=0;i<d.length;i++){const t=i/rate,strike=(t*22)%1/22,edge=Math.min(1,t/.02,(2.8-t)/.18);let v=0;for(const [f,a]of parts)v+=a*Math.sin(2*Math.PI*f*t);d[i]=v*Math.exp(-strike/.03)*edge*.5;}}
 const now=()=>context.currentTime;
 function channel(){const bus=context.createGain(),tone=context.createBiquadFilter();bus.gain.value=0;tone.type='lowpass';tone.frequency.value=12000;tone.Q.value=.4;bus.connect(tone);tone.connect(output);return {bus,tone,voice:null,last:null,still:0};}
 const cable=channel(),rope=channel();
 // Gains start silent: a sound scheduled a moment ahead must not let anything through before its envelope begins.
 const env=(g,t,peak,attack,hold,release)=>{g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+attack);g.gain.setValueAtTime(peak,t+attack+hold);g.gain.linearRampToValueAtTime(0,t+attack+hold+release);};
 const noiseBurst=(bus,t,type,freq,q,peak,attack,hold,release,sweep)=>{const src=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain();src.buffer=noise;f.type=type;f.frequency.setValueAtTime(freq,t);if(sweep)f.frequency.linearRampToValueAtTime(sweep,t+attack+hold+release);f.Q.value=q;env(g,t,peak,attack,hold,release);
  src.connect(f);f.connect(g);g.connect(bus);const end=t+attack+hold+release+.05;src.start(t,Math.random()*1.5);src.stop(end);src.onended=()=>g.disconnect();};
 const thump=(bus,t,f0,f1,peak,length)=>{const o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+length);g.gain.value=0;g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.001,t+length);o.connect(g);g.connect(bus);o.start(t);o.stop(t+length+.02);o.onended=()=>g.disconnect();};
 const tone=(bus,t,f,peak,length,type='sine',slide)=>{const o=context.createOscillator(),g=context.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.linearRampToValueAtTime(slide,t+length);g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+length);o.connect(g);g.connect(bus);o.start(t);o.stop(t+length+.02);o.onended=()=>g.disconnect();};
 // Funicular sounds.
 const cablePlay={
  bell(bus,t){const src=context.createBufferSource(),g=context.createGain();src.buffer=bellBuffer;g.gain.value=.26;src.connect(g);g.connect(bus);src.start(t);src.onended=()=>g.disconnect();},
  // Doors: a short puff of air, then the leaves sliding for 2.5 s; closing ends with the leaves meeting.
  open(bus,t){noiseBurst(bus,t,'highpass',2200,.7,.035,.02,.05,.35);noiseBurst(bus,t+.1,'bandpass',230,1.3,.13,.25,1.8,.4,320);thump(bus,t+2.45,110,60,.05,.1);},
  close(bus,t){noiseBurst(bus,t,'highpass',2200,.7,.035,.02,.05,.35);noiseBurst(bus,t+.1,'bandpass',320,1.3,.13,.25,1.8,.35,230);thump(bus,t+2.45,95,46,.2,.18);},
  // Arrival: the brakes squeal briefly, the car settles with a clunk and lets out air.
  arrive(bus,t){tone(bus,t,1650,.018,.55,'sine',1420);thump(bus,t+.05,72,38,.2,.24);noiseBurst(bus,t+.55,'highpass',1600,.5,.03,.05,.2,.6);},
  depart(bus,t){thump(bus,t,64,40,.11,.16);},
  joint(bus,t,speed){noiseBurst(bus,t,'bandpass',2100,1.2,.05+.05*speed,.004,.01,.04);thump(bus,t,130,70,.05+.05*speed,.08);}
 };
 // Ropeway sounds.
 const ropePlay={
  // Departure chime: three soft rising notes (unlike the funicular's ringing bell and the tower lift's single bell).
  signal(bus,t){[[784,0],[988,.32],[1175,.64]].forEach(([f,d])=>{tone(bus,t+d,f,.1,1.5);tone(bus,t+d,f*2,.018,.7);});},
  open(bus,t){noiseBurst(bus,t,'bandpass',240,1.4,.14,.2,1.9,.4,330);thump(bus,t+2.5,120,70,.04,.09);},
  close(bus,t){noiseBurst(bus,t,'bandpass',330,1.4,.14,.2,1.9,.35,240);thump(bus,t+2.5,95,48,.2,.18);},
  // Arrival: the carriage runs onto the station shoes with two bumps and a tyre squeak.
  arrive(bus,t){thump(bus,t,92,45,.16,.2);thump(bus,t+.34,88,44,.12,.2);tone(bus,t+.1,860,.014,.3,'sine',700);},
  depart(bus,t){thump(bus,t,70,42,.1,.18);},
  // Rolling over a tower saddle: a quick "goto-goto" from each wheel train over each sheave.
  tower(bus,t,speed){const k=.5+.5*speed;thump(bus,t,88,44,.12*k,.13);noiseBurst(bus,t,'bandpass',900,1,.035*k,.004,.01,.05);}
 };
 // Continuous voices: funicular winding motor, gear whine and rail rumble; ropeway hum and wind.
 function startCable(ch){const t=now(),g=context.createGain();g.gain.value=1;g.connect(ch.bus);
  const motor=context.createOscillator(),mf=context.createBiquadFilter(),mg=context.createGain();motor.type='sawtooth';motor.frequency.value=40;mf.type='lowpass';mf.frequency.value=190;mg.gain.value=0;motor.connect(mf);mf.connect(mg);mg.connect(g);
  const whine=context.createOscillator(),wg=context.createGain();whine.type='sine';whine.frequency.value=180;wg.gain.value=0;whine.connect(wg);wg.connect(g);
  const rail=context.createBufferSource(),rf=context.createBiquadFilter(),rg=context.createGain();rail.buffer=noise;rail.loop=true;rf.type='bandpass';rf.frequency.value=520;rf.Q.value=.8;rg.gain.value=0;rail.connect(rf);rf.connect(rg);rg.connect(g);
  motor.start(t);whine.start(t);rail.start(t);ch.voice={g,sources:[motor,whine,rail],set(speed,inside){const t=now();mg.gain.setTargetAtTime(.1*speed,t,.12);motor.frequency.setTargetAtTime(36+34*speed,t,.15);wg.gain.setTargetAtTime(.014*speed,t,.15);whine.frequency.setTargetAtTime(170+240*speed,t,.15);rg.gain.setTargetAtTime((inside?.05:.07)*speed**1.2,t,.12);rf.frequency.setTargetAtTime(380+300*speed,t,.15);}};}
 function startRope(ch){const t=now(),g=context.createGain();g.gain.value=1;g.connect(ch.bus);
  const hum=context.createOscillator(),hg=context.createGain();hum.type='sine';hum.frequency.value=64;hg.gain.value=0;hum.connect(hg);hg.connect(g);
  const over=context.createOscillator(),og=context.createGain();over.type='triangle';over.frequency.value=128;og.gain.value=0;over.connect(og);og.connect(g);
  const wind=context.createBufferSource(),wf=context.createBiquadFilter(),wg=context.createGain(),lfo=context.createOscillator(),lg=context.createGain();wind.buffer=noise;wind.loop=true;wind.playbackRate.value=.5;wf.type='lowpass';wf.frequency.value=600;wg.gain.value=0;
  lfo.frequency.value=.13;lg.gain.value=0;lfo.connect(lg);lg.connect(wg.gain);wind.connect(wf);wf.connect(wg);wg.connect(g);
  hum.start(t);over.start(t);wind.start(t);lfo.start(t);ch.voice={g,sources:[hum,over,wind,lfo],set(speed,inside,open){const t=now(),air=open?(inside?.6:1)*(.014+.045*speed):0;hg.gain.setTargetAtTime(.06*speed,t,.2);hum.frequency.setTargetAtTime(58+22*speed,t,.2);og.gain.setTargetAtTime(.014*speed,t,.2);over.frequency.setTargetAtTime(116+44*speed,t,.2);
   wg.gain.setTargetAtTime(air,t,.4);lg.gain.setTargetAtTime(air*.35,t,.4);wf.frequency.setTargetAtTime(420+700*speed,t,.3);}};}
 function stopVoice(ch){if(!ch.voice)return;const v=ch.voice,t=now();ch.voice=null;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.06);for(const s of v.sources)s.stop(t+.4);v.sources[0].onended=()=>v.g.disconnect();}
 function silence(ch){stopVoice(ch);ch.last=null;ch.still=0;const t=now();ch.bus.gain.cancelScheduledValues(t);ch.bus.gain.setTargetAtTime(0,t,.03);}
 function run(ch,hear,time,events,play,speedOf,openOf,start){
  if(!(hear.level>0)){if(ch.voice||ch.last!==null)silence(ch);return;}
  const t=now(),step=ch.last===null?0:time-ch.last.time;
  if(ch.last!==null){
   // Each sound is placed as far after now as it fell after the previous update, so close ones keep their spacing.
   for(const e of events(ch.last.time,time))play[e.name](ch.bus,t+Math.max(0,e.at-ch.last.time),speedOf(time));
   ch.still=step>0?0:ch.still+(t-ch.last.at);
  }
  ch.last={time,at:t};
  ch.bus.gain.setTargetAtTime(hear.level,t,.08);ch.tone.frequency.setTargetAtTime(hear.tone,t,.1);
  if(!ch.voice)start(ch);
  // A clock that has stopped (a paused recording) lets the running noise die away.
  const still=ch.still>.15,speed=still?0:speedOf(time);ch.voice.set(speed,hear.inside,!still&&openOf(time));
 }
 let state=null;
 function update(input){
  const hear=cablewayListening(input);state={cable:hear.cable.level,ropeway:hear.ropeway.level};
  run(cable,hear.cable,input.cableTime,(a,b)=>cableCarEvents(a,b,input.car||0),cablePlay,cableCarSpeed,()=>true,startCable);
  run(rope,hear.ropeway,input.ropewayTime,(a,b)=>ropewayEvents(a,b,input.cabin||0),ropePlay,ropewaySpeed,time=>!ropewayFrame(time).cabins[input.cabin||0].station,startRope);
  return state;
 }
 function reset(){silence(cable);silence(rope);state=null;}
 return {update,reset,get state(){return state;},channels:{cable,ropeway:rope}};
}
