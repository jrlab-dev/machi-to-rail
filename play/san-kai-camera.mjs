import {stations} from './san-kai-route.mjs?v=rail-97';
import {center} from './san-kai-service.mjs?v=rail-97';

// The route runs along world -Z as its mileage increases. The sea is always on +X.
export function tripTourShot(visual,aspect,kind){
  const lead=visual.cars[0].body;
  const [x,m]=lead;
  const dir=visual.service?.dir||Math.sign(Math.sin(lead[2]))||1;
  const portrait=aspect<1;
  function shot(id,label,mode,pose=null){
    return {id:'trip-'+id,label,mode,pose};
  }
  function exterior(id,label,side,offset,ahead,height,nearestM=-Infinity){
    const width=portrait?1.35:1;
    const cameraM=Math.max(nearestM,m+ahead*dir*width);
    return shot(id,label,'trackside',{
      position:[center(cameraM)+side*offset*width,height*width,-cameraM],
      target:[x,3.5,-m+dir*6],
      fov:portrait?60:50
    });
  }
  function windowShot(id,label,side){
    return shot(id,label,dir*side>0?'right':'left');
  }
  const station=stations.reduce((a,b)=>Math.abs(a.m-m)<=Math.abs(b.m-m)?a:b);
  const distance=Math.abs(station.m-m);
  // 海見坂 is only 40 m past the portal. Keep its platform camera on the sea side
  // of the portal and hold it until the coast shot can take over in either direction.
  const portalStation=station.m===15740;
  const served=kind==='local'||station.express;
  const atPlatform=portalStation?m>=15715&&m<15800:true;
  if(served&&distance<=120&&atPlatform&&(portalStation||visual.service?.stationPhase==='dwell'||visual.speed<13)){
    const lane=x<center(m)?-1:1;
    return exterior('station-'+station.m,station.name+'のホーム',lane,10,25,8,portalStation?15725:-Infinity);
  }
  if(m>=4250&&m<5000)return exterior('bridge','大川の鉄橋を渡る',1,38,30,17);
  if(m>=17730&&m<17900)return {...windowShot('inn','温泉宿の並ぶ山側の車窓',-1),landmark:[center(17850)-58,4,-17850]};
  if(m>=17200)return windowShot('harbour','温泉港の桟橋と漁船',1);
  if(m>=15800)return windowShot('coast','海辺の車窓',1);
  if(m>=15360)return shot('tunnel','峠のトンネルの運転席','front');
  if(m>=13900)return shot('pass','峠を結ぶ線路','front');
  if(m>=12300)return windowShot('valley','峡谷の杉林',-1);
  if(m>=11200)return exterior('mountains','山あいを走る列車',1,8,32,8);
  if(m>=9870&&m<10030)return {...windowShot('keep','城下の天守を望む車窓',-1),landmark:[center(9950)-66,7,-9950]};
  if(m>=9000)return windowShot('castle','城下の街並み',-1);
  if(m>=6750)return exterior('fields','田園を走る列車',1,9,34,8);
  if(m>=5000)return windowShot('water-country','水郷の田園',1);
  if(m>=3200)return shot('river-approach','大川沿いの運転席','front');
  if(m>=2100)return windowShot('suburbs','郊外の家並み',1);
  if(m>=1100)return shot('city-cab','都心の運転席','front');
  return windowShot('city','都心のビル街',-1);
}
