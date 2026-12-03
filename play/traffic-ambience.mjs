// Keep one loop of each kind, following the loudest nearby vehicle.
const sounds={
  heli:{file:'helicopter-loop.wav',range:380,near:85,gain:.72},
  jet:{file:'airliner-cruise.wav',range:1050,near:185,gain:.70},
  car:{file:'road-engine-loop.wav',range:110,near:23,gain:.53}
};
export function createTrafficAmbience(context,output){
  const buffers=new Map(),pending=new Map(),voices=new Map();
  function load(kind){
    if(pending.has(kind))return;
    pending.set(kind,true);
    fetch(new URL('./assets/audio/'+sounds[kind].file,import.meta.url))
      .then(r=>{if(!r.ok)throw Error(String(r.status));return r.arrayBuffer();})
      .then(b=>context.decodeAudioData(b)).then(b=>buffers.set(kind,b))
      .catch(()=>setTimeout(()=>pending.delete(kind),15000));
  }
  function stop(kind){
    const v=voices.get(kind);if(!v)return;
    const t=context.currentTime;v.gain.gain.cancelScheduledValues(t);v.gain.gain.setTargetAtTime(0,t,.035);
    v.source.stop(t+.18);voices.delete(kind);
  }
  function reset(){for(const k of voices.keys())stop(k);}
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
    for(const v of road||[]){const p=v.body;consider('car',p[0],(p[3]??0)+1,-p[1]);}
    if(flight){
      const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
      const t=flight.seconds;
      const thrust=.34+.66*smooth(t/9)-.23*smooth((t-16)/12)-.43*smooth((t-68)/19);
      nearest.jet={gain:thrust*(flight.cabin?.39:.68),pan:0,
        cutoff:flight.cabin?730+thrust*370:8500,rate:.90+thrust*.12};
      if(flight.cabin)for(const kind of ['car','heli'])if(nearest[kind])nearest[kind].gain*=.09;
    }
    for(const kind of Object.keys(sounds)){
      const mix=nearest[kind];
      if(!mix||mix.gain<.003){stop(kind);continue;}
      if(!buffers.has(kind)){load(kind);continue;}
      let v=voices.get(kind);
      if(!v){
        const source=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner();
        gain.gain.value=0;source.buffer=buffers.get(kind);source.loop=true;
        const filter=kind==='jet'?context.createBiquadFilter():null;
        if(filter){filter.type='lowpass';filter.Q.value=.5;filter.frequency.value=mix.cutoff??8500;source.connect(filter);filter.connect(gain);}
        else source.connect(gain);
        gain.connect(pan);pan.connect(output);
        source.onended=()=>{source.disconnect();filter?.disconnect();gain.disconnect();pan.disconnect();};
        source.start(0,context.currentTime%source.buffer.duration);v={source,gain,pan,filter};voices.set(kind,v);
      }
      const t=context.currentTime;
      const changes=[[v.gain.gain,mix.gain],[v.pan.pan,mix.pan]];
      if(v.filter)changes.push([v.filter.frequency,mix.cutoff??8500],[v.source.playbackRate,mix.rate??1]);
      for(const [param,value] of changes){
        param.cancelScheduledValues(t);param.setTargetAtTime(value,t,.10);
      }
    }
  }
  return {update,reset};
}
