// Road sounds follow individual vehicles. Aircraft keep one voice per kind.
const engines={
 compact:['nbox','kei-truck'],
 saloon:['sedan','family-wagon','taxi','police','srv'],
 sport:['sports-car'],
 bus:['city-bus','mountain-tour-bus','kindergarten-minibus'],
 diesel:['scania','unic','van','work','aerial','marking','ambulance','fire-engine','refuse-truck','camper-van','food-truck']
};
const types=new Map(Object.entries(engines).flatMap(([type,ids])=>ids.map(id=>[id,type])));
export const engineType=id=>types.get(id)??'saloon';
const revRange={compact:.70,saloon:.58,sport:.90,bus:.45,diesel:.50};
const idle={compact:.90,saloon:.74,sport:.76,bus:.77,diesel:.71};
function drive(previous,x,z,time,type){
  const dt=previous?time-previous.time:0;
  const measured=dt>0&&dt<.45?Math.hypot(x-previous.x,z-previous.z)/dt:0;
  const speed=measured<42?measured:0;
  const blend=1-Math.exp(-dt/.19);
  const v=previous&&dt<.45?previous.v+(speed-previous.v)*blend:0;
  const load=Math.min(1,Math.max(0,(speed-v)/1.8));
  const rpm=Math.min(1.16,v/11);
  return {x,z,time,v,rate:idle[type]+revRange[type]*(rpm+.14*load),
    volume:.54+.46*Math.min(1,v/5)+.10*load};
}
const sounds={
  heli:{file:'rotor-cabin.wav',range:380,near:85,gain:.72},
  jet:{file:'airliner-cruise.wav',range:1050,near:185,gain:.70},
  car:{range:110,near:23,gain:.53}
};
export function createTrafficAmbience(context,output){
  const buffers=new Map(),pending=new Map(),voices=new Map();
  let motion=new Map();
  function load(kind){
    if(pending.has(kind))return;
    pending.set(kind,true);
    const file=sounds[kind]?.file??('engine-'+kind+'.wav');
    fetch(new URL('./assets/audio/'+file,import.meta.url))
      .then(r=>{if(!r.ok)throw Error(String(r.status));return r.arrayBuffer();})
      .then(b=>context.decodeAudioData(b)).then(b=>buffers.set(kind,b))
      .catch(()=>setTimeout(()=>pending.delete(kind),15000));
  }
  function stop(kind){
    const v=voices.get(kind);if(!v)return;
    const t=context.currentTime;v.gain.gain.cancelScheduledValues(t);v.gain.gain.setTargetAtTime(0,t,.035);
    v.source.stop(t+.18);voices.delete(kind);
  }
  function reset(){motion.clear();for(const k of voices.keys())stop(k);}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
  function update(camera,right,air,road,inside,flight=null){
    const nearest={};
    function consider(kind,x,y,z,level=1){
      const s=sounds[kind],dx=x-camera.x,dy=y-camera.y,dz=z-camera.z,d=Math.hypot(dx,dy,dz);
      if(!level||d>=s.range)return;
      const gain=level*s.gain*(1-(d/s.range)**2)**2/(1+(d/s.near)**2)*(inside?.68:1);
      if(!nearest[kind]||nearest[kind].gain<gain)
        nearest[kind]={gain,pan:Math.max(-.9,Math.min(.9,(dx*right[0]+dy*right[1]+dz*right[2])/Math.max(d,8)))};
    }
    for(const v of air||[]){const p=v.position;consider(v.kind,p.x,p.y,p.z,v.level);}
    const next=new Map(),cars=[];
    for(const vehicle of road||[]){
      const p=vehicle.body,id=vehicle.id??'sedan',type=engineType(id);
      const m=drive(motion.get(id),p[0],p[1],context.currentTime,type);
      next.set(id,m);
      consider('car',p[0],(p[3]??0)+1,-p[1],m.volume);
      if(nearest.car){
        cars.push({...nearest.car,key:'road:'+id,type,rate:m.rate});
        delete nearest.car;
      }
    }
    motion=next;
    // Prefer existing voices at a tie so nearby vehicles do not chatter on and off.
    const priority=c=>c.gain*(voices.has(c.key)?1.12:1);
    cars.sort((a,b)=>priority(b)-priority(a));
    const audible=cars.slice(0,2);
    const scale=1/Math.max(1,Math.hypot(...audible.map(c=>c.gain))/.56);
    for(const car of audible){
      car.gain*=scale;
      nearest[car.key]=car;
    }
    if(flight){
      const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
      const t=flight.seconds;
      const thrust=.34+.66*smooth(t/9)-.23*smooth((t-16)/12)-.43*smooth((t-68)/19);
      nearest.jet={gain:thrust*(flight.cabin?.39:.68),pan:0,
        cutoff:flight.cabin?730+thrust*370:8500,rate:.90+thrust*.12};
      if(flight.cabin)for(const [key,mix] of Object.entries(nearest))if(key!=='jet')mix.gain*=.09;
    }
    for(const key of voices.keys())if(!nearest[key])stop(key);
    for(const kind of Object.keys(nearest)){
      const mix=nearest[kind];
      if(!mix||mix.gain<.003){stop(kind);continue;}
      const sample=mix.type??kind;
      if(!buffers.has(sample)){load(sample);continue;}
      let v=voices.get(kind);
      if(!v){
        const source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner();
        gain.gain.value=0;source.buffer=buffers.get(sample);source.loop=true;
        if(mix.type)source.playbackRate.value=mix.rate;
        const filter=kind==='jet'?context.createBiquadFilter():null;
        if(filter){filter.type='lowpass';filter.Q.value=.5;filter.frequency.value=mix.cutoff??8500;source.connect(filter);filter.connect(gain);}
        else source.connect(gain);
        gain.connect(pan);pan.connect(output);
        source.onended=()=>{source.disconnect();filter?.disconnect();gain.disconnect();pan.disconnect();};
        source.start(0,context.currentTime%source.buffer.duration);v={source,gain,pan,filter};voices.set(kind,v);
      }
      const t=context.currentTime;
      const changes=[[v.gain.gain,mix.gain],[v.pan.pan,mix.pan]];
      if(mix.type)changes.push([v.source.playbackRate,mix.rate]);
      if(v.filter)changes.push([v.filter.frequency,mix.cutoff??8500],[v.source.playbackRate,mix.rate??1]);
      for(const [param,value] of changes){
        param.cancelScheduledValues(t);param.setTargetAtTime(value,t,.10);
      }
    }
  }
  return {update,reset};
}
