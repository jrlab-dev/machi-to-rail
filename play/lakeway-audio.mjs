// Sounds of the ropeway from the summit through 地獄谷 to the lake, synthesised with Web Audio (no recorded files).
// Loaded only once the lake ropeway is ridden or watched, like the rest of the lake map.
// The cabins are detachable gondolas going round a loop on one clock (lakewayFrame), so every sound comes from that
// clock: the grip letting go as a cabin runs into a station, the tyres carrying it through, the doors, a chime before
// it leaves, the grip clamping on again, the hum and wind on the line and the sheaves of each tower. Around them,
// the hiss of 地獄谷's vents and the lake lapping at the quay, by how near the listener is.
import {lakewayFrame,LAKEWAY_LOOP,LAKEWAY_TOWERS,LAKEWAY_STATIONS,LAKEWAY_HANG,LAKEWAY_SPEED,LAKEWAY_ZONES,lakewaySample,lakewaySectionCoordinates} from './lakeway-data.mjs?v=lakeway-1';
import {hellPoint,HELL,LAKE} from './lakeway-terrain.mjs?v=lakeway-3';

// Longest step between two updates that still counts as running on; a longer jump (a transfer moving the clock,
// a seek in a recording) or any step back sounds nothing.
export const MAX_STEP=1.5;
// Loop distances where one of a cabin's two wheel trains (2.6 m apart) rolls over one of the five sheaves of a
// tower saddle (2.8 m apart). Only the lake section has towers; each is crossed once going out and once coming back.
export const LAKEWAY_TOWER_HITS=[];
{let prev=null;for(let s=0;s<=LAKEWAY_LOOP;s+=.25){const p=lakewaySample(s);if(p.tag!=='s1'){prev=null;continue;}const d=lakewaySectionCoordinates(1,p.x,p.y)[0];
  if(prev)for(const t of LAKEWAY_TOWERS[1])for(const off of[-5.6,-2.8,0,2.8,5.6])for(const w of[-1.3,1.3]){const at=t.d+off+w;if((prev.d-at)*(d-at)<=0&&prev.d!==d)LAKEWAY_TOWER_HITS.push(prev.s+(s-prev.s)*(at-prev.d)/(d-prev.d));}
  prev={s,d};}}
LAKEWAY_TOWER_HITS.sort((a,b)=>a-b);
// The chime sounds this many metres (at crawling speed, about 8 s) before a cabin leaves the station zone.
const CHIME_LEFT=5.5;
// What happens to one cabin between two moments of the clock: each event with the time it falls at.
export function lakewayEvents(from,to,cabin=0){
 if(!(to>from)||to-from>MAX_STEP)return [];
 const a=lakewayFrame(from).cabins[cabin],b=lakewayFrame(to).cabins[cabin];if(!a||!b)return [];
 const out=[],at=f=>from+(to-from)*Math.max(0,Math.min(1,f));
 if(!a.station&&b.station)out.push({name:'arrive',at:to,station:b.station});
 if(a.station&&!b.station)out.push({name:'depart',at:from,station:a.station});
 if(a.doors<.5&&b.doors>=.5&&b.station)out.push({name:'open',at:at((.5-a.doors)/(b.doors-a.doors))});
 if(a.doors>=.5&&b.doors<.5&&a.station)out.push({name:'close',at:at((a.doors-.5)/(a.doors-b.doors))});
 // The chime: the cabin's remaining way through the station drops below CHIME_LEFT.
 const sa=a.s,sb=b.s+(b.s<sa-LAKEWAY_LOOP/2?LAKEWAY_LOOP:0);
 for(const z of LAKEWAY_CHIMES)for(const o of[0,LAKEWAY_LOOP])if(z+o>sa&&z+o<=sb)out.push({name:'chime',at:at((z+o-sa)/(sb-sa))});
 for(const h of LAKEWAY_TOWER_HITS)for(const o of[0,LAKEWAY_LOOP])if(h+o>sa&&h+o<=sb)out.push({name:'tower',at:at((h+o-sa)/(sb-sa))});
 return out.sort((x,y)=>x.at-y.at);
}
// Loop distances of the chimes: CHIME_LEFT before the end of every station zone.
export const LAKEWAY_CHIMES=LAKEWAY_ZONES.map(z=>((z.to-CHIME_LEFT)%LAKEWAY_LOOP+LAKEWAY_LOOP)%LAKEWAY_LOOP).sort((a,b)=>a-b);

const near=(d,ref)=>1/(1+(d/ref)**2);
const S0=LAKEWAY_STATIONS[0],S2=LAKEWAY_STATIONS[2];
// Where the vents' hiss comes from, and the quay the lake laps at (as [x, height, -y] like the camera).
const [hx,hy]=hellPoint(0,0);export const HELL_SOUND=[hx,HELL.floor+12,-hy];
export const QUAY_SOUND=[S2.x,LAKE.level+2,-S2.y];
// How loud the cabin is from where the player is, and how muffled; and how loud 地獄谷 and the lake are.
// Riding: full and a little dull (inside the cabin); waiting on the platform: full but fading with distance;
// watching from outside: quieter and dull. 地獄谷 and the lake are heard in both, by distance only.
export function lakewayListening({mode,waiting=false,time=0,cabin=0,listener=null}){
 const quiet={level:0,tone:12000,inside:false};
 if(mode!=='lakeway-ride'&&mode!=='lakeway-view')return {cabin:quiet,hell:0,lake:0};
 const distance=p=>listener?Math.hypot(p[0]-listener[0],p[1]-listener[1],p[2]-listener[2]):0;
 const c=lakewayFrame(time).cabins[cabin]||lakewayFrame(time).cabins[0],d=distance([c.pose[0],c.pose[3]-LAKEWAY_HANG+1.2,-c.pose[1]]);
 const inside=mode==='lakeway-ride'&&!waiting;
 const sound=mode==='lakeway-view'?{level:.7*near(d,30),tone:2800,inside:false,distance:d}:waiting?{level:near(d,22),tone:12000,inside:false,distance:d}:{level:1,tone:6500,inside:true,distance:0};
 // 地獄谷 is loud on its floor and still heard from the line 150 m above; inside the cabin a little less.
 const hell=listener?.55*near(distance(HELL_SOUND),140)*(inside?.7:1):0;
 const lake=listener?.5*near(distance(QUAY_SOUND),45)*(inside?.6:1):0;
 return {cabin:sound,hell,lake};
}

export function createLakewayAudio(context,output){
 const rate=context.sampleRate;
 const noise=context.createBuffer(1,rate*2,rate);{const d=noise.getChannelData(0);let seed=7151;for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=seed/2147483648-1;}}
 const now=()=>context.currentTime;
 const bus=context.createGain(),tone=context.createBiquadFilter();bus.gain.value=0;tone.type='lowpass';tone.frequency.value=12000;tone.Q.value=.4;bus.connect(tone);tone.connect(output);
 const noiseBurst=(t,type,freq,q,peak,attack,hold,release,sweep)=>{const src=context.createBufferSource(),f=context.createBiquadFilter(),g=context.createGain();src.buffer=noise;f.type=type;f.frequency.setValueAtTime(freq,t);if(sweep)f.frequency.linearRampToValueAtTime(sweep,t+attack+hold+release);f.Q.value=q;
  g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+attack);g.gain.setValueAtTime(peak,t+attack+hold);g.gain.linearRampToValueAtTime(0,t+attack+hold+release);
  src.connect(f);f.connect(g);g.connect(bus);src.start(t,Math.random()*1.5);src.stop(t+attack+hold+release+.05);src.onended=()=>g.disconnect();};
 const thump=(t,f0,f1,peak,length)=>{const o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+length);g.gain.value=0;g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.0005,t+length);o.connect(g);g.connect(bus);o.start(t);o.stop(t+length+.02);o.onended=()=>g.disconnect();};
 const note=(t,f,peak,length)=>{const o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.value=f;g.gain.value=0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+length);o.connect(g);g.connect(bus);o.start(t);o.stop(t+length+.02);o.onended=()=>g.disconnect();};
 const play={
  // Running in: the grip lets go of the rope with a metallic clack, then the tyres take the cabin.
  arrive(t){thump(t,150,70,.16,.16);noiseBurst(t,'bandpass',1900,2,.05,.003,.02,.12);thump(t+.25,90,45,.1,.2);},
  // Running out: the tyres speed it up and the grip clamps onto the rope (a heavier clack).
  depart(t){thump(t,120,55,.2,.2);noiseBurst(t,'bandpass',1500,2,.06,.003,.02,.15);},
  // Doors: sliding leaves (the same cabins as the big ropeway), closing with a soft bump.
  open(t){noiseBurst(t,'bandpass',240,1.4,.12,.2,1.6,.4,330);thump(t+2.2,120,70,.04,.09);},
  close(t){noiseBurst(t,'bandpass',330,1.4,.12,.2,1.6,.35,240);thump(t+2.2,95,48,.16,.18);},
  // The chime before leaving: two soft falling notes (the big ropeway rises over three).
  chime(t){note(t,1047,.08,1.4);note(t,2094,.012,.6);note(t+.42,784,.08,1.8);note(t+.42,1568,.012,.7);},
  // Over a tower saddle: a quick "goto-goto" from each wheel train over each sheave.
  tower(t,speed){const k=.5+.5*speed;thump(t,88,44,.12*k,.13);noiseBurst(t,'bandpass',900,1,.035*k,.004,.01,.05);}
 };
 // Continuous voices: the rope's hum and the wind on the line; in a station the tyre conveyor's rumble instead.
 let voice=null;
 function startVoice(){const t=now(),g=context.createGain();g.gain.value=1;g.connect(bus);
  const hum=context.createOscillator(),hg=context.createGain();hum.type='sine';hum.frequency.value=60;hg.gain.value=0;hum.connect(hg);hg.connect(g);
  const over=context.createOscillator(),og=context.createGain();over.type='triangle';over.frequency.value=120;og.gain.value=0;over.connect(og);og.connect(g);
  const wind=context.createBufferSource(),wf=context.createBiquadFilter(),wg=context.createGain(),lfo=context.createOscillator(),lg=context.createGain();wind.buffer=noise;wind.loop=true;wind.playbackRate.value=.5;wf.type='lowpass';wf.frequency.value=600;wg.gain.value=0;
  lfo.frequency.value=.11;lg.gain.value=0;lfo.connect(lg);lg.connect(wg.gain);wind.connect(wf);wf.connect(wg);wg.connect(g);
  const roll=context.createBufferSource(),rf=context.createBiquadFilter(),rg=context.createGain(),flutter=context.createOscillator(),fg=context.createGain();roll.buffer=noise;roll.loop=true;rf.type='bandpass';rf.frequency.value=180;rf.Q.value=1.1;rg.gain.value=0;
  flutter.frequency.value=7;fg.gain.value=0;flutter.connect(fg);fg.connect(rg.gain);roll.connect(rf);rf.connect(rg);rg.connect(g);
  // In a station the big wheel the rope turns round (and its drive at the summit) gives a low steady drone.
  const wheel=context.createOscillator(),wg2=context.createGain();wheel.type='triangle';wheel.frequency.value=46;wg2.gain.value=0;wheel.connect(wg2);wg2.connect(g);const wh=wg2.gain;
  hum.start(t);over.start(t);wind.start(t);lfo.start(t);roll.start(t);flutter.start(t);wheel.start(t);
  voice={g,sources:[hum,over,wind,lfo,roll,flutter,wheel],set(speed,inside,station){const t=now(),line=station?0:speed,air=station?0:(inside?.55:1)*(.012+.04*line);
   hg.gain.setTargetAtTime(.055*line,t,.25);hum.frequency.setTargetAtTime(54+24*line,t,.3);og.gain.setTargetAtTime(.012*line,t,.25);over.frequency.setTargetAtTime(108+48*line,t,.3);
   wg.gain.setTargetAtTime(air,t,.4);lg.gain.setTargetAtTime(air*.35,t,.4);wf.frequency.setTargetAtTime(420+700*line,t,.3);
   const r=station?.34:0;rg.gain.setTargetAtTime(r,t,.2);fg.gain.setTargetAtTime(r*.35,t,.2);wh.setTargetAtTime(station?.035:0,t,.4);}};}
 // Surroundings: 地獄谷's vents (a breathy hiss with a low roar under it, surging slowly) and the lake lapping.
 let around=null;
 function startAround(){const t=now(),g=context.createGain();g.gain.value=1;g.connect(output);
  const hiss=context.createBufferSource(),hf=context.createBiquadFilter(),hg=context.createGain(),surge=context.createOscillator(),sg=context.createGain();hiss.buffer=noise;hiss.loop=true;hf.type='highpass';hf.frequency.value=1800;hg.gain.value=0;
  surge.frequency.value=.17;sg.gain.value=0;surge.connect(sg);sg.connect(hg.gain);hiss.connect(hf);hf.connect(hg);hg.connect(g);
  const roar=context.createBufferSource(),rf=context.createBiquadFilter(),rg=context.createGain();roar.buffer=noise;roar.loop=true;roar.playbackRate.value=.35;rf.type='lowpass';rf.frequency.value=160;rg.gain.value=0;roar.connect(rf);rf.connect(rg);rg.connect(g);
  const lap=context.createBufferSource(),lf=context.createBiquadFilter(),lgn=context.createGain(),wave=context.createOscillator(),wg=context.createGain();lap.buffer=noise;lap.loop=true;lap.playbackRate.value=.7;lf.type='bandpass';lf.frequency.value=420;lf.Q.value=.6;lgn.gain.value=0;
  wave.frequency.value=.23;wg.gain.value=0;wave.connect(wg);wg.connect(lgn.gain);lap.connect(lf);lf.connect(lgn);lgn.connect(g);
  hiss.start(t,.3);surge.start(t);roar.start(t,.9);lap.start(t,1.4);wave.start(t);
  around={g,sources:[hiss,surge,roar,lap,wave],set(hell,lake){const t=now();hg.gain.setTargetAtTime(.12*hell,t,.5);sg.gain.setTargetAtTime(.06*hell,t,.5);rg.gain.setTargetAtTime(.22*hell,t,.5);
   lgn.gain.setTargetAtTime(.22*lake,t,.5);wg.gain.setTargetAtTime(.16*lake,t,.5);}};}
 const stop=v=>{if(!v)return;const t=now();v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.06);for(const s of v.sources)s.stop(t+.4);v.sources[0].onended=()=>v.g.disconnect();};
 let last=null,still=0,state=null;
 function update(input){
  const hear=lakewayListening(input),time=input.time,cabin=input.cabin||0;state={cabin:hear.cabin.level,hell:hear.hell,lake:hear.lake};
  if(!(hear.cabin.level>0)&&!(hear.hell>0)&&!(hear.lake>0)){reset();return state;}
  const t=now(),step=last===null?0:time-last.time;
  if(last!==null){
   for(const e of lakewayEvents(last.time,time,cabin))play[e.name](t+Math.max(0,e.at-last.time),lakewayFrame(time).cabins[cabin].speed/LAKEWAY_SPEED.line);
   still=step>0?0:still+(t-last.at);
  }
  last={time,at:t};
  bus.gain.setTargetAtTime(hear.cabin.level,t,.08);tone.frequency.setTargetAtTime(hear.cabin.tone,t,.1);
  if(!voice)startVoice();if(!around)startAround();
  const c=lakewayFrame(time).cabins[cabin],stopped=still>.15;
  voice.set(stopped?0:c.speed/LAKEWAY_SPEED.line,hear.cabin.inside,!!c.station&&!stopped);
  around.set(hear.hell,hear.lake);
  return state;
 }
 function reset(){stop(voice);stop(around);voice=null;around=null;last=null;still=0;const t=now();bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(0,t,.03);state=null;}
 return {update,reset,get state(){return state;}};
}
