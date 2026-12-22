import {makeGate,presets,sounds,strike} from './crossing-kit.mjs?v=field-1';
import {crossingConfig,crossingWorks,TOWN_CROSSING_DEFAULTS,FIRST_REAL_CROSSING,FIRST_REAL_CROSSING_SOUND,townCrossingTiming,advanceRealCrossing} from './town-crossing.mjs?v=field-1';
import {setupNextStop,vacantLand} from './next-stop.mjs';
import {setupAdventure} from './adventure.mjs?v=adventure-1';
import {destinationURL} from './adventure-record.mjs?v=adventure-1';
import {createJourney,createCrossingWatch,editedByHand} from './adventure-watch.mjs?v=adventure-1';
import {isTramTrial,trialStorage,setupTrialBar} from './tram-trial.mjs?v=adventure-1';
import {rideConflict} from './ride-sites.mjs';
import {seatFrame,flightDistance} from './flight-seat.mjs';
import {createTownRides} from './town-rides.mjs';
import {rideRect} from './ride-catalog.mjs';
import {cableCarShot,cableRideCar,cablePlatformShot,cableArrivalShift} from './cable-car-camera.mjs?v=ropeway-2';
import {ropewayShot,ropewayRideCabin,ropewayPlatformShot,ropewayArrivalShift} from './ropeway-camera.mjs?v=lakeway-1';
import {readPackedModel} from './packed-model.mjs';
import {createTripSky} from './san-kai-daylight.mjs?v=real-trip-1';
import {lanes as tripLanes,newService,timetable,advanceTrip,tripLabel,tripStation} from './san-kai-service.mjs?v=rail-97';
import {tripTourShot} from './san-kai-camera.mjs?v=trip-view-1';
import {clockText,stations as tripStops,services as tripPlans} from './san-kai-route.mjs?v=rail-97';
import {createLand,landAt} from './growing-land.mjs?v=rail-94';
import {hitDecorationIndex} from './train-decoration-3d.mjs?v=rail-90';
import {decoratePaint} from './train-decorated-paint.mjs?v=train-lamps-1';
import {setupDecorationEditor} from './train-decoration-editor.mjs?v=rail-90';
import {getCollection,collectionStorage} from './collection-store.mjs?v=rail-90';
import {islandStationShot,islandTourIndex,islandTourShot,helicopterShot} from './island-camera.mjs?v=island-tour-1';
import {suspendedShot} from './suspended-camera.mjs?v=rail-92';
import {startHorn,bindHorn,loadHornSample} from './cab-horn.mjs?v=steam-sound-1';
import {attachHiddenRiders} from './hidden-riders.mjs?v=riding-1';
import {isSuspended,suspendedStations,startSuspended,advanceSuspended,lineFor,platformCenter as suspendedPlatform,portal as suspendedPortal} from './suspended-route.mjs?v=rail-90';
import {openRailDatabase} from './rail-database.mjs?v=rail-90';
import {isIsland,islandRoute,islandStations,islandOuterRoute,islandOuterStations,initialIslandOuter,islandCarLength} from './island-route.mjs?v=rail-90';
import {initialLoop,stepLoop} from './station-loop.mjs?v=rail-90';
import {createTrafficAmbience} from './traffic-ambience.mjs?v=airliner-audio-1';
import {entries as aircraftEntries} from './island-entry.mjs?v=heli-slide-1';
import {createBoarding} from './island-boarding.mjs?v=heli-slide-1';
import {createFarTrains} from './island-far-trains.mjs?v=far-trains-1';
import {createGateWalk} from './island-gate-walk.mjs?v=heli-slide-1';
import {createIslandTrain} from './island-train.mjs?v=train-lamps-1';
import {tokyoRoute,tokyoStations,tokyoInnerRoute,tokyoInnerStations,initialTokyoInner,isTokyo} from './tokyo-route.mjs?v=rail-90';
import {stepMountainDirector} from './mountain-auto-camera.mjs?v=ropeway-2';
import {crossingAudibility} from './crossing-audibility.mjs?v=rail-90';
import {windowMode,adjustableMode,neutralAdjustment,dragAdjustment,zoomAdjustment,passengerView,hideViewedTrain,adjustedCamera,bindViewGestures} from './camera-adjustment.mjs?v=island-tour-1';
import {connectRailPorts} from './rail-connector.mjs?v=rail-90';
import {deleteTown,setupTownDeletion} from './town-delete.mjs?v=rail-97';
import {MOUNTAIN_BUS_ID,MOUNTAIN_MINIBUS_ID,MOUNTAIN_CAMPER_ID,mountainRoadFrame,advanceMountainRoadTime} from './mountain-road.mjs?v=drive-view-2';
import {summitCrossingState,SUMMIT_CROSSING} from './mountain-crossing.mjs?v=field-1';
import {setupColorPicker,syncColorButtons} from './color-picker.mjs?v=rail-90';
import {withStorageLock,recoverStorage,commitStorage,isQuotaError,JOURNAL_KEY,REPLAY_KEY,onReplayCleanup,setReplayCleanupGuard} from './train-storage.mjs?v=rail-90';
import {storageUsage,createReplayEpoch} from './replay-storage.mjs?v=rail-90';
import {setupStoragePanel} from './storage-panel.mjs?v=rail-90';
import {soundFor,normalizeSoundProfile,copySound,hasWorkshopSound} from './train-sound-recipe.mjs?v=rail-90';
import {setupSoundEditor} from './train-sound-editor.mjs?v=rail-90';
import {usePosterStorage,setupStationAdControls} from "./station-ads.mjs?v=rail-97";
import {readTownStore,commitTownStore,TOWN_CHOICES,setupTownChooser} from './town-switcher.mjs?v=town-edit-1';
import {isDepartureTemplateProp} from './departure-city-layout.mjs?v=rail-93';
import {countryAvailable,countryAnchor,countryCamera,countryGeometry,countryExtent,countryRemaining,countryObstacles,heroCandidate,passCandidate,countryShotPose,countryShotSafe} from './country-camera.mjs?v=rail-90';
import {localSceneryWindow,createDirector,stepDirector,createRecordRequest,invalidateRecordRequest,recordRequestResult,cameraFollowDelta} from './camera-director.mjs?v=rail-92';
import {safeViewport} from './camera-composition.mjs?v=rail-90';
import {pairDoorLeaves,platformDoorShot,mountainDoorShot} from './door-camera.mjs?v=rail-90';
import {freightPlatformView} from './freight-view.mjs?v=rail-97';
import {prepareSteamMotion,animateSteamMotion} from './steam-motion.mjs?v=rail-90';
import {mountainStationIndex,mountainStationShot,mountainService,mountainExteriorCamera,clearMountainTerrain,smoothMountainCamera,mountainSceneryCamera} from './mountain-camera.mjs?v=mountain-tour-1';
import {isMountain,mountainTown,mountainTypeAllowed,mountainRoute,initialMountainState,advanceMountain,mountainPoses,mountainLead,mountainPlatformCenter,mountainHeight,mountainSurfaceHeight} from './mountain-data.mjs?v=drive-view-1';
import {initialMountainOpponent,advanceMountainPair} from './mountain-traffic.mjs?v=rail-90';
import {STATIONS,stationAt,platformZ,stationCamera,initialIntercityService,advanceIntercityService,reverseIntercityService} from './intercity-stations.mjs?v=rail-97';
import {createIntercityTraffic} from './intercity-traffic.mjs?v=rail-97';
import {createTrainPreview} from './train-preview.mjs?v=train-lamps-1';
import {intercityTown,isIntercity,intercityZone,intercitySpeedLimit,intercityObstructs} from './intercity-data.mjs?v=rail-90';
import {isArrivalTemplateProp} from './arrival-city-layout.mjs?v=rail-93';
import {elevatedSupportPlan} from './elevated-supports.mjs?v=rail-97';
import {STATION_TEXT,planStation,chooseSide,stationGeometry,stationFootprint,townStationConflicts,stationsAfterRailRemoval,nextStationName,validStationName,activeStations,STATION_NAME_MAX,stopsOnRoute,advanceFreeService,initialFreeService,reverseFreeService,freeDoorSide,nextFreeStop,freeStationOf,formationOverhangs,freeServiceText,freeStationView,toLocal} from './free-station.mjs?v=town-edit-1';
import {createFreeStationRenderer} from './free-station-renderer.mjs?v=rail-97';
import {buildElevatedRails} from './elevated-renderer.mjs?v=rail-97';
import {elevatedTown} from './elevated-town.mjs?v=rail-97';
import {prepareDoors,animateDoors} from './train-doors.mjs?v=rail-90';
import {doorOpening,trainView,movingView,departureStatus,districtStatus} from './service-presentation.mjs?v=rail-90';
import {selectedVehicles,VEHICLE_IDS} from './traffic-selection.mjs?v=camp-kitchen-1';
import {pedestrianCrossingView,platformDoorView,landscapeCandidates,landscapePose,landscapeSafe,serviceExteriorCandidate,serviceExteriorPose,serviceExteriorSafe} from './scenic-cameras.mjs?v=rail-92';
import {PENDING_KEY,readPending,saveUniqueTrain,planRetention,restorePending,mergeRetainedScene} from './train-retention.mjs?v=rail-90';
import {USAGE_KEY,normalizeUsage,readUsage,markCreated,markUsed,rankTrains} from './train-ranking.mjs?v=rail-90';
import {readLibrary,mergeSceneLibrary,saveTrain,removeTrain,commitLibrary,applySavedTrain,applyBaseTrain,selectedTrainId,LIBRARY_KEY,LEGACY_LIBRARY_KEY} from './train-library.mjs?v=rail-90';
import {createExpressInterior} from './express-interior.mjs?v=riding-1';
import {createCockpit} from './cockpit.mjs?v=all-cabins-2';
import {setupPaintControls} from './train-paint-controls.mjs?v=rail-90';
import {WORKSHOP_PROTOTYPES} from './workshop-prototypes.mjs?v=prototype-shapes-1';
import {TRAIN_SHAPE_OPTIONS,normalizeTrainShape,designFor,designField,normalizeDesign,DESIGN_PRESETS,PAINT_PARTS,TRAM_DESIGN,TRAIN_EXAMPLES} from './train-design.mjs?v=rail-90';
import {preparePaint} from './train-paint.mjs?v=rail-90';
import {createTrafficRenderer,hasRoadCabin} from './traffic-renderer.mjs?v=drive-view-1';
import {createRoadDrive} from './road-drive.mjs?v=mountain-tour-1';
import {trafficFrame,hasTrafficRoads,TRAFFIC_CORNERS} from './traffic-route.mjs?v=camp-kitchen-1';
import {loadTrainSamples} from './train-samples.mjs?v=steam-sound-1';
import * as T from 'three';
import {createTrainAudio,trainSoundGain} from './train-audio.mjs?v=steam-sound-1';
import {observeTrainThumbnails} from './train-thumbnail.mjs?v=rail-90';
import {largeTown} from './large-town.mjs?v=rail-97';
import {districtTown,isDistrict,parallelRoute,initialService,advanceService,reverseService,trainPoses,STATION} from './district.mjs?v=rail-97';
import {createDistrictRenderer} from './district-renderer.mjs?v=crossing-1';
import {CROSSING,crossingDistance,advanceCrossing,crossingDemand} from './district-landscape.mjs?v=rail-97';
import {createSky} from './sky.mjs?v=rail-90';
import {createNatureSky} from './sky-panorama.mjs?v=rail-90';
import {setTrainWindowLights} from './train-lighting.mjs?v=rail-90';
import {bakeFacade} from './facade-bake.mjs?v=rail-90';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
import {fullPowerLimit,tractionAcceleration,leverTarget} from './cab-power.mjs?v=rail-90';
import {TRAIN_TYPES,shinkansenTypes,limitedExpressTypes,isMonorail,isLimitedExpress,typeName,isExpress,isHighSpeed,intercityTrainSpeed,hasNamedParts,isLocomotive,soundKind,DESIGN_KEYS,EXPRESS_DESIGNS} from './train-types.mjs?v=rail-90';
import {propLimit,isMidori,facingRoad,STREET_ITEMS,clone,point,transform,openPorts,makeRoute,sampleRoute,sampleItem,distanceOnRoute,advance,validateScene,defaultTown,overlapsRail,railIntersections,validateReplay,BUILDING_TYPES,ROAD_TYPES,defaultFormation,formationLength,formationFitsRoute,formationLimit,formationDistances,formationOccupiesDistance,formationAdvance,effectiveFormation,LEGACY_CAR_LENGTH} from './core.mjs?v=field-1';
import {ROAD_CATALOG,roadPorts,snapRoad,validateRoadNetwork,buildExampleRoads} from './road-network.mjs?v=rail-90';
import {createRoadRenderer} from './road-renderer.mjs?v=town-cars-1';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let toastTimer=0;
// 案内は7秒で薄く消す（読み上げ用に文字は残す）。stay=true の注意は次の案内まで残す。
function say(s,stay=false){const t=$('#toast');t.classList.toggle('gate-notice',s==='ふみきりを保存しました。');t.textContent=s;t.classList.remove('toast-away');clearTimeout(toastTimer);if(!stay)toastTimer=setTimeout(()=>t.classList.add('toast-away'),7000);return s;}
// Start only the requested town's scenery alongside the saved works and track kit.
const sceneryURLs={
 'san-kai':'./san-kai-landscape.mjs?v=real-trip-1',
 'suspended':'./suspended-renderer.mjs?v=shiomi-3',
 'island':'./island-renderer.mjs?v=heli-slide-1',
 'mountain':'./mountain-renderer.mjs?v=field-1',
 'intercity':'./intercity-renderer.mjs?v=coast-5'
};
const failedModules=new Set();
async function loadSceneryModule(spec){
 // Browsers retain failed module loads. Give an explicit retry a fresh request URL.
 let url=spec;
 if(failedModules.has(spec)){
  const path=typeof import.meta.resolve==='function'?import.meta.resolve(spec):new URL(spec,import.meta.url).href;
  const fresh=new URL(path);fresh.searchParams.set('retry',String(Date.now()));url=fresh.href;
 }
 try{return await import(url);}
 catch(e){failedModules.add(spec);throw e;}
}
const initialId=new URLSearchParams(location.search).get('town');
if(Object.hasOwn(sceneryURLs,initialId))loadSceneryModule(sceneryURLs[initialId]).catch(()=>{});
// Boarding is styled inline. Wait for the game layout before measuring the canvas.
const layout=document.querySelector('link[rel="stylesheet"][href^="style.css"]');
if(layout&&layout.media==='print'){
 if(!layout.dataset.failed)await new Promise(resolve=>{
  layout.addEventListener('load',resolve,{once:true});
  layout.addEventListener('error',resolve,{once:true});
 });
 if(layout.dataset.failed){
  $('#load-detail').textContent='画面の準備ができませんでした。通信を確認して、もう一度開いてください。';
  throw Error('style.css');
 }
}
// 路面電車のおためし：ここから下の保存先をすべて画面内の入れ物に替え、本物の街・車庫には触れない。
const trial=isTramTrial(location.search),collectionId=new URLSearchParams(location.search).get('collection');
let collection;
try{collection=trial?null:await getCollection(collectionId);}
catch(error){document.querySelector('#load-detail').textContent=error.message;throw error;}
const persistentStorage=trial?trialStorage():collectionStorage(collection,window.localStorage);
usePosterStorage(persistentStorage);
const localStorage=trial?persistentStorage:await openRailDatabase(persistentStorage,collection?'machi-rail-works-'+collection.id:'machi-rail-works');
const KIT=await fetch('./assets/rail-kit.json').then(r=>{if(!r.ok)throw Error('線路データを取得できません');return r.json()}).catch(error=>{
 $('#load-detail').textContent='線路のデータを読みこめませんでした。通信を確認して、もう一度開いてください。';
 throw error;
});
const CONSIST=await fetch('./assets/consist-models.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null);
const cloneData=clone,loader=new GLTFLoader(),canvas=$('#world'),scene=new T.Scene();scene.background=createSky();scene.fog=new T.Fog('#d8e8f0',800,2400);
let renderer;try{renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});}catch(e){$('#load-detail').textContent='3D表示を開始できません。Safari・Chromeの新しいタブで開いてください。';throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const camera=new T.PerspectiveCamera(48,1,.08,3000),sun=new T.DirectionalLight('#fff4d9',3.0),ambient=new T.HemisphereLight('#f4fbff','#a4af80',2.7);sun.position.set(-60,130,30);scene.add(sun,ambient);sun.intensity=2.6;ambient.intensity=1.5;sun.position.set(-140,240,110);sun.target.position.set(200,0,-140);scene.add(sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-380,right:380,top:320,bottom:-320,near:1,far:950});sun.shadow.bias=-.00025;sun.shadow.normalBias=.16;
scene.add(camera);
const cockpit=createCockpit(camera);
const expressInterior=createExpressInterior();scene.add(expressInterior.root);
let scenicLook=null,scenicTime=performance.now(),autoCamera=false,autoElapsed=0,autoPhase=null,recordStarting=false,viewTrain=0;
let simulationTime=0,director=createDirector(),directorEpoch=0,directorPose=null,directorCut=-1,directorCandidates=null,directorCandidateTime=-Infinity,directorViewport=null,directorViewportKey='',directorObstacles=[],recordRequest=createRecordRequest(),cameraFrameDelta=0,directorFollow=null;
const cameraWorkSamples=[];
let autoRenderedPose=null;
let stationDoorCache=null;
const reducedCameraMotion=matchMedia('(prefers-reduced-motion: reduce)');
function invalidateAutoRecord(cancelStart=false){recordRequest=invalidateRecordRequest(recordRequest,cancelStart);}
function resetDirector(){directorEpoch++;directorCandidates=null;directorCandidateTime=-Infinity;directorFollow=null;autoRenderedPose=null;}
$('#seek').addEventListener('input',()=>{scenicLook=null;});
const material=(color)=>new T.MeshStandardMaterial({color,roughness:.9});
const ground=new T.Mesh(new T.PlaneGeometry(3000,3000),material('#72836c'));ground.rotation.x=-Math.PI/2;ground.position.y=-.5;ground.receiveShadow=true;scene.add(ground);
// A small, seamless meadow tile gives the original building plots a sense of scale.
{
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const x=i%64*Math.PI/32,y=(i>>6)*Math.PI/32;
    let v=220+8*Math.sin(i*i*2.719);
    for(let j=1;j<=13;j++)v+=4*Math.cos((j%7+1)*x+((j*j*5)%17-8)*y+j*2.7);
    pixels.set([v,v,v,255],i*4);
  }
  const map=new T.DataTexture(pixels,64,64);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(10,10);
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.needsUpdate=true;ground.material.map=map;ground.material.color.set('#879e71');
}
const townRoot=new T.Group(),railRoot=new T.Group(),markers=new T.Group(),trainRoot=new T.Group();scene.add(townRoot,railRoot,markers,trainRoot);
const skyMat=material('#cad6c1');const distant=new T.InstancedMesh(new T.BoxGeometry(1,1,1),skyMat,38),dummy=new T.Object3D();for(let i=0;i<38;i++){const a=i/38*Math.PI*2,h=14+(i*17%29);dummy.position.set(200+Math.cos(a)*900,h/2-.5,-140+Math.sin(a)*900);dummy.scale.set(18+i%5*4,h,18);dummy.updateMatrix();distant.setMatrixAt(i,dummy.matrix)}scene.add(distant);
let paintDraft=null,paintDrafts=null,paintTouched=new Set(),paintTarget='main',mainPaint=null,otherPaint=null;
let trainLibrary=[],libraryError='',libraryWritable=true,paintBaseTown=null,paintType='original',paintEditId=null,typeDrafts={},savingTrain=false,choicesKey='',paintOriginalEntry=null,nameComposing=false;
let countryShotKey=null,countryReplayTime=null;
const isStationLoop=t=>isIsland(t)||isTokyo(t)||isSuspended(t);
const loopStations=t=>isSuspended(t)?suspendedStations:isIsland(t)?islandStations:tokyoStations;
const loopName=t=>isSuspended(t)?'潮見けんすい線':isIsland(t)?'未来島モノレール':'東京地下かんじょう線';
let tripWorld=null, updateTripLand=null, lastTripPhase=null;
const tripViewDirection=new T.Vector3();
let tripSky=null,manualTripPeriod=null;
const tripPanel=$('#trip-panel'),tripSelect=$('#trip-service');
function resetTrip(fromPort=false){
 const kind=town.tripService||'express';
 trainState=newService(kind,false,fromPort);oppositeState=newService(kind==='express'?'local':'express',true,fromPort);
 lastTripPhase=null;manualTripPeriod=null;
}
tripSelect.onchange=()=>{if(!town.trip||replay||recording||journeyCapturing)return;town.tripService=tripSelect.value;resetTrip(trainState.dir<0);persist();ui();};
$('#trip-times').onclick=()=>{
 const schedule=timetable(town.tripService||'express',trainState.dir<0);
 $('#trip-stops').replaceChildren(...schedule.map(({station,at})=>{
  const row=document.createElement('li');
  row.textContent=station.name+'　'+(at===null?'通過':clockText(at));return row;
 }));$('#trip-dialog').showModal();
};
let suspendedRenderer=null;
let islandRenderer=null;
const farTrains=createFarTrains();// 船から島が遠い間だけ、島の列車を1両1回の描画にまとめる
let flightSeconds=0,exteriorFlight=false,airportRequest=null;
const onAirportFlight=()=>camMode==='airliner'||camMode==='heli-ride';
const onShipDeck=()=>camMode==='ship-deck';
const deckVisitActive=()=>onShipDeck()&&!!islandRenderer?.visit&&islandRenderer.visit.phase!=='hub';
const liftRiding=()=>deckVisitActive()&&!!islandRenderer.visit.liftRide;
const liftOutside=()=>liftRiding()&&!!islandRenderer.visit.outside;
// Inside the car, or at the observatory windows once the rider has stepped out.
const liftInsideLabel=()=>['galleryWalk','observatory','galleryReturn'].includes(islandRenderer?.visit?.phase)?'展望室の中':'かごの中';
function setLiftOutside(on){
  const visit=islandRenderer?.visit;if(!liftRiding())return;
  visit.setOutside(on);viewAdjustment=neutralAdjustment();
  $('#view-name').textContent=shipVisitLabel(visit);
}
const visitLabels={hub:'海上都市・帰りの搭乗口',walk:'塔へ向かう動く歩道',tower:'電波塔・エレベーター乗り場',
  towerEntry:'電波塔の中へ',boardLift:'ガラスかごに乗る',up:'展望エレベーター・上り',galleryWalk:'展望室・窓辺へ',
  observatory:'電波塔・展望台',galleryReturn:'展望室・帰りの乗り場',down:'展望エレベーター・下り',exitLift:'電波塔・下の乗り場'};
function shipVisitLabel(visit){
  const name=visit.building==='west'?'西棟':'東棟';
  if(visit.outside)return '塔の外からエレベーターを見る';
  if(visit.phase==='walk'&&visit.building)return name+'前で降ります';
  return visitLabels[visit.phase]||({eastWalk:'東棟へ向かう動く歩道',eastBack:'塔へ戻る動く歩道',alight:name+'前で下車',
    plaza:name+'・入口広場',enter:name+'・ロビーへ',lobby:name+'・ロビー',leave:'動く歩道に戻る'})[visit.phase];
}
const flightKind=()=>camMode==='heli-ride'?'heli':'plane';
let voyageModule=null,loadingVoyage=null,flightDecision='',returnFlight=false,boardingTicket=0;
let flightPose=null,manualShipView=false,choiceSeconds=0,deckArrival='plane';
let bridgeView=false,viewingDeckPark=false,heliCabin=null,planeCabin=null,flightShot='front',rideAuto=false,rideAutoCut=-1;
let deckWalker=null,deckNavigation=null,freeResumePhase=null;
const freeWalking=()=>onShipDeck()&&!!deckWalker?.active;
function insideHeli(){return camMode==='heli-ride'&&!exteriorFlight&&!islandRenderer?.boarding?.active;}
let cabinYaw=0,cabinPitch=0;
function loadVoyage(){
  if(!loadingVoyage)loadingVoyage=import('./island-voyage.mjs?v=liner-sailing-1').then(module=>voyageModule=module).catch(error=>{loadingVoyage=null;throw error;});
  return loadingVoyage;
}
function flightTiming(){return voyageModule.voyageTiming(flightKind());}
function endOfFlight(timing){
  return returnFlight?timing.returnEnd:flightDecision==='ship'?timing.shipEnd:timing.islandEnd;
}
function airportHeli(){
  const {origin:[x,y,z],yaw}=aircraftEntries.heli;
  return {x,y,z,yaw};
}
function showGateButtons(deck){
  const timing=kind=>voyageModule?.voyageTiming(kind);
  for(const [id,kind,number,vehicle] of [['gate-plane','plane',1,'飛行機'],['gate-heli','heli',2,'ヘリ']]){
    const el=document.getElementById(id),schedule=timing(kind);
    el.querySelector('small').textContent=number+'番のりば'+(schedule?' · 約'+(deck?schedule.returnEnd:schedule.islandEnd)+'秒':'');
    el.querySelector('span').textContent=deck?vehicle+'で空港へ':(kind==='plane'?'左 · ':'右 · ')+vehicle+'へ';
  }
}
function gateStatus(){
  const {phase,kind,progress}=gateWalk.state();
  if(phase==='enter')return '連絡通路から2階の出発ロビーへ';
  if(phase==='back')return '出発ロビーへ戻っています';
  if(phase==='lobby')return '乗りたい機体を選んでください';
  const gate=kind==='plane'?'01 旅客機':'02 ヘリコプター';
  return gate+(phase==='boarding'?' · 搭乗します':progress>.76?' · 機体の乗り口へ':' · 搭乗橋を進んでいます');
}
const flightView=document.querySelector('#flight-view');
const flightCabin=document.createElement('button');
flightCabin.id='flight-cabin';flightCabin.hidden=true;flightView.after(flightCabin);
flightCabin.onclick=()=>setRideView(flightShot==='cabin'?'front':'cabin');
flightView.onclick=()=>{
  if(onAirportFlight()){setRideView(exteriorFlight?(camMode==='heli-ride'?'front':'right'):'follow');return;}
  if(liftRiding()){setLiftOutside(!liftOutside());syncFlightControls();return;}
  if(onShipDeck()){
    if(bridgeView){setRideView('front');return;}
    viewingDeckPark=!viewingDeckPark;viewAdjustment=neutralAdjustment();
    $('#view-name').textContent=viewingDeckPark?'船首のプールと甲板公園':'海上都市・帰りの搭乗口';
    syncFlightControls();
  }
};
const flightControls=document.querySelector('#flight-controls');
const ferryButton=document.createElement('button'),ferryMenu=document.createElement('dialog');
ferryButton.id='ferry-open';ferryButton.hidden=true;$('#stage').append(ferryButton);
ferryMenu.id='ferry-menu';ferryMenu.setAttribute('aria-label','街を結ぶ連絡船');document.body.append(ferryMenu);
let ferryRequest=null,ferryTrip=null,ferryOpening=false;
const transferStop=t=>isIsland(t)?'island':isSuspended(t)?'suspended':isMountain(t)?'mountain':t.trip==='san-kai-v1'?'san-kai':null;
const ferryPort=()=>transferStop(town);
const byBus=()=>isMountain(town)||!!town.trip;
const stopName=()=>({mountain:'温泉街','san-kai':'山海温泉港',island:'未来島ゲート',suspended:'潮見海岸'})[ferryPort()];
// Only a pier identifier, scoped to this tab and this collection. Never copy a town.
const ferryResumeKey='rail-pier:'+(collection?.id||'');
function rememberPier(id){
 try{
  if(id&&!townStore.temporary)sessionStorage.setItem(ferryResumeKey,id);
  else sessionStorage.removeItem(ferryResumeKey);
 }catch{}
}
const guideRide=new URLSearchParams(location.search).get('ride');
function resumePier(){
 if(trial)return;
 if(entryId==='mountain'&&isMountain(town)&&guideRide==='ropeway'){
  setCamera('ropeway-up');return;
 }
 if(entryId==='island'&&isIsland(town)&&['space','ferry'].includes(guideRide)){
  dockTrain();openFerry(guideRide==='space');return;
 }
 try{
  if(entryId==='resume'&&ferryPort()&&sessionStorage.getItem(ferryResumeKey)===ferryPort()){
   dockTrain();openFerry();return;
  }
 }catch{}
 rememberPier(null);
}
function ferryAvailable(){
 return !trial&&(ferryPort()||isTokyo(town))&&mode==='watch'&&!townBlocked()&&!paintDraft&&!journeyCapturing&&!lakeCruise&&
   !cruiseOpening&&!cableMode(camMode)&&!ropewayMode(camMode)&&!lakewayMode(camMode)&&
   !onAirportFlight()&&!onShipDeck()&&camMode!=='airport-gate'&&!soundStationPreview;
}
function atPierStation(){
 const st=viewTrain===1?oppositeState:trainState;
 if(isMountain(town))return st?.stationPhase==='dwell'&&st.label==='温泉街';
 if(town.trip)return st?.stationPhase==='dwell'&&st.s===tripStops.at(-1).m;
 return st?.stationPhase==='dwell'&&st.station===(isIsland(town)?0:4);
}
function syncFerry(){
 const available=ferryAvailable();
 if(!available||(town.trip&&ferryRequest&&(ferryRequest.walk?trainState.dir>0:trainState.dir<0))||ferryRequest?.owner!==town||ferryRequest?.train!==viewTrain)ferryRequest=null;
 if(ferryButton.hidden===!!available)ferryButton.hidden=!available;
 if(!available)return;
 const parent=isIsland(town)?flightControls:$('#stage');
 if(ferryButton.parentElement!==parent)parent.append(ferryButton);
 const text=ferryRequest?.walk?'乗換予約を取消':ferryRequest?(byBus()?'バスの予約を取消':'船の予約を取消'):
  isMountain(town)?'港へ送迎バス':town.trip?'電車・バスに乗換':isTokyo(town)?'特急の旅へ乗換':isIsland(town)?'潮見へ連絡船':'未来島へ連絡船';
 if(ferryButton.textContent!==text)ferryButton.textContent=text;
 if(ferryRequest?.walk){if(atLink())openLink(false);}
 else if(ferryRequest&&atPierStation())openFerry();
}
function dockTrain(){
 viewTrain=0;$('#view-train').value='0';
 if(isMountain(town))updateRoute(false);
 else if(town.trip)resetTrip(true);
 else if(isSuspended(town)){
  trainState=startSuspended(true,town.formation.count);oppositeState=startSuspended(false,town.formation.count);
  route=lineFor(trainState);oppositeRoute=lineFor(oppositeState);
 }else{
  trainState=initialLoop(effectiveFormation(town),islandCarLength,islandStations);
  oppositeState=initialIslandOuter(effectiveFormation(town,true));
 }
 setAutoCamera(false);setCamera('follow');applyVisual(visualState());ui();
}
async function openFerry(starVisit=false){
 if(ferryOpening||ferryTrip||!ferryAvailable())return;
 const owner=town;
 ferryOpening=true;ferryRequest=null;airportRequest=null;
 try{
  const bus=byBus();
  const [{createCrossing},model]=await Promise.all([loadSceneryModule(bus?'./onsen-shuttle.mjs':'./harbor-crossing.mjs?v=adventure-1'),bus?traffic.shuttle():null]);
  if(town!==owner||!ferryAvailable())return;
  const from=ferryPort();
  setAutoCamera(false);setCamera('follow');
  ferryMenu.setAttribute('aria-label',bus?'温泉郷の送迎バス':'街を結ぶ連絡船');
  if(bus){
   dockTrain();
   // A shortcut from the city shifts the visible window to the port.
   if(tripWorld)updateTripLand(tripStops.at(-1).m,-1);
  }
  const trip=createCrossing({from,scene,renderer,camera,menu:ferryMenu,phase:lightingPhase,model,
   rideLabel:id=>id==='mountain'?'登山鉄道にのる':town.tripService==='local'?'普通にのる':'特急にのる',
   updateRoad(){
    traffic.root.visible=false;
    if(tripWorld)updateTripLand(tripStops.at(-1).m,-1);
    else mountainRenderer?.update('follow',mountainControl,[trainState,oppositeState],lastVisual,simulationTime,cableCarClock(),ropewayClock());
   },
   sound:audioEnabled&&audioContext?{context:audioContext,output:audioGain}:null,
   onSail:bus?undefined:()=>adventure.award('ship'),onVisit:()=>adventure.award('hoshimi'),
   updatePort(view,t){
    if(suspendedRenderer){
     suspendedRenderer.update(simulationTime+t,lightingPhase,view);
     suspendedRenderer.ferry.visible=false;
    }
    islandRenderer?.update(simulationTime+t,lastVisual?.body,lastVisual?.opposite?.cars?.[0]?.body,null,null,0,false,lightingPhase);
   },
   prepare:async id=>{
    const target=townStore.slots[id]||presetTown(id);
    if(transferStop(target)!==id)throw Error('乗り場がありません。');
    await prepareScenery(target);
   },
   async move(id){
    if(!await switchTown(id))throw Error('街を切り替えられませんでした。');
    rememberPier(id);dockTrain();
    if(tripWorld)updateTripLand(tripStops.at(-1).m,-1);
   },
   close(){
    ferryTrip=null;rememberPier(null);traffic.root.visible=true;dockTrain();
    say(townStore.temporary?libraryError:stopName()+(town.trip?'から都央へ。発車ボタンで出発します。':'です。発車すると電車が走ります。'));
   }});
  trainState.playing=false;stopSceneAudio();ferryTrip=trip;rememberPier(from);
  if(starVisit===true&&from==='island')trip.visitFromDock?.();
 }catch(error){console.error(error);say((byBus()?'送迎バス':'連絡船')+'を準備できませんでした。もう一度お試しください。',true);}
 finally{ferryOpening=false;}
}
// The express route has two different transfer stations. Share its single HUD button.
function atLink(){
 const st=viewTrain===1?oppositeState:trainState;
 return st?.stationPhase==='dwell'&&(isTokyo(town)?st.station===1:st.s===0);
}
function linkMenu(){
 const city=isTokyo(town),station=city?'東京駅':'都央駅',here=atLink();
 const label=city?'都央駅へ':'東京駅へ';
 const actions=[];
 if(!here&&(city||(viewTrain===0&&trainState.dir<0))){
  actions.push([station+'でおりる予約',()=>{
   ferryRequest={owner:town,train:viewTrain,walk:true};
   if(!trainState.playing)$('#play').click();
   say(station+'に着いたら、連絡通路へ進みます。');
  }]);
 }
 actions.push([here?'連絡通路を歩く':station+'から歩く',()=>openLink(false)],
   ['すぐ乗り換える',()=>openLink(true)]);
 if(!city)actions.push(['登山鉄道へバス',openPierMenu]);
 actions.push(['とじる',()=>{}]);
 const heading=document.createElement('strong');
 heading.textContent=station+'から'+label;
 ferryMenu.setAttribute('aria-label','電車の乗り換え');ferryMenu.replaceChildren(heading);
 for(const [text,act] of actions){
  const b=document.createElement('button');b.textContent=text;b.onclick=()=>{ferryMenu.close();act();};ferryMenu.append(b);
 }
 ferryMenu.showModal();
}
async function openLink(quick){
 if(ferryTrip||ferryOpening||!ferryAvailable())return;
 const owner=town,toTokyo=!isTokyo(town),id=toTokyo?'tokyo':'san-kai',previous=trainState.playing;
 ferryRequest=null;ferryOpening=true;trainState.playing=false;
 try{
  const {startWalk,atTokyo}=await loadSceneryModule('./station-walk.mjs');
  if(town!==owner)return;
  if(!ferryAvailable()){trainState.playing=previous;return;}
  const target=townStore.slots[id]||presetTown(id);
  if(toTokyo?!isTokyo(target):!target.trip)throw Error('乗り換え先の駅がありません。');
  setAutoCamera(false);stopSceneAudio();
  ferryTrip=startWalk({renderer,camera,menu:ferryMenu,quick,toTokyo,local:target.tripService==='local',
   source:viewTrain,prepare:()=>prepareScenery(target),
   // Use the selected train's existing body and door animations. Restore its parent before switching towns.
   borrow(world,index){
    const other=index===1,root=other?oppositeRoot:trainRoot,parts=other?oppositeParts:carParts;
    const length=other?oppositeCarLength:carLength,formation=effectiveFormation(town,other);
    const offsets=parts.map(c=>({bogies:c.bogieOffsets,bodyAnchor:c.bodyAnchor}));
    const line={sample:x=>[x,0,0,0,0]};
    const cars=trainPoses(line,{s:0,dir:1},formation,length,offsets);
    const visible=root.visible;world.add(root);root.visible=true;
    // Align the camera with a real door on the first car, even for a custom consist.
    const stops=[-1,1].map(side=>{
     const doors=(parts[0]?.doorTargets||[]).filter(d=>d.side===side);
     return -(doors.sort((a,b)=>Math.abs(a.center[0]+3)-Math.abs(b.center[0]+3))[0]?.center[0]??0);
    });
    return {show(x,z,dir,door){
     root.rotation.y=dir>0?0:Math.PI;root.position.set(x+dir*stops[z*dir<0?1:0],-1.14,z);
     placeCars(parts,cars);
     animateDoors(parts,cars,{speed:0,service:{stationPhase:'dwell',dwell:7.7-door}},true,-z*dir);
    },release(){
     root.position.set(0,0,0);root.rotation.y=0;root.visible=visible;scene.add(root);
    }};
   },
   async move(index){
    if(!await switchTown(id))throw Error('乗り換え先を開けませんでした。');
    viewTrain=index;$('#view-train').value=String(index);
    if(toTokyo){
     trainState=atTokyo(trainState,tokyoStations);
     oppositeState=atTokyo(oppositeState,tokyoInnerStations);
    }else resetTrip(false);
    setCamera('front');applyVisual(visualState());
    // Start loading the surface station while the passenger is still on the escalator.
    if(toTokyo)tokyoRenderer.update(trainView(lastVisual,index===1).body,camMode,false,lightingPhase,false,camera.position);
   },
   close(message){
    resizePending=true;
    ferryTrip=null;applyVisual(visualState());ui();
    say(townStore.temporary?libraryError:message);
   }});
 }catch(error){
  if(owner===town)trainState.playing=previous;
  console.error(error);say('駅の準備ができませんでした。もう一度お試しください。',true);ui();
 }finally{ferryOpening=false;}
}
ferryButton.onclick=()=>{
 if(!ferryAvailable()||ferryOpening||ferryTrip)return;
 if(ferryRequest?.walk){ferryRequest=null;say('乗り換えの予約を取り消しました。');return;}
 if(!ferryRequest&&(town.trip||isTokyo(town))){linkMenu();return;}
 openPierMenu();
};
function openPierMenu(){
 const vehicle=byBus()?'バス':'船';
 ferryMenu.setAttribute('aria-label',byBus()?'温泉郷の送迎バス':'街を結ぶ連絡船');
 if(ferryRequest){ferryRequest=null;say(vehicle+'の予約を取り消しました。');return;}
 if(atPierStation()){openFerry();return;}
 const name=stopName();
 const heading=document.createElement('strong');heading.textContent=name+'から'+(byBus()?'送迎バス':'連絡船')+'にのる';
 ferryMenu.replaceChildren(heading);
 for(const [label,act] of [['駅でおりる予約',()=>{
    airportRequest=null;ferryRequest={owner:town,train:viewTrain};
    if(!trainState.playing)$('#play').click();
    say(name+'に着いたら'+vehicle+'のりばへ移動します。');
  }],['すぐ'+vehicle+'のりばへ',openFerry],['とじる',()=>{}]]){
  if(town.trip&&(viewTrain!==0||trainState.dir<0)&&label==='駅でおりる予約')continue;
  const button=document.createElement('button');button.textContent=label;
  button.onclick=()=>{ferryMenu.close();act();};ferryMenu.append(button);
 }
 ferryMenu.showModal();
};

const airportIndex=islandStations.findIndex(stop=>stop.name==='未来島空港');
function atAirport(){
  const train=viewTrain===1?oppositeState:trainState;
  return train?.station===airportIndex&&train.stationPhase==='dwell';
}
function boardAirportTrain(){
  const other=viewTrain===1,formation=effectiveFormation(town,other);
  const stops=other?islandOuterStations:islandStations,dir=other?-1:1;
  const stop={...initialLoop(formation,islandCarLength,stops),station:airportIndex,dir,
    s:stops[airportIndex].s+dir*(formation.count-1)*(islandCarLength+.45)/2};
  if(other)oppositeState=stop;else trainState=stop;
  trainState.playing=false;
  setCamera('station',false,true);applyVisual(visualState());ui();
}
const gates=document.querySelector('#boarding-gates');
const gateButtons=[$('#gate-plane'),$('#gate-heli')];
const gateWalk=createGateWalk(),gateStage=$('#stage');
let shipFrame=null,flightStartedAt=0;
function shipPoint(x,y,z){
  const point=voyageModule.shipToWorld({x,y,z},shipFrame);
  return new T.Vector3(point.x,point.y,point.z);
}
const shipOffer=document.querySelector('#ship-offer');
const boardButton=document.querySelector('#flight-board');
const bridgeButton=document.createElement('button');
bridgeButton.id='deck-bridge';bridgeButton.textContent='操舵室から見る';bridgeButton.hidden=true;
gates.append(bridgeButton);
bridgeButton.onclick=()=>{
  if(!onShipDeck()||freeWalking()||deckVisitActive())return;
  bridgeView=true;viewingDeckPark=rideAuto=autoCamera=false;
  viewAdjustment=neutralAdjustment();$('#toast').classList.add('toast-away');
  $('#view-name').textContent='海上都市船・操舵室';syncFlightControls();
};
const walkButton=$('#deck-walk'),liftButton=$('#deck-lift');
const westStop=$('#deck-west'),eastStop=$('#deck-east'),enterLobby=$('#deck-enter'),backToWalk=$('#deck-backwalk');
function beginVisit(phase){
  const visit=islandRenderer?.visit;
  if(!onShipDeck()||!visit||townBlocked())return;
  boardingTicket++;
  if(deckWalker?.suspended&&phase==='hub'){resumeFreeWalk();return;}
  if(freeWalking()){
    if(phase==='hub'){stopFreeWalk();return;}
    deckWalker.suspend();freeResumePhase=phase==='up'?'tower':phase.startsWith('free-exit-')?'walk':phase==='enter'||phase.startsWith('free-')?'lobby':'tower';
    if(phase==='up')visit.start('tower');
  }
  if(phase==='up'){
    const shore=voyageModule.worldToShip({x:-540,y:20,z:-450},shipFrame);
    visit.faceShore(shore.x+125,shore.z+90);
  }
  visit.start(phase==='up'?'ascend':phase==='down'?'descend':phase);
  viewingDeckPark=false;viewAdjustment=neutralAdjustment();
  if(phase!=='hub')trainState.playing=true;
  $('#view-name').textContent=shipVisitLabel(visit);
  syncFlightControls();ui();
}
westStop.onclick=()=>beginVisit('west');
eastStop.onclick=()=>beginVisit('east');
enterLobby.onclick=()=>openShipInterior(islandRenderer?.visit?.building);
backToWalk.onclick=()=>beginVisit('leave');
walkButton.onclick=()=>beginVisit('walk');
liftButton.onclick=()=>beginVisit(islandRenderer?.visit?.phase==='observatory'?'down':'up');
// The camera strip selects a shot, never an itinerary or vehicle.
function setRideView(name,automatic=false){
  if(!automatic){rideAuto=false;autoCamera=false;}
  if(onShipDeck()){
    if(bridgeView&&name!=='left'&&name!=='right'){
      bridgeView=false;$('#view-name').textContent=name==='follow'?'船首のプールと甲板公園':'海上都市・帰りの搭乗口';
    }
    if(!freeWalking()&&!deckVisitActive())viewingDeckPark=!['front','left','right'].includes(name);
    if(liftRiding())setLiftOutside(name==='follow');
    viewAdjustment=neutralAdjustment();
    if(shipInterior||freeWalking()){if(name==='left')activeWalker().look(300,0);else if(name==='right')activeWalker().look(-300,0);}
    else if(name==='left'||name==='right')viewAdjustment.yaw=name==='left'?-Math.PI/2:Math.PI/2;
  }else{
    flightShot=['front','left','right','cabin'].includes(name)?name:'outside';
    exteriorFlight=flightShot==='outside';manualShipView=!automatic;
    viewAdjustment=neutralAdjustment();
    $('#view-name').textContent=({front:'操縦席',left:'左の窓',right:'右の窓',cabin:camMode==='airliner'?'客室':'後部席',outside:'機体を見る'})[flightShot];
  }
  syncFlightControls();
}
function tickRideAuto(){
  if(!rideAuto||(!onAirportFlight()&&!onShipDeck()))return;
  const cut=Math.floor(simulationTime/8);if(cut===rideAutoCut)return;
  rideAutoCut=cut;
  const shots=onAirportFlight()?['front','left','cabin','right','follow']:['front','left','right','follow'];
  setRideView(onAirportFlight()&&shipCameraWeight()>0?'follow':shots[((cut%shots.length)+shots.length)%shots.length],true);
}
let rideBandBackup=null;
function syncRideBand(riding){
  const buttons=$$('[data-camera]');
  const extras=[$('#view-train'),$('#traffic-settings'),$('#traffic-vehicle')];
  const select=$('#window-view');
  // The thumbnails are train views; aboard an aircraft or on the ship they would mislead, so show the words only.
  $('#cameras').classList.toggle('vehicle-band',!!riding);
  if(riding){
    if(!rideBandBackup)rideBandBackup={buttons:buttons.map(b=>[b,b.hidden,b.querySelector('span')?.textContent]),extras:extras.map(b=>[b,b.hidden]),options:[...select.options].map(o=>o.textContent)};
    for(const b of buttons){
      const name=b.dataset.camera,keep=['front','left','right','follow'].includes(name);
      b.hidden=!keep;
      const lift=liftRiding(),text=lift?({front:liftInsideLabel(),left:'左を見る',right:'右を見る',follow:'外から見る'})[name]:onShipDeck()?({front:'乗り場を見る',left:'左を見る',right:'右を見る',follow:'甲板をながめる'})[name]:({front:'操縦席',left:'左の窓',right:'右の窓',follow:'機体を見る'})[name];
      const label=b.querySelector('span');if(keep&&label&&label.textContent!==text)label.textContent=text;
      b.classList.toggle('active',onAirportFlight()&&(flightShot===name||name==='follow'&&flightShot==='outside')||lift&&name===(liftOutside()?'follow':'front'));
    }
    extras.forEach(b=>b.hidden=true);
    for(const o of select.options){if(!o.value)o.textContent=onShipDeck()?'見回す':'窓を選ぶ';else if(o.value==='left')o.textContent=onShipDeck()?'左を見る':'左の窓';else if(o.value==='right')o.textContent=onShipDeck()?'右を見る':'右の窓';o.hidden=!!o.value&&!['left','right'].includes(o.value);}
    select.value=onAirportFlight()&&['left','right'].includes(flightShot)?flightShot:'';
    $('#auto-camera').setAttribute('aria-pressed',String(rideAuto));$('#auto-camera').textContent=rideAuto?'オート視点 ON':'オート視点';
  }else if(rideBandBackup){
    for(const [b,hidden,label]of rideBandBackup.buttons){b.hidden=hidden;if(label&&b.querySelector('span'))b.querySelector('span').textContent=label;}
    for(const [b,hidden]of rideBandBackup.extras)b.hidden=hidden;
    [...select.options].forEach((o,i)=>{o.textContent=rideBandBackup.options[i];o.hidden=false;});
    rideBandBackup=null;
  }
}
const freeButton=$('#deck-free'),freeControls=$('#deck-free-controls'),nearButton=$('#deck-near'),runButton=$('#deck-run'),stickButton=$('#deck-stick');
let nearAction=null,freeLoading=false,deckWalkModule=null,destJumping=false;
const destButton=$('#deck-dest'),destMenu=$('#deck-dest-menu'),deckFade=$('#deck-fade');
const interiorPanel=$('#ship-interior'),interiorFloor=$('#ship-interior-floor'),escalatorButton=$('#ship-escalator');
const floorToggle=$('#ship-floor-toggle'),floorMenu=$('#ship-floor-menu'),interiorNote=$('#ship-interior-note');
let shipInterior=null,interiorRequest=null,floorMenuFromLanding=false;
const activeWalker=()=>shipInterior?.walker||deckWalker;
function showFloorMenu(on,landing=false){
  floorMenuFromLanding=on&&landing;floorMenu.hidden=!on;floorToggle.setAttribute('aria-expanded',String(on));
}
async function openShipInterior(side){
  if(!['east','west'].includes(side)||!onShipDeck()||shipInterior||interiorRequest||townBlocked())return;
  const ticket=boardingTicket,owner=islandRenderer,visit=owner.visit,phase=visit.phase,walk=freeWalking();
  interiorRequest={};const request=interiorRequest;
  say('ビルの中を準備しています…');
  try{
    const {createShipInterior,shipFloorNames}=await import('./island-ship-interior.mjs?v=stationery-mall-1');
    if(interiorRequest!==request||ticket!==boardingTicket||owner!==islandRenderer||!onShipDeck()||townBlocked()||visit.phase!==phase||(walk&&!freeWalking()))return;
    shipInterior=createShipInterior({side,status(text){interiorNote.textContent=text;},setFloorLabel(floor){
      interiorNote.textContent='';
      const name=side==='west'?'西棟':'東棟';
      interiorFloor.textContent=name+' '+floor+'F · '+shipFloorNames[floor];
      $('#view-name').textContent=interiorFloor.textContent;
      runButton.textContent='はしる';runButton.setAttribute('aria-pressed','false');
    }});
    deckWalker?.clearInput();viewAdjustment=neutralAdjustment();viewingDeckPark=false;setDestMenu(false);
    setAutoCamera(false);canvas.focus();$('#toast').classList.add('toast-away');$('#toast').textContent='';
  }catch(error){console.error(error);if(interiorRequest===request)say('ビルを読み込めませんでした。もう一度お試しください。');}
  finally{if(interiorRequest===request)interiorRequest=null;syncFlightControls();}
}
function clearShipInterior(){
  interiorRequest=null;
  if(!shipInterior)return;
  shipInterior.dispose();shipInterior=null;showFloorMenu(false);interiorPanel.hidden=true;delete canvas.dataset.shipInterior;
}
function exitShipInterior(){
  clearShipInterior();viewAdjustment=neutralAdjustment();
  $('#view-name').textContent=freeWalking()?'甲板を自由に歩く':shipVisitLabel(islandRenderer.visit);
  runButton.textContent=deckWalker?.running?'あるく':'はしる';
  runButton.setAttribute('aria-pressed',String(!!deckWalker?.running));
  canvas.focus();syncFlightControls();say('ビルの前に戻りました。');
}
function useInteriorLanding(){
  const kind=shipInterior?.near();
  if(kind==='escalator'){showFloorMenu(false);shipInterior.toFloor(3-shipInterior.floor,'escalator',true);}
  if(kind==='lift'){showFloorMenu(true,true);shipInterior.walker.clearInput();}
}
escalatorButton.onclick=()=>{if(shipInterior){showFloorMenu(false);shipInterior.toFloor(3-shipInterior.floor,'escalator',shipInterior.near()==='escalator');}};
floorToggle.onclick=()=>showFloorMenu(floorMenu.hidden,shipInterior?.near()==='lift');
floorMenu.onclick=event=>{
  const button=event.target.closest('button[data-floor]');if(!button||!shipInterior)return;
  const local=floorMenuFromLanding;showFloorMenu(false);shipInterior.toFloor(Number(button.dataset.floor),'lift',local);
};
function syncInteriorControls(){
  interiorPanel.hidden=!shipInterior;
  if(!shipInterior)return;
  const {floor,moving}=shipInterior, landing=shipInterior.near();
  if(!floorMenu.hidden&&(moving||floorMenuFromLanding&&landing!=='lift'))showFloorMenu(false);
  canvas.dataset.shipInterior=JSON.stringify({floor,moving,landing,position:shipInterior.walker.position});
  escalatorButton.hidden=floor>2;escalatorButton.disabled=floorToggle.disabled=moving;
  const text=(floor===1?'2Fへ上る':'1Fへ下る')+'エスカレーター';
  if(escalatorButton.textContent!==text)escalatorButton.textContent=text;
  for(const button of floorMenu.children)button.disabled=moving||Number(button.dataset.floor)===floor;
}
async function startFreeWalk(){
  if(!onShipDeck()||islandRenderer?.visit?.phase!=='hub'||freeLoading)return;
  const owner=islandRenderer,poolView=viewingDeckPark;freeLoading=true;
  try{
    const [walkModule,{deckWalkLayout}]=await Promise.all([import('./island-deck-walk.mjs?v=deck-dest-1'),import('./island-city-ship.mjs?v=night-lod-2')]);
    const {createDeckNavigation,createDeckWalk}=walkModule;deckWalkModule=walkModule;
    if(owner!==islandRenderer||!onShipDeck())return;
    if(!deckWalker){
      const root=owner.shipRoot;if(!root)return;
      root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert();
      const aircraft=owner.deckAircraft.map(mesh=>{
        mesh.updateWorldMatrix(true,true);const bounds=new T.Box3();
        mesh.traverseVisible(part=>{if(!part.isMesh)return;part.geometry.computeBoundingBox();bounds.union(part.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(part.matrixWorld)));});
        const c=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
        return {x:c.x,z:c.z,rx:size.x/2,rz:size.z/2};
      });
      deckNavigation=createDeckNavigation(root,T,deckWalkLayout,aircraft);deckWalker=createDeckWalk(deckNavigation);
    }
    if(!deckWalker.start(islandRenderer.visit.freeStart())){say('歩く場所の準備ができませんでした。');return;}
    viewingDeckPark=false;rideAuto=false;viewAdjustment=neutralAdjustment();trainState.playing=true;canvas.focus();
    $('#view-name').textContent='甲板を自由に歩く';
    if(poolView){
      const at=walkModule.findDestination(deckNavigation,'pool');
      if(at&&deckWalker.teleport(at,at.yaw)&&swimAction())return;
    }
    say(matchMedia('(pointer:coarse)').matches?'左下の丸で歩き、ドラッグで見回します。「行き先」を押すと、プール・公園・ビルなどへ歩いて向かえます。':'左下の丸かWASDキーで歩き、ドラッグで見回します。「行き先」を押すと、プール・公園・ビルなどへ歩いて向かえます。');
  }catch(e){console.error(e);say('歩く準備ができませんでした。もう一度お試しください。');}
  finally{freeLoading=false;syncFlightControls();}
}
function stopFreeWalk(){deckWalker?.stop();freeResumePhase=null;islandRenderer?.visit?.start('hub');viewingDeckPark=false;viewAdjustment=neutralAdjustment();$('#view-name').textContent='海上都市・帰りの搭乗口';syncFlightControls();}
function resumeFreeWalk(){
  const visit=islandRenderer?.visit,shot=visit?.cameraPose();
  const p=shot?{x:shot.position[0],y:shot.position[1]-1.62,z:shot.position[2]}:deckWalker?.position;
  visit?.start('hub');
  if(p&&!deckWalker.resume(p))deckWalker.resume(deckWalker.position);
  freeResumePhase=null;viewAdjustment=neutralAdjustment();$('#view-name').textContent='甲板を自由に歩く';
}
freeButton.onclick=startFreeWalk;
function syncPace(walker){
  const fast=walker.running;
  const label=walker.swimming?(fast?'ゆっくり泳ぐ':'速く泳ぐ'):(fast?'あるく':'はしる');
  if(runButton.textContent!==label){runButton.textContent=label;runButton.setAttribute('aria-pressed',String(fast));}
}
runButton.onclick=()=>{const walker=activeWalker();if(walker){walker.toggleRun();syncPace(walker);}};
const diveButton=$('#deck-dive');
diveButton.onclick=()=>{
  if(!freeWalking()||destJumping||!deckWalker.toggleDive())return;
  setDestMenu(false);canvas.focus();
  $('#view-name').textContent=deckWalker.diving?'プールの水中':'流れるプール';
  syncFreeWalkControls();
};
function swimAction(){
  const leaving=deckWalker.swimming;
  if(!(leaving?deckWalker.leavePool():deckWalker.enterPool()))return false;
  viewAdjustment=neutralAdjustment();setDestMenu(false);canvas.focus();
  $('#view-name').textContent=leaving?'甲板を自由に歩く':'流れるプール';
  $('#toast').classList.add('toast-away');
  syncFreeWalkControls();return true;
}
function setDestMenu(open){destMenu.hidden=!open;destButton.setAttribute('aria-expanded',String(open));}
destButton.onclick=()=>{
  if(!freeWalking())return;
  // 開くたびに、今いる所からのおおよその距離を添える（どこへ行けるか・どのくらい遠いかが分かるように）
  if(destMenu.hidden&&deckWalkModule){const p=deckWalker.position;for(const b of destMenu.querySelectorAll('button[data-dest]')){const d=deckWalkModule.deckDestinations.find(x=>x.key===b.dataset.dest);if(!d)continue;b.textContent=d.label;const small=document.createElement('small');small.textContent=destDistance(Math.hypot(d.x-p.x,d.z-p.z));b.append(small);}}
  if(destMenu.hidden)$('#toast').classList.add('toast-away');// 一覧を案内で隠さない
  setDestMenu(destMenu.hidden);
};
// 行き先へ歩いて向かう（2026-12-17 本人「一瞬で場所が切り替わるのはリアルじゃない…移動する形か移動の途中からが良い」）。
// 道のり150m以下は今いる所から歩く。遠い所は暗転して行き先の手前約80mから歩く（約20秒）。左下の丸・キーを動かすと止まる。
let deckGuide=null;
const pathLength=path=>path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-path[i].x,p.z-path[i].z),0);
function deckGuideTick(){
  if(!deckGuide)return;
  if(!freeWalking()||deckWalker.swimming||shipInterior){deckGuide=null;return;}
  if(deckWalker.guided)return;
  const p=deckWalker.position,g=deckGuide;deckGuide=null;
  if(Math.hypot(p.x-g.at.x,p.z-g.at.z)<2)say(`${g.label}に着きました。`+(g.key==='pool'?'「プールで泳ぐ」で水に入れます。':g.key==='west'||g.key==='east'?'「ビルに入る」で中に入れます。':''));
  else say(`${g.label}への案内をやめました。`);
}
const destDistance=d=>d<60?'すぐ近く':d<1000?`約${Math.round(d/10)*10}m`:`約${(d/1000).toFixed(1)}km`;
destMenu.onclick=async e=>{
  const button=e.target.closest('button[data-dest]');if(!button||!freeWalking()||destJumping)return;
  setDestMenu(false);const at=deckWalkModule?.findDestination(deckNavigation,button.dataset.dest);
  if(!at){say('その場所へは今は行けません。');return;}
  destJumping=true;deckGuide=null;
  try{
    if(deckWalker.swimming)deckWalker.leavePool();
    deckWalker.clearInput();
    const from=deckWalker.position;
    say(`${at.label}への道を調べています…`,true);
    let points=null;
    if(Math.hypot(at.x-from.x,at.z-from.z)<=120){
      const path=await deckNavigation.routeAsync(from,at);
      if(path){const total=pathLength(path);points=total>150?deckNavigation.along(path,total-80):path;}
    }
    if(!points)points=await deckNavigation.approachAsync(from,at);
    if(!freeWalking()||shipInterior)return;
    if(!points?.length){say('その場所へは今は行けません。');return;}
    const first=points[0],far=Math.hypot(first.x-deckWalker.position.x,first.z-deckWalker.position.z)>1;
    if(far){
      // 移動の途中から：暗転のあいだに行き先の手前へ移り、進む向きを向いて歩き出す
      deckFade.classList.add('on');
      await new Promise(r=>setTimeout(r,320));
      const next=points[1]??at;
      const moved=freeWalking()&&!shipInterior&&deckWalker.teleport(first,Math.atan2(-(next.x-first.x),-(next.z-first.z)));
      requestAnimationFrame(()=>requestAnimationFrame(()=>deckFade.classList.remove('on')));
      if(!moved){say('その場所へは今は行けません。');return;}
      viewAdjustment=neutralAdjustment();
    }
    if(!deckWalker.travel(points,{speed:4,facing:at.yaw})){say('その場所へは今は行けません。');return;}
    deckGuide={label:at.label,key:button.dataset.dest,at};
    $('#view-name').textContent='甲板を自由に歩く';
    say(`${far?at.label+'の近くまで来ました。ここから':at.label+'へ'}歩いて向かいます。`+(matchMedia('(pointer:coarse)').matches?'左下の丸を動かすと止まります。':'左下の丸かキーで止まります。'));
  }finally{destJumping=false;}
};
nearButton.onclick=()=>{
  if(shipInterior){useInteriorLanding();return;}
  if(!freeWalking()||!nearAction||shipInterior||interiorRequest||destJumping)return;
  const action=nearAction;
  if(action==='swim'||action==='leavePool'){swimAction();return;}
  if(action==='plane'||action==='heli'){chooseGate(action);return;}
  if(action==='free-west'||action==='free-east'){openShipInterior(action.slice(5));return;}
  beginVisit(action);
};
function syncFreeWalkControls(){
  const active=freeWalking();if(!active)deckGuide=null;freeButton.hidden=!onShipDeck()||islandRenderer?.visit?.phase!=='hub'||active;freeButton.disabled=freeLoading;
  freeControls.hidden=(!active&&!shipInterior)||!!shipInterior?.moving;nearAction=null;
  const freeLabel=viewingDeckPark?'プールで泳ぐ':'自由に歩く';
  if(freeButton.textContent!==freeLabel){freeButton.textContent=freeLabel;freeButton.style.gridColumn=viewingDeckPark?'1 / -1':'';}
  destButton.hidden=!!shipInterior;
  diveButton.hidden=!active||!!shipInterior||!deckWalker.swimming;
  if(!diveButton.hidden){
    const label=deckWalker.diving?'水面へ':'もぐる';
    if(diveButton.textContent!==label)diveButton.textContent=label;
  }
  if(shipInterior){
    const kind=shipInterior.near();
    nearButton.hidden=!kind;nearButton.disabled=false;
    const label=kind==='lift'?'エレベーターの階を選ぶ':'エスカレーターに乗る';
    if(kind&&nearButton.textContent!==label)nearButton.textContent=label;
    delete canvas.dataset.deckWalk;return;
  }
  nearButton.hidden=true;
  nearButton.disabled=!!interiorRequest||destJumping;
  if(!active){if(!destMenu.hidden)setDestMenu(false);delete canvas.dataset.deckWalk;return;}
  const p=deckWalker.position,visit=islandRenderer.visit;
  for(const entry of visit.freeConnections(p))if(Math.hypot(p.x-entry.x,p.z-entry.z)<entry.radius){nearAction=entry.action;nearButton.textContent=entry.label;break;}
  for(const kind of ['plane','heli']){
    const pose=voyageModule.worldToShip(voyageModule.voyagePose(kind,0,false,true,simulationTime),shipFrame);
    if(Math.hypot(p.x-pose.x,p.z-pose.z)<(kind==='plane'?40:26)){nearAction=kind;nearButton.textContent=kind==='plane'?'この飛行機で帰る':'このヘリで帰る';}
  }
  syncPace(deckWalker);
  if(deckWalker.swimming||deckWalker.atPool()){
    nearAction=deckWalker.swimming?'leavePool':'swim';
    const text=deckWalker.swimming?'甲板へ':'プールで泳ぐ';
    if(nearButton.textContent!==text)nearButton.textContent=text;
  }
  nearButton.hidden=!nearAction;
  canvas.dataset.deckWalk=JSON.stringify({position:p,running:deckWalker.running,swimming:deckWalker.swimming,diving:deckWalker.diving,near:nearAction,geometry:deckNavigation.stats});
}
function walkKey(e,down){
  if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase())||e.ctrlKey||e.metaKey||e.altKey)return false;
  e.preventDefault();activeWalker()?.key(e.key,down);return true;
}
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName))return;
  if(shipInterior&&e.key.toLowerCase()==='e'&&!e.repeat&&shipInterior.near()){
    e.preventDefault();useInteriorLanding();return;
  }
  if(shipInterior?!shipInterior.moving:freeWalking())walkKey(e,true);
});
window.addEventListener('keyup',e=>{activeWalker()?.key(e.key,false);});
window.addEventListener('blur',()=>activeWalker()?.clearInput());
document.addEventListener('visibilitychange',()=>{if(document.hidden)activeWalker()?.clearInput();});
let stickId=null;
function moveStick(e){const r=stickButton.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.38),dz=(e.clientY-r.top-r.height/2)/(r.height*.38),l=Math.max(1,Math.hypot(dx,dz));activeWalker()?.stick(dx/l,dz/l);stickButton.style.setProperty('--stick-x',`${dx/l*26}px`);stickButton.style.setProperty('--stick-y',`${dz/l*26}px`);}
stickButton.onpointerdown=e=>{if(stickId!==null)return;e.preventDefault();stickId=e.pointerId;stickButton.setPointerCapture(e.pointerId);moveStick(e);};
stickButton.onpointermove=e=>{if(e.pointerId===stickId)moveStick(e);};
function endStick(e){if(e.pointerId!==stickId)return;stickId=null;activeWalker()?.stick(0,0);stickButton.style.setProperty('--stick-x','0px');stickButton.style.setProperty('--stick-y','0px');}
stickButton.onpointerup=endStick;stickButton.onpointercancel=endStick;stickButton.onlostpointercapture=endStick;
function walkFloorTap(e){
  const rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);
  if(shipInterior){if(shipInterior.tap(ray.ray)==='lift')useInteriorLanding();return;}
  if(deckWalker.swimming){
    const level=(deckWalker.shot().underwater?deckWalker.bottom:deckWalker.position.y)+shipFrame.y,d=ray.ray.direction;
    if(d.y<-.001&&level<ray.ray.origin.y){
      const hit=ray.ray.at((level-ray.ray.origin.y)/d.y,new T.Vector3());
      deckWalker.goTo(voyageModule.worldToShip(hit,shipFrame));
    }
    return;
  }
  const hits=ray.intersectObject(islandRenderer.shipRoot,true);
  for(const hit of hits){const p=voyageModule.worldToShip(hit.point,shipFrame);if(Math.abs(p.y-deckWalker.position.y)<.3&&deckWalker.goTo(p))break;}
}

function chooseDestination(destination){
  if(!onAirportFlight()||returnFlight||flightDecision||shipOffer.hidden)return;
  flightDecision=destination;choiceSeconds=flightSeconds;
  shipOffer.hidden=true;
  if(destination==='ship')say('進路を変更します。船に向かいます。');
}
$('#fly-to-ship').onclick=()=>chooseDestination('ship');
$('#stay-on-island').onclick=()=>chooseDestination('island');
function enterShipDeck(){
  deckArrival=flightKind();
  deckWalker?.stop();deckWalker=null;deckNavigation=null;freeResumePhase=null;
  bridgeView=viewingDeckPark=false;islandRenderer?.visit?.start('hub');
  setCamera('ship-deck');showGateButtons(true);
  if(!replay&&onShipDeck())adventure.award('deck');
  say('海上都市に到着しました。');
}

function enterBoardingGates(){
  airportRequest=null;
  gateWalk.start(!onAirportFlight());
  setCamera('airport-gate');
  showGateButtons(false);
  loadVoyage().then(()=>{if(camMode==='airport-gate')showGateButtons(false);}).catch(()=>{});
  $('#toast').classList.add('toast-away');
}
function syncFlightControls(){
  const visible=isIsland(town)&&mode==='watch'&&!paintDraft&&!replay&&!loadingModel&&!townSwitchBusy&&!sceneReading;
  flightControls.hidden=!visible;
  if(!visible||airportRequest!==viewTrain)airportRequest=null;
  if(visible&&airportRequest!==null&&atAirport()&&!townBlocked()&&!journeyCapturing)enterBoardingGates();
  const deck=onShipDeck(),gate=camMode==='airport-gate',riding=onAirportFlight();
  flightControls.classList.toggle('in-flight',riding&&visible);
  syncRideBand(riding||deck);
  syncFreeWalkControls();syncInteriorControls();
  // While walking, the near-aircraft button replaces the hub's gate buttons, which would float mid-screen.
  if(!deck)bridgeView=false;
  bridgeButton.hidden=!deck||deckVisitActive()||freeWalking()||viewingDeckPark;
  gates.hidden=bridgeView||!visible||(!gate&&!deck)||freeWalking()||!!shipInterior;
  const visit=deck?islandRenderer?.visit:null,phase=visit?.phase||'hub',hub=phase==='hub';
  gates.classList.toggle('ship-deck',deck);
  gates.classList.toggle('ship-visit-stop',deck&&!hub);
  gates.classList.toggle('airport-lobby',gate);
  for(const button of gateButtons)button.hidden=(deck&&(!hub||viewingDeckPark))||(gate&&gateWalk.phase!=='lobby');
  if(gate)canvas.dataset.airportGate=JSON.stringify(gateWalk.state());
  else if(canvas.dataset.airportGate)delete canvas.dataset.airportGate;
  const gateFade=gate?gateWalk.fade():riding&&!returnFlight&&!islandRenderer?.boarding?.active?Math.max(0,1-flightSeconds/.54):0;
  if(gateFade>0||gateStage.dataset.gateFade){
    gateStage.dataset.gateFade=gateFade>0?'on':'';
    gateStage.style.setProperty('--gate-fade',gateFade.toFixed(3));
  }
  walkButton.hidden=!deck||!hub||viewingDeckPark||freeWalking();
  westStop.hidden=!deck||visit?.offer!=='west';
  eastStop.hidden=!deck||visit?.offer!=='east';
  enterLobby.hidden=!deck||phase!=='plaza';enterLobby.disabled=!!interiorRequest;
  backToWalk.hidden=!deck||(phase!=='plaza'&&phase!=='lobby');
  liftButton.hidden=!deck||viewingDeckPark||freeWalking()||(!hub&&phase!=='tower'&&phase!=='observatory');
  const liftText=phase==='observatory'?'甲板へ降りる':'エレベーターに乗る';
  if(liftButton.textContent!==liftText)liftButton.textContent=liftText;
  const timing=riding?flightTiming():null;
  shipOffer.hidden=!(visible&&riding&&!returnFlight&&!flightDecision&&islandRenderer?.shipVisible&&
    flightSeconds>=timing.offerStart&&flightSeconds<timing.branchAt);
  if(riding||deck){
    canvas.dataset.cityVoyage=JSON.stringify({kind:riding?flightKind():'deck',seconds:Math.floor(flightSeconds),decision:flightDecision,
      ship:shipFrame?{...shipFrame,seconds:simulationTime}:null,visit:visit?phase:null,visitBuilding:visit?.building??null,visitOffer:visit?.offer??null,visitSeconds:visit?.seconds??0,liftHeight:visit?.liftHeight??null,returning:returnFlight,heliView:camMode==='heli-ride'?(exteriorFlight?'outside':'cabin'):null,limit:timing?endOfFlight(timing):0,offer:!shipOffer.hidden,shipReady:!!islandRenderer?.shipVisible});
  }else if(canvas.dataset.cityVoyage)delete canvas.dataset.cityVoyage;
  flightCabin.hidden=!visible||!riding||!!islandRenderer?.boarding?.active||!shipOffer.hidden;
  if(!flightCabin.hidden){
    const seat=flightShot==='cabin'?'操縦席':camMode==='airliner'?'客室':'後部席';
    if(flightCabin.textContent!==seat)flightCabin.textContent=seat;
  }
  if(!visible)return;
  const label=shipInterior?'ビルを出る':freeWalking()?(deckWalker.swimming?'乗り場に戻る':'歩くのをやめる'):deck?(hub?'空港駅に戻る':deckWalker?.suspended?'自由歩行に戻る':'搭乗口へ戻る'):gate?(['walk','boarding','back'].includes(gateWalk.phase)?'ロビーに戻る':'モノレールに戻る'):riding?(returnFlight?'船の甲板に戻る':'搭乗口に戻る'):atAirport()?'空港駅でおりる':
    airportRequest!==null?'下車予約を取り消す':'空港駅でおりる予約';
  if(boardButton.textContent!==label)boardButton.textContent=label;
  boardButton.disabled=journeyCapturing||!!recording||recordStarting||(gate&&gateWalk.phase==='back');
  flightView.hidden=!!shipInterior||(deck?(liftRiding()?false:(!hub||freeWalking())):!((camMode==='airliner'&&shipOffer.hidden)||camMode==='heli-ride'));
  flightView.classList.toggle('lift-view',liftRiding());
  if(liftRiding()){
    const text=liftOutside()?liftInsideLabel()+'にもどる':'外から見る';
    if(flightView.textContent!==text)flightView.textContent=text;
  }else if(deck){
    const text=bridgeView||viewingDeckPark?'乗り場を見る':'公園とプール';
    if(flightView.textContent!==text)flightView.textContent=text;
  }else if(camMode==='heli-ride'){
    const text=exteriorFlight?'前席に戻る':'機体を見る';
    if(flightView.textContent!==text)flightView.textContent=text;
  }else if(camMode==='airliner'){
    const text=exteriorFlight||shipCameraWeight()>0?'窓側席へ':'機体を見る';
    if(flightView.textContent!==text)flightView.textContent=text;
  }
  flightControls.querySelector('#flight-photo').hidden=!riding||!shipOffer.hidden||flightDecision==='ship';
}
boardButton.onclick=()=>{
  ferryRequest=null;
  if(townBlocked()||journeyCapturing)return;
  if(shipInterior){exitShipInterior();return;}
  if(freeWalking()){stopFreeWalk();return;}
  if(deckVisitActive()){beginVisit('hub');return;}
  if(camMode==='airport-gate'&&gateWalk.back()){
    boardingTicket++;trainState.playing=true;viewAdjustment=neutralAdjustment();ui();return;
  }
  if(camMode==='airport-gate'||onShipDeck()){boardAirportTrain();return;}
  if(onAirportFlight()&&returnFlight){enterShipDeck();return;}
  if(onAirportFlight()||atAirport()){enterBoardingGates();return;}
  airportRequest=airportRequest===null?viewTrain:null;
  if(airportRequest!==null){
    if(!trainState.playing)document.querySelector('#play').click();
    say('未来島空港に着いたら、自動でおります。');
  }
};
async function boardFlight(name){
  const departure=camMode,owner=islandRenderer;
  if((departure!=='airport-gate'&&departure!=='ship-deck')||townBlocked()||journeyCapturing)return;
  const ticket=++boardingTicket;
  let cabinModule;
  try{
    const loadingCabin=name==='heli-ride'?(!heliCabin?import('./island-heli-cabin.mjs?v=heli-instruments-1'):null):(!planeCabin?import('./island-plane-cockpit.mjs?v=deck-walk-1'):null);
    [,cabinModule]=await Promise.all([loadVoyage(),loadingCabin]);
  }catch{if(ticket===boardingTicket&&camMode===departure){if(departure==='airport-gate')gateWalk.back();say('遊覧の準備ができませんでした。もう一度乗り口を選んでください。');}return;}
  if(ticket!==boardingTicket||camMode!==departure||islandRenderer!==owner)return;
  if(townBlocked()||journeyCapturing){if(departure==='airport-gate')gateWalk.back();return;}
  if(cabinModule){if(name==='heli-ride'&&!heliCabin)heliCabin=cabinModule.createHeliCabin(camera);
    if(name==='airliner'&&!planeCabin)planeCabin=cabinModule.createPlaneCockpit(scene);}
  deckWalker?.stop();rideAuto=false;rideAutoCut=-1;flightShot=name==='heli-ride'?'front':'right';
  returnFlight=departure==='ship-deck';flightDecision='';flightSeconds=0;exteriorFlight=false;manualShipView=false;choiceSeconds=0;
  flightStartedAt=simulationTime;
  shipFrame=voyageModule.shipPose(simulationTime);
  flightPose=voyageModule.voyagePose(name==='heli-ride'?'heli':'plane',0,false,returnFlight,simulationTime,flightStartedAt);
  owner.boarding?.begin(name==='heli-ride'?'heli':'plane',returnFlight);
  trainState.playing=true;flightView.textContent='機体を見る';setCamera(name);ui();
}
function chooseGate(kind){
  if(townBlocked()||journeyCapturing)return;
  if(onShipDeck()){boardFlight(kind==='plane'?'airliner':'heli-ride');return;}
  if(camMode==='airport-gate'&&gateWalk.choose(kind)){
    trainState.playing=true;viewAdjustment=neutralAdjustment();syncFlightControls();ui();
  }
}
gateButtons[0].onclick=()=>chooseGate('plane');gateButtons[1].onclick=()=>chooseGate('heli');
// The signs face the two boarding bridges, so their screen rectangles change with the camera.
const gateSigns=[['plane',1083,44,1078.2,34.4],['heli',1098.2,42.45,1102.3,34.2]];
function gateSignAt(clientX,clientY){
  if(camMode!=='airport-gate'||gateWalk.phase!=='lobby'||gates.hidden)return null;
  const rect=canvas.getBoundingClientRect();
  for(const [kind,x,z,endX,endZ] of gateSigns){
    const length=Math.hypot(endX-x,endZ-z),dx=(endX-x)/length,dz=(endZ-z)/length;
    const pixels=[];
    for(const side of [-1.6,1.6])for(const h of [2.78,3.49]){
      const corner=new T.Vector3(x+.51*dx-side*dz,10.20+h,z+.51*dz+side*dx).project(camera);
      pixels.push([rect.left+(1+corner.x)*rect.width/2,rect.top+(1-corner.y)*rect.height/2]);
    }
    const xs=pixels.map(p=>p[0]),ys=pixels.map(p=>p[1]);
    const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    if(Math.abs(clientX-(x0+x1)/2)<=Math.max(22,(x1-x0)/2+3)&&
       Math.abs(clientY-(y0+y1)/2)<=Math.max(22,(y1-y0)/2+3))return kind;
  }
  return null;
}
let pressedGate=null;
canvas.addEventListener('pointerdown',e=>{
  const kind=e.isPrimary&&e.button===0&&gateSignAt(e.clientX,e.clientY);
  pressedGate=kind?{kind,id:e.pointerId,x:e.clientX,y:e.clientY}:null;
});
canvas.addEventListener('pointermove',e=>{
  if(pressedGate&&Math.hypot(e.clientX-pressedGate.x,e.clientY-pressedGate.y)>8)pressedGate=null;
});
canvas.addEventListener('pointercancel',()=>pressedGate=null);
canvas.addEventListener('pointerup',e=>{
  const press=pressedGate;pressedGate=null;
  if(press&&e.pointerId===press.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<=8&&
     gateSignAt(e.clientX,e.clientY)===press.kind)chooseGate(press.kind);
});
document.querySelector('#flight-photo').onclick=()=>document.querySelector('#photo').click();
let tokyoRenderer=null,tokyoTourShot,undergroundStationAt,createTokyoRenderer;
let tripLandscape,createSuspendedTown,createIsland,createMountainRenderer,createIntercityRenderer;
// Prepare scenery before touching the live scene. Replay and file import use the same path.
async function prepareScenery(next){
 if(next.land)return prepareLand();
 if(isTokyo(next))return prepareTokyo();
 if(next.trip)tripLandscape??=(await loadSceneryModule(sceneryURLs['san-kai'])).landscape;
 else if(isSuspended(next))createSuspendedTown??=(await loadSceneryModule(sceneryURLs['suspended'])).createSuspendedTown;
 else if(isIsland(next))createIsland??=(await loadSceneryModule(sceneryURLs['island'])).createIsland;
 else if(isMountain(next))createMountainRenderer??=(await loadSceneryModule(sceneryURLs['mountain'])).createMountainRenderer;
 else if(isIntercity(next))createIntercityRenderer??=(await loadSceneryModule(sceneryURLs['intercity'])).createIntercityRenderer;
}
async function prepareTokyo(){
 if(createTokyoRenderer)return;
 const [cameraModule,platformModule,rendererModule]=await Promise.all([
  loadSceneryModule('./tokyo-auto-camera.mjs?v=tower-1'),
  loadSceneryModule('./tokyo-platform-interior.mjs?v=rail-97'),
  loadSceneryModule('./tokyo-renderer.mjs?v=metro-load-1')
 ]);
 tokyoTourShot=cameraModule.tokyoTourShot;
 undergroundStationAt=platformModule.undergroundStationAt;
 createTokyoRenderer=rendererModule.createTokyoRenderer;
}
let cableTime=0,cableCar=0,cableActive=false,cableStop=null,ropewayCabin=0,ropewayActive=false,ropewayStop=null,ropewayEnd='upper',cableShift=0,ropewayShift=0,transferWatch=null,transferBack=null;
// The lake ropeway (山頂 → 地獄谷 → 湖) is loaded the first time a ropeway view is chosen, and shown only in ropeway views.
let lakeway=null,lakewayLoading=null,lakewayShift=0,lakewayCabin=-1,lakewayActive=false,lakewayStop=null,lakewayShown=false;
let mountainRenderer=null,mountainControl={owner:null,turn:1};
let intercityRenderer=null,intercityLocked=false,returnCamera=null,intercityFleet=null,returnModels=[];
const hasSecondTrain=()=>!!town.trip||isIsland(town)||isTokyo(town)||isSuspended(town)||activeDistrict||!!twin||isIntercity(town)||isMountain(town);
let town,route,mode='watch',camMode='orbit',category='rails',railLayer='ground',tool=null,selected=null,selectedPort=null,selectedRoadPort=null,history=[],future=[],trainState={s:14,speed:0,dir:1,playing:false},orbit={x:20,y:40,yaw:-.55,pitch:.88,distance:190},light=false,model=null,carParts=[],carLength=LEGACY_CAR_LENGTH,loadingModel=false,loadTicket=0,ports=[],warnings=0,gateRows=[],buildingBatches=[],lastVisual=null,frameCount=0,fps=0,lastStats=performance.now(),dirty=false;
let troubleSpots=[],troubleText='',orbitGoal=null,lastEditDrag=-1e9,bootFrames=-1;
const QUICK_DWELL=3.2;
let trafficAmbience=null;
// The tower lift's synthesised sounds load only once a ride has begun.
let liftAudio=null,liftAudioLoading=false;
function updateLiftAudio(){
  const riding=liftRiding();
  if(riding&&!liftAudio&&!liftAudioLoading){
    liftAudioLoading=true;
    import('./island-lift-audio.mjs?v=lift-sound-2').then(({createLiftAudio})=>{liftAudio=createLiftAudio(audioContext,audioGain);})
      .catch(()=>{}).finally(()=>{liftAudioLoading=false;});
  }
  if(!liftAudio)return;
  const visit=islandRenderer.visit;
  if(riding)liftAudio.update({phase:visit.phase,seconds:visit.seconds,outside:liftOutside()});else liftAudio.reset();
}
// The funicular's and the ropeway's synthesised sounds load the first time one of their views is chosen.
let cablewayAudio=null,cablewayAudioLoading=false;
function updateCablewayAudio(){
  const on=isMountain(town)&&(cableMode(camMode)||ropewayMode(camMode));
  if(on&&!cablewayAudio&&!cablewayAudioLoading){
    cablewayAudioLoading=true;
    import('./cableway-audio.mjs?v=cableway-1').then(({createCablewayAudio})=>{cablewayAudio=createCablewayAudio(audioContext,audioGain);})
      .catch(()=>{}).finally(()=>{cablewayAudioLoading=false;});
  }
  if(!cablewayAudio)return;
  if(!on){cablewayAudio.reset();return;}
  canvas.dataset.cablewaySound=JSON.stringify(cablewayAudio.update({mode:camMode==='ropeway-up'?'ropeway-view':camMode,waiting:!!transferWatch&&camMode===transferWatch+'-ride',cableTime:cableCarClock(),ropewayTime:ropewayClock(),car:cableCar,cabin:ropewayCabin,listener:camera.position.toArray()}));
}
// The lake ropeway's sounds load the first time it is ridden or watched, with the rest of the lake map.
let lakewayAudio=null,lakewayAudioLoading=false;
function updateLakewayAudio(){
  const on=isMountain(town)&&lakewayMode(camMode)&&!!lakeway&&!lakeCruise;
  if(on&&!lakewayAudio&&!lakewayAudioLoading){
    lakewayAudioLoading=true;
    import('./lakeway-audio.mjs?v=lakeway-3').then(({createLakewayAudio})=>{lakewayAudio=createLakewayAudio(audioContext,audioGain);})
      .catch(()=>{}).finally(()=>{lakewayAudioLoading=false;});
  }
  if(!lakewayAudio)return;
  if(!on){lakewayAudio.reset();return;}
  canvas.dataset.lakewaySound=JSON.stringify(lakewayAudio.update({mode:camMode,waiting:transferWatch==='lakeway'&&camMode==='lakeway-ride',time:lakewayClock(),cabin:Math.max(0,lakewayCabin),listener:camera.position.toArray()}));
}
let recording=null,recordStart=0,recordTimer=null,videoURL=null,audioContext=null,audioGain=null,audioDestination=null,audioEnabled=false,soundscape=null,lastAudioTime=0,audioLoadPromise=null;
let journeyCapturing=false,journey=null,replay=null,replayTime=0,replayPlaying=false,liveBackup=null,captureElapsed=0,nextCapture=0;
let soundStationPreview=null;
let townStore={raw:null,active:'mine',slots:{}},townStoreError='',townWritable=true,liveTownText=null,townSwitchBusy=false,townImportBusy=false,sceneReading=false;
let twin=null,twinStops=[];
let activeDistrict=false,oppositeRoute=null,oppositeState=null,oppositeParts=[],oppositeCarLength=LEGACY_CAR_LENGTH,lightingPhase='day';
const districtRenderer=createDistrictRenderer(),districtRoot=new T.Group(),oppositeRoot=new T.Group();scene.add(districtRoot,oppositeRoot);
const templates=new Map(),railTemplates=new Map(),modelCache=new Map(),crossTemplate=null;
const freeStationRenderer=createFreeStationRenderer();
// 自由編集の駅：stationTool＝「えき」を選んでいる、stationMode＝かたがわ('one')／りょうがわ('both')、placeSpots＝置けなかった場所の赤い丸（次の操作まで）。
let stationTool=false,stationMode='one',placeSpots=[],stationNaming=false,stationRestNotice=false;
// 段階3・4：freeStops＝今の経路で止まる駅（stopsOnRoute）、freeStopGeometries＝その駅の座標系。updateRoute で作り直す。
let freeStops=[],freeStopGeometries=[],freeShortNotice=false;
const traffic=createTrafficRenderer();scene.add(traffic.root);let trafficTime=0,trafficEnabled=false,trafficVehicle=1,trafficLoad=Promise.resolve(),trafficSelecting=false,sceneLoadTicket=0;
const roadDrive=createRoadDrive();
let roadTownKey=null;
const roadControls=$('#road-controls'),roadLook=$('#road-look');
const selectedCar=()=>isMountain(town)?mountainTrafficVehicle:VEHICLE_IDS[trafficVehicle];
function releaseRoad(){roadDrive.release();$('#road-drive').textContent='運転する';$('#road-pedals').hidden=true;}
function resetRoadView(){releaseRoad();roadLook.value='outside';}
$('#road-drive').onclick=()=>{
 if(roadDrive.driver){releaseRoad();return;}
 roadDrive.start(selectedCar(),trafficTime);$('#toast').classList.add('toast-away');roadLook.value='front';
 $('#road-drive').textContent='自動に戻す';$('#road-pedals').hidden=false;
};
for(const button of roadControls.querySelectorAll('[data-pedal]'))button.onclick=()=>roadDrive.pedal(Number(button.dataset.pedal));
for(const button of roadControls.querySelectorAll('[data-steer]'))button.onclick=()=>roadDrive.steer(Number(button.dataset.steer));
function roadFrame(time,crossingTimes){
 if(customTraffic?.crossings&&(!replay||crossingTimes))return customTraffic.crossings.frame(crossingTimes);
 const sample=customTraffic?customTraffic.frame:isMountain(town)?mountainRoadFrame:t=>trafficFrame(t,selectedVehicles(town.trafficVehicles));
 const base=sample(time);
 return replay?base:roadDrive.frame(base,sample);
}
let mountainTrafficVehicle=MOUNTAIN_BUS_ID;
const roadRenderer=createRoadRenderer({roadSurface:window.RoadSurface});
const buildingSpecs={shop:{type:'shop',w:16,d:14,hInput:6},warehouse:{type:'warehouse',w:20,d:16,hInput:8},hotel:{type:'hotel',w:16,d:14,hInput:25},office:{type:'office',w:16,d:14,hInput:19},apartment:{w:16,d:14,h:20.4,floors:7,hInput:20.4,front:'-x'}};
function texture(c){const t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t}
function geometryFromParts(parts){const pos=[],norm=[],uv=[];for(const m of parts)for(const i of m.indices){pos.push(...m.vertices[i].p);norm.push(...m.vertices[i].n);uv.push(...m.vertices[i].uv)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeBoundingSphere();return g}
const buildingSource=window.RingBuildingVariety.createTextures(document),apartmentSource=window.TerracottaApartments.createTextures(document);
const facadeStats={};
for(const[type,s]of Object.entries(buildingSpecs)){const isApartment=type==='apartment',api=isApartment?window.TerracottaApartments:window.RingBuildingVariety;const data=api.createGeometry({...s,cx:1,cz:0,fixedId:'rail-town-'+type});const baked=bakeFacade(data,isApartment?apartmentSource:buildingSource,isApartment);const g=geometryFromParts(baked.meshes);g.translate(-1,0,0);facadeStats[type]=baked.stats;templates.set(type,{g,m:new T.MeshStandardMaterial({map:texture(baked.color),emissiveMap:texture(baked.light),emissive:'#ffffff',emissiveIntensity:0,roughness:.85}),height:data.bounds.y1,w:s.w,d:s.d});}
canvas.dataset.facades=JSON.stringify(facadeStats);
const natureSky=createNatureSky(renderer);
const daySky=scene.background,nightSky=createSky(true),sunsetSky=createSky('sunset');let night=false;
const timeButton=document.createElement('button');timeButton.id='time-of-day';timeButton.textContent='昼 → 夕';timeButton.setAttribute('aria-label','夕景に切りかえる');$('#camera-scroll').prepend(timeButton);
const cameraScroll=$('#camera-scroll');
let cameraMeasurePending=false;
function updateCameraArrows(){
 cameraMeasurePending=false;
 const overflow=cameraScroll.scrollWidth>cameraScroll.clientWidth+1;
 $('#camera-prev').hidden=$('#camera-next').hidden=!overflow;
 $('#camera-prev').disabled=cameraScroll.scrollLeft<=1;
 $('#camera-next').disabled=cameraScroll.scrollLeft+cameraScroll.clientWidth>=cameraScroll.scrollWidth-1;
}
function scheduleCameraMeasure(){if(!cameraMeasurePending){cameraMeasurePending=true;requestAnimationFrame(updateCameraArrows);}}
function scrollCameras(direction){cameraScroll.scrollBy({left:direction*cameraScroll.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
$('#camera-prev').onclick=()=>scrollCameras(-1);$('#camera-next').onclick=()=>scrollCameras(1);
cameraScroll.addEventListener('scroll',scheduleCameraMeasure,{passive:true});
cameraScroll.addEventListener('focusin',e=>{const r=e.target.getBoundingClientRect(),v=cameraScroll.getBoundingClientRect();if(r.left<v.left)cameraScroll.scrollLeft+=r.left-v.left;else if(r.right>v.right)cameraScroll.scrollLeft+=r.right-v.right;});
new ResizeObserver(scheduleCameraMeasure).observe(cameraScroll);
new MutationObserver(scheduleCameraMeasure).observe(cameraScroll,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
const panoramaOption=new Option('前面展望席','panorama');
function syncPanoramaOption(){
 const available=(viewTrain===1?town.oppositeTrain:town.train)==='limited-panorama';
 if(available&&!panoramaOption.parentNode)$('#window-view').add(panoramaOption);
 else if(!available&&panoramaOption.parentNode)panoramaOption.remove();
 document.body.classList.toggle('has-panorama',available);
 return available;
}
$('#window-view').onchange=()=>{if($('#window-view').value)setCamera($('#window-view').value);};
scheduleCameraMeasure();
function setLighting(phase){
  localUrbanAnchor?.userData.gardenLight?.(phase);
  lightingPhase=phase;night=phase==='night';const dusk=phase==='sunset';
  setTrainWindowLights(trainRoot,night||dusk);setTrainWindowLights(oppositeRoot,night||dusk);for(const m of returnModels)setTrainWindowLights(m.root,night||dusk);
  document.body.classList.toggle('night',night);scene.background=night?nightSky:dusk?sunsetSky:daySky;
  scene.fog.color.set(night?'#17283e':dusk?'#eac4a3':'#d8e8f0');
  sun.intensity=night?.35:dusk?2.3:2.6;sun.color.set(night?'#adc9ff':dusk?'#ffb469':'#fff4dc');
  sun.position.set(dusk?-100:-140,dusk?75:240,dusk?180:110);sun.shadow.needsUpdate=true;
  ambient.intensity=night?(isIsland(town)?1.05:.5):dusk?1.05:1.5;ambient.color.set(night?'#889ec0':dusk?'#c6c6de':'#d7ecff');ambient.groundColor.set(night?'#283647':'#8a927d');
  renderer.toneMappingExposure=night?.85:1.05;
  for(const t of templates.values())t.m.emissiveIntensity=night?1.5:dusk?.3:0;districtRenderer.setPhase(phase);freeStationRenderer.setPhase(phase);traffic.phase(phase);mountainRenderer?.setPhase(phase);lakeway?.world.setPhase(phase);
  timeButton.textContent=night?'夜 → 昼':dusk?'夕 → 夜':'昼 → 夕';timeButton.setAttribute('aria-label',night?'昼景に切りかえる':dusk?'夜景に切りかえる':'夕景に切りかえる');
  $('#period-label').textContent=night?'NIGHT / 夜':dusk?'GOLDEN HOUR / 夕方':'DAYLIGHT / 昼';
}
timeButton.onclick=()=>{if(tripWorld){manualTripPeriod=lastTripPhase;if(tripSky)tripSky.mesh.visible=false;}setLighting(lightingPhase==='day'?'sunset':lightingPhase==='sunset'?'night':'day');};
const roadCanvas=window.RoadSurface.roadTex(8,20,128,256,1);const roadTexture=texture(roadCanvas);const roadMat=new T.MeshStandardMaterial({map:roadTexture,roughness:1}),walkMat=material('#c2c5b4');
function box(w,h,d,x,y,z,m,parent){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.userData.ownedGeometry=true;o.position.set(x,y,z);parent.add(o);return o}
const treeTemplate=new T.Group();box(.55,3,.55,0,1,0,material('#7b6b48'),treeTemplate);for(const[x,y,z,s]of [[0,3.5,0,2.4],[-1.3,3.1,0,1.9],[1.2,3.1,.5,1.8]]){const o=new T.Mesh(new T.IcosahedronGeometry(s,0),material('#608957'));o.position.set(x,y,z);treeTemplate.add(o)}
function collect(group){const buckets=new Map();group.updateMatrixWorld(true);group.traverse(o=>{if(!o.isMesh)return;const mat=o.material;const key=[mat.map?.uuid||'',mat.color?.getHex(),mat.roughness,mat.metalness,mat.emissive?.getHex()].join('/');let g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!buckets.has(key))buckets.set(key,{m:mat,gs:[]});buckets.get(key).gs.push(g)});return[...buckets.values()].map(b=>{const g=mergeGeometries(b.gs,false);b.gs.forEach(g=>g.dispose());return{g,m:b.m}})}
const treeMeshes=collect(treeTemplate);
function cleanGroup(group){for(const o of [...group.children]){group.remove(o);o.traverse(c=>{if(c.userData.ownedGeometry)c.geometry?.dispose();if(c.userData.ownedMaterial)c.material?.dispose();if(c.isInstancedMesh)c.dispose();});}}
function addInstances(parent,g,m,items,configure){if(!items.length)return;const mesh=new T.InstancedMesh(g,m,items.length);items.forEach((it,i)=>{dummy.position.set(it.pose[0],-.45,-it.pose[1]);dummy.rotation.set(0,it.pose[2],0);dummy.scale.set(1,BUILDING_TYPES.includes(it.type)?it.scale:it.scale,1);configure?.(dummy,it);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(it.tint)mesh.setColorAt(i,new T.Color(it.tint));});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();parent.add(mesh);return mesh}
const nearMat=material('#dddcc7');
// Shared paved forecourts: one instanced draw per building type, independent of height.
const pavementCanvas=document.createElement('canvas');pavementCanvas.width=pavementCanvas.height=128;
const pavementCtx=pavementCanvas.getContext('2d');pavementCtx.fillStyle='#b9bec0';pavementCtx.fillRect(0,0,128,128);
pavementCtx.strokeStyle='#929c9e';pavementCtx.lineWidth=1;
for(let i=0;i<=128;i+=16){pavementCtx.beginPath();pavementCtx.moveTo(i,0);pavementCtx.lineTo(i,128);pavementCtx.moveTo(0,i);pavementCtx.lineTo(128,i);pavementCtx.stroke();}
pavementCtx.strokeStyle='#e0dfd6';pavementCtx.lineWidth=5;pavementCtx.strokeRect(2.5,2.5,123,123);
const pavementMat=new T.MeshStandardMaterial({map:texture(pavementCanvas),roughness:1});
const pavementTemplates=new Map([...templates].map(([type,t])=>{const g=new T.BoxGeometry(t.w+3,.16,t.d+3);g.translate(0,.02,0);return[type,g]}));
let suspendedFleet=null,customTraffic=null,customTown=false,customRevision=0;
function editableRoadTown(value){
 return !value.trip&&!isStationLoop(value)&&!isMountain(value)&&!isIntercity(value);
}
function townCarIds(value){
 return customTown&&value.trafficVehicles===undefined?[]:selectedVehicles(value.trafficVehicles);
}
function customHint(ids){
 if(!ids.length)return '走らせたい車にチェックを入れてください。';
 if(!town.props.some(p=>ROAD_TYPES.includes(p.type)))return '道路を置くと、選んだ車が走り始めます。';
 if(customTraffic&&customTraffic.ids.length<ids.length)return 'この道を走れるのは'+customTraffic.ids.length+'台です。道路を長くつないでみましょう。';
 return '選んだ車が街の道路を走ります。';
}
async function prepareCustomCars(ids){
 const revision=++customRevision;
 let plan={ids:[],frame:()=>[]};
 if(ids.length&&town.props.some(p=>ROAD_TYPES.includes(p.type))){
  const {createCustomRoadTraffic}=await import('./custom-road-traffic.mjs?v=field-1');
  if(revision!==customRevision)return false;
  plan=createCustomRoadTraffic(town,KIT,ids,gateRows.filter(row=>row.roadUid!==undefined),trafficTime);
 }
 await traffic.select(plan.ids);
 if(revision!==customRevision)return false;
 customTraffic=plan;trafficEnabled=plan.ids.length>0;syncTrafficChoice();return true;
}
function queueCustomCars(){
 const revision=customRevision;
 function ready(){
  if(revision!==customRevision)return;
  if(!$('#loading').hidden||townSwitchBusy||townImportBusy||sceneReading||loadingModel){requestAnimationFrame(ready);return;}
  requestAnimationFrame(()=>{
   if(revision===customRevision)prepareCustomCars(townCarIds(town)).catch(e=>say(e.message,true));
  });
 }
 requestAnimationFrame(ready);
}
function selectTownTraffic(value){
 if(editableRoadTown(value)&&!(isDistrict(value,KIT)&&hasTrafficRoads(value,KIT)))return traffic.select(customTraffic?.ids??[]);
 if(isSuspended(value))return traffic.select(suspendedFleet?.SUSPENDED_TRAFFIC_IDS??[]);
 return traffic.select(value.trafficVehicles,{mountain:isMountain(value)});
}
function loadSuspendedTraffic(owner){
 const current=()=>suspendedRenderer===owner;
 const busy=()=>!$('#loading').hidden||townSwitchBusy||townImportBusy||sceneReading||loadingModel;
 function afterPaint(){
  if(!current())return;
  if(busy()){requestAnimationFrame(afterPaint);return;}
  requestAnimationFrame(async()=>{
   if(!current())return;
   if(busy()){afterPaint();return;}
   try{
    const fleet=await import('./suspended-traffic.mjs?v=shiomi-cars-1');
    if(!current())return;
    if(busy()){afterPaint();return;}
    await traffic.select(fleet.SUSPENDED_TRAFFIC_IDS);
    if(current())suspendedFleet=fleet;
   }catch(error){if(current())console.error('潮見の道路車両を読み込めませんでした。',error);}
  });
 }
 requestAnimationFrame(afterPaint);
}
function visibleTownProps(){return isIntercity(town)&&town.intercityStations===1?town.props.filter(p=>!isArrivalTemplateProp(p)&&!isDepartureTemplateProp(p)):town.props;}
// Scenery stays outside the editable town and its saved snapshot.
let localUrbanAnchor=null,largeLayout=false,largeView=0;
// 広い街の観覧車に乗る（2026-12-17）。カメラが観覧車から80m以内に来たら「乗る」ボタンを出す。乗るときに wheel-ride.mjs を読む。
let wheelRide=null,wheelLoading=false;
const wheelButton=$('#wheel-ride'),wheelViews=['station','orbit','trackside','follow','crossing','crossing-person','panorama'];
function leaveWheel(message){
  wheelRide?.dispose();wheelRide=null;setCamera('station');largeView=localUrbanAnchor?.userData.turnWheel?3:0;if(message)say(message);
}
function wheelTick(){
  if(!wheelButton)return;
  const w=largeLayout&&localUrbanAnchor?.parent?localUrbanAnchor.userData.wheel:null;
  // ほかの視点に切りかえた・街が変わった・編集に入ったら、かごの中の飾りを片づける
  if(wheelRide&&(!w||wheelRide.anchor!==localUrbanAnchor||mode==='build'||camMode!=='wheel-ride')){wheelRide.dispose();wheelRide=null;if(camMode!=='wheel-ride')return;}
  if(camMode==='wheel-ride'&&!wheelRide&&!wheelLoading)leaveWheel();
  else if(wheelRide?.done)leaveWheel('観覧車を一周しました。');
  const near=!!w&&!wheelRide&&mode==='watch'&&!paintDraft&&!autoCamera&&!replay&&wheelViews.includes(camMode)&&
    Math.hypot(camera.position.x-w.x,camera.position.y-w.hub,camera.position.z-w.z)<80;
  const show=near||!!wheelRide;
  if(wheelButton.hidden===show)wheelButton.hidden=!show;
  const text=wheelRide?'観覧車からおりる':'◆ 観覧車に乗る';
  if(wheelButton.textContent!==text)wheelButton.textContent=text;
}
if(wheelButton)wheelButton.onclick=async()=>{
  if(wheelRide){leaveWheel('観覧車からおりました。');return;}
  if(wheelLoading||!localUrbanAnchor?.userData.wheel)return;
  wheelLoading=true;
  try{
    const {createWheelRide}=await import('./wheel-ride.mjs?v=wheel-ride-1');
    if(!largeLayout||!localUrbanAnchor?.userData.wheel)return;
    const ride=createWheelRide(localUrbanAnchor);
    setCamera('wheel-ride');wheelRide=ride;
    say('観覧車に乗りました。一周すると下に着きます。ドラッグで見回せます。');
  }catch(error){console.warn('観覧車',error);say('観覧車に乗れませんでした。');}
  finally{wheelLoading=false;}
};
let largeReference;
function isWideLoop(scene){
  if(scene.rails[0]?.piece!=='crossing')return false;
  const ref=largeReference??=largeTown(KIT).rails;
  return ref.length===scene.rails.length&&ref.every((r,i)=>r.piece===scene.rails[i].piece&&r.pose.every((x,k)=>Math.abs(x-scene.rails[i].pose[k])<1e-5));
}

// Same 12-point section as the 20 m asset, without redundant longitudinal rings.
const wideProfiles=new Map();
function straightProfile(part){
  const name=part.m.name,bed=name==='CharcoalBallast';
  if(!bed&&name!=='SilverRail')return part.g;
  if(wideProfiles.has(name))return wideProfiles.get(name);
  const shape=bed?[[1.5,-.45],[1.35,-.19]]:[[.064,-.15],[.064,-.135],[.014,-.115],[.014,-.045],[.0325,-.035],[.0325,0]];
  shape.push(...shape.slice().reverse().map(([z,y])=>[-z,y]));
  shape.reverse();
  const vertices=[];
  for(const center of (bed?[0]:[-.5685,.5685])){
    const point=(i,x)=>[x,shape[i][1],center+shape[i][0]];
    for(let i=0;i<shape.length;i++){
      const j=(i+1)%shape.length;
      vertices.push(...point(i,0),...point(j,0),...point(i,20),...point(i,20),...point(j,0),...point(j,20));
    }
  }
  const wideStraight=new T.BufferGeometry();
  wideStraight.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  wideStraight.computeVertexNormals();
  wideProfiles.set(name,wideStraight);
  return wideStraight;
}

function addLocalUrbanScenery(){
  if(!isMidori(town)&&!['crossing','ramp_up'].includes(town.rails[0]?.piece))return;
  const anchor=new T.Group(),snapshot=town,district=isMidori(town);
  localUrbanAnchor=anchor;townRoot.add(anchor);
  async function dress(){
    if(!anchor.parent)return;
    try{
      const [{localUrbanLots,localUrbanGround,drawLocalUrbanGround,addGardens},{addUrbanBuildings}]=await Promise.all([import('./local-urban-layout.mjs?v=wheel-ride-1'),import('./urban-buildings.mjs?v=rail-93')]);
      if(!anchor.parent)return;
      let lots=localUrbanLots(snapshot,KIT,district);
      if(district&&!activeDistrict){
        const track=[];
        for(const it of snapshot.rails)for(const r of KIT.pieces[it.piece].routes){
          const n=Math.ceil(r.length/4);
          for(let j=0;j<=n;j++)track.push(sampleItem(it,r,j/n));
        }
        lots=lots.filter(b=>!track.some(([x,y])=>Math.abs(x-b.x)<b.w/2+4&&Math.abs(y+b.z)<b.d/2+4));
      }
      drawLocalUrbanGround(T,anchor,localUrbanGround(snapshot,KIT,lots,activeDistrict));
      addUrbanBuildings(T,anchor,lots);
      anchor.userData.obstacles=lots.map(({x,y,z,w,h,d})=>({min:[x-w/2-1,y,z-d/2-1],max:[x+w/2+1,y+h+4,z+d/2+1]}));
      if(largeLayout){
        const parks=addGardens(T,anchor,snapshot,KIT,lots);
        anchor.userData.gardenLight(lightingPhase);
        if(anchor.userData.spinMill)anchor.userData.obstacles.push({min:[419,-.5,-322],max:[435,21,-305]});
        if(anchor.userData.turnWheel)anchor.userData.obstacles.push({min:[162,-.5,-211],max:[186,25,-203]});
        if(parks.some(([x,z])=>x===174&&z===-90))anchor.userData.obstacles.push({min:[169,-.5,-108],max:[179,25,-98]});
      }
      directorCandidates=null;
    }catch(error){console.error('街並みの読み込み',error);}
  }
  function afterStartup(){
    if(!anchor.parent)return;
    if(!$('#loading').hidden){requestAnimationFrame(afterStartup);return;}
    requestAnimationFrame(dress);
  }
  requestAnimationFrame(afterStartup);
}
let landUI=null,landScene=null,landModules=null,firstFieldRail=null;
async function prepareLand(){
  if(landModules)return landModules;
  const [ui,terrain]=await Promise.all([import('./growing-editor.mjs?v=rail-97'),import('./growing-land-renderer.mjs?v=rail-97')]);
  if(!landUI){
    landUI=ui.createGrowingEditor(T,KIT,{
      current:()=>town,position:()=>[orbit.x,orbit.y],
      move(x,y,distance){orbitGoal=null;lastEditDrag=performance.now();Object.assign(orbit,{x,y,distance,yaw:Math.PI/2});},
      clearTools(){firstFieldRail=null;selected=null;selectedPort=null;selectedRoadPort=null;tool=null;stationTool=false;connectorMode=false;connectorStart=null;updateMarkers();palette();},
      commit(change,message){const count=town.stations?.length||0;remember();change(town);stationAdded(count);selected=null;selectedPort=null;selectedRoadPort=null;changed(message);},say
    });
    scene.add(landUI.root);
  }
  return landModules={...ui,...terrain};
}
// 選択式の街づくり。土地を開く通常の経路と手動編集はそのまま使う。
const lessonAvailable=()=>town.land&&!town.rails.length&&!town.props.length&&!town.stations?.length&&!town.rides?.length;
let openingLesson=false,layingTrack=false;
function stationAdded(before){
  if((town.stations?.length||0)>before)canvas.dispatchEvent(new Event('stationplaced'));
}
async function openLesson(){
  if(openingLesson||mode!=='build'||!lessonAvailable()||rideUI.drawing())return;
  const owner=town;
  openingLesson=true;
  try{
    const {startLesson}=await import('./town-lesson.mjs');
    if(town!==owner||mode!=='build'||!lessonAvailable()||document.querySelector('dialog[open]'))return;
    landUI.clear();firstFieldRail=null;selected=null;selectedPort=null;selectedRoadPort=null;tool=null;
    stationTool=false;connectorMode=false;connectorStart=null;orbitGoal=null;updateMarkers();palette();
    startLesson({T,scene,town,kit:KIT,canvas,orbit,railRoot,townRoot,districtRoot,
      loading:()=>loadingModel||trafficSelecting,
      trackInProgress:value=>{layingTrack=value;},
      commit(patch){
        if(town!==owner||mode!=='build')throw Error('土地が変わったので、いったん止めたよ。');
        const count=town.stations?.length||0;remember();Object.assign(town,patch);stationAdded(count);
        changed('街ができてきたよ。');orbitGoal=null;
        for(const b of buildingBatches)b.far.visible=false;
      },
      finish(action,step){
        layingTrack=false;lodTime=-Infinity;
        for(const b of buildingBatches)b.far.visible=true;
        if(town!==owner)return;
        if(action!=='edit'){
          setMode('watch');setCamera(action);$('#play').click();return;
        }
        orbit.yaw=Math.PI/2;orbit.pitch=1.47;
        if(town.rails.length)fitEdit();else fit();
        const next=step<2?'land-twin':step===2&&town.twin?'land-center':null;
        const target=next?$('#'+next):document.querySelector('[data-land-stamp="shop"]');
        target?.scrollIntoView({block:'nearest'});target?.focus({preventScroll:true});
        say(step<2?'「複線の環状線」で駅を2つ置けるよ。':step===2&&town.twin?'「街をまとめて置く」で駅前をつくれるよ。':'「商店街」や「住宅街」を選んで、空いた場所に置いてみよう。');
      }
    });
  }catch(error){console.error(error);say('案内を開けませんでした。このまま自分で作れます。');}
  finally{openingLesson=false;}
}
$('#lesson-open').onclick=openLesson;


function rebuildField(){
  $('#lesson-open').hidden=!lessonAvailable();
  firstFieldRail=null;landUI?.leave();landUI?.sync();
  $('#land-tools').hidden=!town.land;
  if(!town.land){if(landScene){scene.remove(landScene.root);landScene.dispose();landScene=null;}return;}
  if(!landScene){landScene=landModules.createLandRenderer(T,KIT);scene.add(landScene.root);}
  landScene.update(town,camera,true);distant.visible=false;
}
function fieldAllows(change){
  const conflict=rideConflict(town,KIT,change);
  if(conflict){say(conflict,true);return false;}
  if(!town.land)return true;
  const problem=landModules.checkGrowingPlacement(town,KIT,change);
  if(problem)say(problem,true);
  return !problem;
}
const rideUI=createTownRides({
  scene,camera,cockpit,kit:KIT,current:()=>town,say,
  scale:()=>orbit.distance*.89/Math.max(1,canvas.clientHeight),
  move(ride,drawing=false){
    const {hx,hy}=rideRect(ride),safe=editSafeArea();
    orbitGoal=null;lastEditDrag=performance.now();
    const distance=Math.max(drawing?380:150,drawing?330/camera.aspect:0,5.6*hx/camera.aspect/(safe.x1-safe.x0),5.6*hy/(safe.y1-safe.y0));
    Object.assign(orbit,{x:ride.x-(safe.x0+safe.x1)*.2226*distance*camera.aspect,y:ride.y,distance,yaw:Math.PI/2});
  },
  clearTools(){
    landUI?.leave();firstFieldRail=null;selected=null;selectedPort=null;selectedRoadPort=null;tool=null;placeSpots=[];
    stationTool=false;connectorMode=false;connectorStart=null;updateMarkers();palette();
  },
  commit(change,message){remember();change(town);selected=null;selectedPort=null;selectedRoadPort=null;changed(message);},
  inReplay:()=>!!replay,watch(){setMode('watch');setCamera('orbit');setAutoCamera(false);}
});
function refreshTwin(){
  twin=town.land&&town.twin?landModules?.twinLayout(town,KIT):null;
  if(twin&&landModules.twinBlocked(twin,town.props))twin=null;
}
function rebuildTown(){
 rideUI.sync(editableRoadTown(town));
 refreshTwin();
 largeLayout=isWideLoop(town);
 suspendedFleet=null;
 if(tripWorld){tripSky?.dispose();tripSky=null;manualTripPeriod=null;setLighting(lightingPhase);scene.remove(tripWorld);tripWorld.traverse(o=>{if(o.isInstancedMesh)o.dispose()});tripWorld=null;updateTripLand=null;}
 tripPanel.hidden=!town.trip;localUrbanAnchor=null;if(suspendedRenderer){scene.remove(suspendedRenderer.root);suspendedRenderer.dispose();suspendedRenderer=null;}if(islandRenderer){airportRequest=null;if(onAirportFlight()||onShipDeck()||camMode==='airport-gate')setCamera('follow',false,true);scene.remove(islandRenderer.root);islandRenderer.boarding.dispose();islandRenderer.dispose();islandRenderer=null;heliCabin?.dispose();heliCabin=null;planeCabin?.dispose();planeCabin=null;}$('#crossing-alert').textContent=isMountain(town)?'● 見晴らし駅手前の踏切が作動中':'● ふみきりが作動しています';$('.scene-label h1').textContent=isMountain(town)?'登山鉄道':isStationLoop(town)?loopName(town):'街の息づかい、レールの先へ。';$('#tokyo-attribution').hidden=!isTokyo(town);if(tokyoRenderer){scene.remove(tokyoRenderer.root);tokyoRenderer.dispose();tokyoRenderer=null;}$('#bridge-town-view').hidden=!isMountain(town);$$('[data-cable]').forEach(b=>b.hidden=!isMountain(town));if(!isMountain(town)&&(camMode==='bridge-town'||cableMode(camMode)||ropewayMode(camMode)||lakewayMode(camMode)))setCamera('orbit');if(!isMountain(town)){cableShift=0;ropewayShift=0;lakewayShift=0;transferWatch=null;transferBack=null;}if(lakeway){lakeway.world.dispose();lakeway=null;lakewayShown=false;lakewayActive=false;}if(mountainRenderer){scene.remove(mountainRenderer.root);mountainRenderer.dispose();mountainRenderer=null;}if(isIntercity(town)&&!replay)town.intercityStations=1;if(intercityLocked&&returnCamera){intercityLocked=false;setCamera(returnCamera,true);}if(intercityRenderer){scene.remove(intercityRenderer.root);intercityRenderer.dispose();intercityRenderer=null;}intercityLocked=false;returnCamera=null;cleanGroup(townRoot);cleanGroup(districtRoot);buildingBatches=[];activeDistrict=isDistrict(town,KIT);if(!hasSecondTrain())viewTrain=0;$('#view-train').value=String(viewTrain);$('#view-train').hidden=!hasSecondTrain();const districtTraffic=activeDistrict&&hasTrafficRoads(town,KIT);customRevision++;customTraffic=null;customTown=editableRoadTown(town)&&!districtTraffic;trafficEnabled=isMountain(town)||districtTraffic;trafficLoad=selectTownTraffic(town);if(customTown&&townCarIds(town).length)queueCustomCars();trafficLoad.then(syncTrafficChoice).catch(e=>say(e.message,true));traffic.root.visible=trafficEnabled;$('#traffic-view').hidden=!trafficEnabled;$('#traffic-vehicle').hidden=!trafficEnabled;if(!trafficEnabled&&camMode==='traffic')setCamera('orbit');distant.visible=!isMidori(town);if(!activeDistrict&&(['crossing','crossing-person'].includes(camMode)||!freeStationTown()&&['station','station-doors'].includes(camMode)))setCamera('orbit');$('#station-view span').textContent=isTokyo(town)?'東京駅めぐり':(isMountain(town)||isIsland(town)||isSuspended(town))?'駅めぐり':'駅をながめる';$('#station-view').hidden=!isMountain(town)&&!activeDistrict&&!(isIntercity(town)&&town.intercityStations===1);$('#crossing-view').hidden=!activeDistrict;$('#crossing-person-view').hidden=!activeDistrict;$('#station-doors-view').hidden=!activeDistrict&&!(isIntercity(town)&&town.intercityStations===1);$('#service-info').hidden=!activeDistrict&&!(isIntercity(town)&&town.intercityStations===1);document.body.classList.toggle('district',activeDistrict);
  rebuildField();
  if(town.trip){
   distant.visible=false;tripWorld=new T.Group();scene.add(tripWorld);updateTripLand=tripLandscape(tripWorld);
   $('.scene-label h1').textContent='特急の旅';tripSelect.value=town.tripService||'express';
   for(const id of ['service-info','station-view','station-doors-view'])$('#'+id).hidden=false;
   return;
  }
  if(isSuspended(town)){distant.visible=false;suspendedRenderer=createSuspendedTown();scene.add(suspendedRenderer.root);loadSuspendedTraffic(suspendedRenderer);$('#station-view').hidden=false;$('#service-info').hidden=false;return;}
  if(isIsland(town)){distant.visible=false;islandRenderer=createIsland();islandRenderer.boarding=createBoarding(islandRenderer);scene.add(islandRenderer.root);$('#station-view').hidden=false;$('#service-info').hidden=false;return;}
  if(isTokyo(town)){distant.visible=false;tokyoRenderer=createTokyoRenderer(loader,say);scene.add(tokyoRenderer.root);$('#station-view').hidden=false;$('#service-info').hidden=false;return;}
  if(isMountain(town)){distant.visible=false;mountainRenderer=createMountainRenderer();mountainRenderer.setPhase(lightingPhase);scene.add(mountainRenderer.root);$('#service-info').hidden=false;return;}
  if(!town.land&&!isIntercity(town))addLocalUrbanScenery();
  const midori=isMidori(town),props=visibleTownProps();
  if(!isIntercity(town)){
    const r=activeDistrict?makeRoute(town.rails,KIT):null;
    districtRoot.add(districtRenderer.build(town,r,r?parallelRoute(r):null,KIT,freeStationGeometries(),twin?.other));
  }
  const visibleProps=midori?props.filter(p=>p.type==='warehouse'||ROAD_TYPES.includes(p.type)):props;
  for(const[type,g]of pavementTemplates)addInstances(townRoot,g,pavementMat,visibleProps.filter(p=>p.type===type).map(p=>({...p,tint:'#ffffff'})),o=>o.scale.set(1,1,1));
  for(const[type,t]of templates){const items=visibleProps.filter(p=>p.type===type);const mesh=addInstances(townRoot,t.g,t.m,items);if(!mesh)continue;const lodGeo=new T.BoxGeometry(t.w,t.height,t.d);lodGeo.translate(0,t.height/2,0);const far=addInstances(townRoot,lodGeo,nearMat,items);far.userData.ownedGeometry=true;buildingBatches.push({mesh,far,items});}
  if(isIntercity(town))for(const part of treeMeshes)addInstances(townRoot,part.g,part.m,visibleProps.filter(p=>p.type==='tree'));
  const customRoads=roadRenderer.build(visibleProps.filter(p=>ROAD_TYPES.includes(p.type)),town.rails,KIT,activeDistrict&&trafficEnabled?TRAFFIC_CORNERS:[]);if(isIntercity(town)&&town.intercityStations===1)for(const road of customRoads.children)if(road.position.x<1000)road.position.y+=.52;if(largeLayout){
    for(const {g,m} of collect(customRoads)){
      const mesh=new T.Mesh(g,m);mesh.userData.ownedGeometry=true;townRoot.add(mesh);
    }
  }else townRoot.add(customRoads);
}
function addMarker(x,y,color,r=.9,h=0){const m=new T.Mesh(new T.SphereGeometry(r,8,6),new T.MeshBasicMaterial({color}));m.position.set(x,h+.65,-y);markers.add(m)}
function updateMarkers(){for(const o of [...markers.children]){o.geometry?.dispose();o.material?.dispose();markers.remove(o)}if(mode!=='build')return;markSelectedStation();for(const s of [...troubleSpots,...placeSpots])for(const[g,o]of[[new T.CircleGeometry(s.r,28),.4],[new T.RingGeometry(s.r,s.r+1.6,28),.95]]){const m=new T.Mesh(g,new T.MeshBasicMaterial({color:'#e8352b',transparent:true,opacity:o,depthTest:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(s.x,s.h+.9,-s.y);m.renderOrder=20;m.userData.trouble=o;markers.add(m);}if(category==='roads')markOpenRoads();else for(const p of ports)addMarker(p.x,p.y,p.key===selectedPort?'#efac46':'#39bac4',p.key===selectedPort?1.35:.9,p.h||0);if(selected?.kind==='prop'){const p=town.props.find(p=>p.uid===selected.uid);if(p){const ring=new T.Mesh(new T.RingGeometry(9,9.4,32),new T.MeshBasicMaterial({color:'#eaa43b',side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(p.pose[0],-.22,-p.pose[1]);markers.add(ring)}}}
const crossingDialog=$('#town-crossing-dialog');
let chosenCrossing=null,crossingSaving=false,crossingFlashTime=0;
// Load the shared lens kit only when the town actually has a crossing.
let lensModule,loadingLenses;
function loadLenses(){
 return loadingLenses??=import('./crossing-lens.mjs?v=field-1').then(module=>lensModule=module).catch(()=>null);
}
function lightTownGates(){
 if(!lensModule)return;
 const day=lightingPhase==='night'?2:lightingPhase==='sunset'?1:0;
 for(const row of gateRows){
   const gate=row.model;
   if(!gate.illuminate){
     if(camera.position.distanceToSquared(gate.group.position)>90*90)continue;
     lensModule.detailGate(gate,row.config);
   }
   gate.illuminate(day,camera);
 }
}
function newCrossing({owner,kind,x,y,height=0,angleY=0,width=8,depth=9,...data}){
 const row={owner,kind,x,y,height,angleY,width,depth,...data,angle:1,alarm:false,clear:0,dir:0};
 setCrossingEquipment(row);
 gateRows.push(row);
 loadLenses();
 return row;
}
function setCrossingEquipment(row){
 row.model?.dispose();
 row.model?.group.removeFromParent();
 row.config=crossingConfig(row.owner.crossing??row.track?.crossing,row.kind);
 row.timing=townCrossingTiming(row.config);
 row.model=makeGate(T,row.config,{width:row.width,depth:row.depth});
 row.model.group.position.set(row.x,row.height,-row.y);
 row.model.group.rotation.y=row.angleY;
 if(row.deck)box(6,.1,18,0,-.10,0,roadMat,row.model.group);
 row.model.update(row.angle,row.alarm,row.dir,crossingFlashTime);
 railRoot.add(row.model.group);
}
function selectedGate(){
 if(selected?.kind==='prop')return gateRows.find(g=>g.roadUid===selected.uid);
 if(selected?.kind==='rail')return gateRows.find(g=>g.track?.uid===selected.uid);
}
function syncCrossingChoices(){
 const open=$('#town-crossing-settings'),edit=$('#edit-crossing-settings');
 open.hidden=!gateRows.length;
 open.disabled=edit.disabled=townBlocked()||journeyCapturing||crossingSaving;
 const here=selectedGate();
 edit.hidden=!gateRows.length||(!here&&!['roads','rails'].includes(category));
 edit.textContent=here?(selected.kind==='prop'?'この道路のふみきり':'この線路のふみきり'):'ふみきりを変える';
}
function rebuildRails(){
 freeStationRenderer.clear();
 for(const row of gateRows){stopCrossingAudio(row);row.model.dispose();}
 cleanGroup(railRoot);gateRows=[];
 chosenCrossing=null;
 if(isMountain(town)){
   const {x,y}=SUMMIT_CROSSING;
   newCrossing({owner:town,kind:TOWN_CROSSING_DEFAULTS.mountain,uid:900002,x,y,height:170.46,width:7,depth:24,mountain:true,label:'見晴らし駅手前'});
 }
 syncCrossingChoices();
 if(town.trip||isMountain(town)||isStationLoop(town)){ports=[];updateMarkers();return;}
 if(isIntercity(town)){intercityRenderer=createIntercityRenderer(makeRoute(town.rails,KIT),town.intercityStations===1,visibleTownProps());scene.add(intercityRenderer.root);ports=[];updateMarkers();return;}
 railRoot.add(buildElevatedRails(town,KIT,town.land?(x,y)=>landAt(town.land,x,y).height:null));
 if(activeDistrict){
   newCrossing({owner:town,kind:TOWN_CROSSING_DEFAULTS.district,uid:CROSSING.uid,x:CROSSING.x,y:(CROSSING.y+CROSSING.outerY)/2,width:6,depth:22,district:true,label:'駅のある街の複線'});
 }
 for(const[type,parts]of railTemplates){const items=town.rails.filter(it=>it.piece===type);for(const p of parts)addInstances(railRoot,largeLayout&&type==='straight_long'?straightProfile(p):p.g,p.m,items,(o)=>{o.position.y=0;o.scale.set(1,1,1)})}
 const crossingRails=town.rails.filter(r=>r.piece==='crossing');
 const crossingRoads=visibleTownProps().filter(p=>p.type==='crossing');
 const intersections=crossingRoads.length?validateRoadNetwork(crossingRoads,crossingRails,KIT).railCrossings:[];
 for(const [index,it] of crossingRails.entries()){
   for(const p of railTemplates.get('straight_short')||[])addInstances(railRoot,p.g,p.m,[it],o=>{o.position.y=0;o.scale.set(1,1,1)});
   const hit=intersections.find(h=>h.railUid===it.uid);
   const road=hit&&crossingRoads.find(p=>p.uid===hit.roadUid);
   const part=KIT.pieces[it.piece].routes[0];
   const [x,y,trackAngle]=hit?[hit.at.x,hit.at.y,it.pose[2]]:sampleItem(it,part,.5);
   const angleY=road?road.pose[2]-Math.PI/2:trackAngle;
   const offset=(x-it.pose[0])*Math.cos(trackAngle)+(y-it.pose[1])*Math.sin(trackAngle);
   newCrossing({owner:road||it,track:it,kind:TOWN_CROSSING_DEFAULTS.road,uid:it.uid,roadUid:road?.uid,x,y,angleY,offset,width:road?8:6,depth:9,deck:!road,label:`ふみきり ${index+1}`});
 }
 syncCrossingChoices();
  railRoot.add(freeStationRenderer.build(freeStationGeometries()));
  ports=openPorts(town.rails,KIT);if(!ports.some(p=>p.key===selectedPort))selectedPort=ports.at(-1)?.key||null;updateMarkers();
}
function remember(){history.push(clone(town));if(history.length>60)history.shift();future=[];}
let trainUsage=normalizeUsage(),usageMemoryOnly=false;
try{trainUsage=readUsage(localStorage);}catch{usageMemoryOnly=true;}
function sortedTrainLibrary(){return rankTrains(trainLibrary,trainUsage);}
async function recordTrainUsage(kind,ids){
 const savedIds=ids.filter(id=>trainLibrary.some(e=>e.id===id));if(!savedIds.length)return;
 const now=Date.now(),update=usage=>kind==='created'?savedIds.reduce((next,id)=>markCreated(next,id,now),usage):markUsed(usage,savedIds,now);
 if(usageMemoryOnly){trainUsage=update(trainUsage);choicesKey='';return;}
 try{await withStorageLock(async()=>{const before=localStorage.getItem(USAGE_KEY);trainUsage=update(readUsage(localStorage));try{await commitStorage(localStorage,[[USAGE_KEY,JSON.stringify(trainUsage)]],{expected:[[USAGE_KEY,before]]});}catch{usageMemoryOnly=true;}});}
 catch{trainUsage=update(trainUsage);usageMemoryOnly=true;}
 choicesKey='';
}
function readCurrentLibrary(){return localStorage.getItem(LIBRARY_KEY)===null&&localStorage.getItem(LEGACY_LIBRARY_KEY)===null?clone(trainLibrary):readLibrary(localStorage);}
async function commitTrainLibrary(items,scene,expectedLibrary,settings={}){
 return withStorageLock(async()=>{
  if(!townWritable||townSwitchBusy||townImportBusy)throw Error('街の保存を待ってください。');
  const previous=readCurrentLibrary(),pendingText=localStorage.getItem(PENDING_KEY),usageText=localStorage.getItem(USAGE_KEY),usage=usageMemoryOnly?trainUsage:readUsage(localStorage);let pending=readPending(localStorage);
  if(settings.restoreId){const row=pending.items.find(r=>r.entry.id===settings.restoreId);if(JSON.stringify(row)!==settings.restoreSnapshot)throw Error('保管中の電車が変えられています。一覧を開き直してください。');const restored=restorePending(previous,scene,pending,settings.restoreId);items=restored.items;pending=restored.pending;}
  const plan=planRetention(previous,items,scene,usage,pending,settings);
  await commitLibrary(localStorage,plan.items,plan.scene,{extraWrites:plan.extraWrites,expected:[['rail-town-v2',liveTownText],['rail-town-slots-v1',townStore.raw],[PENDING_KEY,pendingText],[USAGE_KEY,usageText],...(expectedLibrary!==undefined?[[LIBRARY_KEY,expectedLibrary]]:[])]});
  liveTownText=localStorage.getItem('rail-town-v2');townStore=readTownStore(localStorage,s=>validateScene(s,KIT));trainUsage=plan.usage;choicesKey='';return plan;
 });
}
function showPendingTrains(){
 const list=$('#pending-trains');list.replaceChildren();$('#pending-empty').textContent='保管中の電車はありません。';
 try{const rows=readPending(localStorage).items;
  $('#pending-empty').hidden=rows.length>0;
  for(const row of rows){const line=document.createElement('p'),label=document.createElement('span'),button=document.createElement('button');label.textContent=row.entry.design.name+' · '+typeName(row.entry.type);button.type='button';button.textContent='もどす';button.onclick=()=>restoreTrainFromPending(row);line.append(label,button);list.append(line);}
 }catch(e){$('#pending-empty').hidden=false;$('#pending-empty').textContent=e.message;}
}
async function restoreTrainFromPending(row){
 if(savingTrain||townSwitchBusy||townImportBusy||loadingModel||paintDraft||recording||replay)return;
 savingTrain=true;
 try{
  const expected=localStorage.getItem(LIBRARY_KEY);
  const plan=await commitTrainLibrary(readCurrentLibrary(),town,expected,{restoreId:row.entry.id,restoreSnapshot:JSON.stringify(row)});
  trainLibrary=plan.items;town=plan.scene;if(paintBaseTown)paintBaseTown=clone(town);ui();refreshWorkshopSaved(row.entry.id);showPendingTrains();$('#pending-status').textContent='電車を保存一覧にもどしました。';
 }catch(e){$('#pending-status').textContent=e.message;}finally{savingTrain=false;}
}
$('#pending-open').onclick=async()=>{if(savingTrain||townSwitchBusy||townImportBusy||loadingModel||paintDraft||recording||replay)return;$('#pending-status').textContent='';showPendingTrains();$('#pending-dialog').showModal();};
$('#pending-close').onclick=()=>$('#pending-dialog').close();

async function persist(){if(trial)return true;if(replay||soundStationPreview)return false;if(townSwitchBusy)return true;const snapshot=clone(paintBaseTown||town);try{if(!townWritable)throw Error(townStore.temporary?libraryError:'以前の保存データを保護しています。');return await withStorageLock(async()=>{const result=await commitTownStore(localStorage,townStore,townStore.active,snapshot,s=>validateScene(s,KIT),{expectedLive:liveTownText});townStore=result;liveTownText=result.live;rememberTown(snapshot);$('#save-status').textContent='このスマホ・パソコンに保存済み';return true;});}catch(e){$('#save-status').textContent='このスマホ・パソコンに保存できません。街をファイル保存してください。';say(e.message,true);return false;}}
function updateRoute(keep=false){soundscape?.reset();freeStops=[];freeStopGeometries=[];
  if(town.trip){
   if(!keep||route!==tripLanes[0]||!oppositeState)resetTrip();
   [route,oppositeRoute]=tripLanes;intercityFleet=null;return;
  }
  if(isSuspended(town)){
    const retain=keep&&route===lineFor(trainState)&&oppositeState;
    trainState=retain?{...trainState,playing:false,speed:0}:startSuspended(false,town.formation.count);
    oppositeState=retain?{...oppositeState,playing:false,speed:0}:startSuspended(true,town.formation.count);
    route=lineFor(trainState);oppositeRoute=lineFor(oppositeState);intercityFleet=null;return;
  }
  if(isTokyo(town)){
    route=tokyoRoute;oppositeRoute=tokyoInnerRoute;intercityFleet=null;
    trainState=keep&&Number.isInteger(trainState.station)?{...trainState,playing:false,speed:0}:initialLoop(effectiveFormation(town),carLength,tokyoStations);
    oppositeState=keep&&Number.isInteger(oppositeState?.station)?{...oppositeState,playing:false,speed:0}:initialTokyoInner(effectiveFormation(town,true),oppositeCarLength);
    return;
  }
  if(isIsland(town)){
    const retain=keep&&route===islandRoute;
    route=islandRoute;oppositeRoute=islandOuterRoute;intercityFleet=null;
    trainState=retain&&Number.isInteger(trainState.station)?{...trainState,playing:false,speed:0}:initialLoop(effectiveFormation(town),islandCarLength,islandStations);
    oppositeState=retain&&Number.isInteger(oppositeState?.station)?{...oppositeState,playing:false,speed:0}:initialIslandOuter(effectiveFormation(town,true));
    return;
  }
  if(isMountain(town)){trainState=keep&&Number.isInteger(trainState.leg)?{...trainState,playing:false,speed:0}:initialMountainState(carLength);route=mountainRoute(trainState);trainState.s=Math.max(carLength+.225,Math.min(route.length-carLength-.225,trainState.s));intercityFleet=null;oppositeState=keep&&Number.isInteger(oppositeState?.leg)?{...oppositeState,playing:false,speed:0}:initialMountainOpponent(oppositeCarLength);oppositeRoute=mountainRoute(oppositeState);oppositeState.s=Math.max(oppositeCarLength+.225,Math.min(oppositeRoute.length-oppositeCarLength-.225,oppositeState.s));if(!keep)mountainControl={owner:null,turn:1};return;}const old=lastVisual?.body,uid=selected?.kind==='rail'?selected.uid:route?.parts[0]?.it.uid;route=twin?.route||makeRoute(town.rails,KIT,activeDistrict?undefined:uid);trainState.playing=false;trainState.speed=0;const half=formationLength(effectiveFormation(town),carLength)/2;
  if(isIntercity(town)){trainState.s=200;orbit.x=100;orbit.y=350;orbit.distance=1000;}
  if(keep&&old&&route.length){let best=Infinity,at=half;for(let d=half;d<route.length-half;d+=.5){const p=sampleRoute(route,d),dist=Math.hypot(p[0]-old[0],p[1]-old[1]);if(dist<best){best=dist;at=d}}trainState.s=at;}else trainState.s=isIntercity(town)?200:route.closed?half:Math.min(Math.max(half,route.length/2),Math.max(0,route.length-half));if(activeDistrict){trainState=initialService(route,effectiveFormation(town),trainState.dir,carLength);oppositeRoute=parallelRoute(route);oppositeState=initialService(oppositeRoute,effectiveFormation(town,true),-trainState.dir,oppositeCarLength);}else if(isIntercity(town)){if(town.intercityStations===1)trainState=initialIntercityService(effectiveFormation(town),trainState.dir,carLength);intercityFleet=createIntercityTraffic(route,trainState,effectiveFormation(town),carLength,effectiveFormation(town,true),oppositeCarLength,isHighSpeed(town.train),town.intercityStations===1,intercityTrainSpeed(town.train),{main:town.train,other:town.oppositeTrain||town.train});oppositeRoute=intercityFleet.routes[0];oppositeState=intercityFleet.states[0];}else{intercityFleet=null;oppositeRoute=null;oppositeState=null;oppositeRoot.visible=false;startFreeService();} }
// 自由な街：止まれる駅があれば一番近い駅で停車中から始める。無ければ前の街の停車の値（stationPhase:'dwell' など）を消す。
function startFreeService(){
 const stations=activeStations(town,activeDistrict);freeStops=stations.length?stopsOnRoute(route,stations):[];
 const start=freeStops.length?initialFreeService(route,effectiveFormation(town),carLength,freeStops,twin&&freeStops.length===2?freeStops[0].s:trainState.s,trainState.dir):null;
 if(start){trainState=start;freeStopGeometries=freeStops.map(stop=>stationGeometry(stations[stop.index],town.rails,KIT)).filter(Boolean);}
 else{freeStops=[];for(const k of ['stationPhase','dwell','dwellDuration','station','departed'])delete trainState[k];}
 twinStops=[];
 if(twin){
   oppositeRoute=twin.other;
   twinStops=stopsOnRoute(oppositeRoute,stations);
   const target=twinStops.find(st=>st.index===trainState.station)?.s??0;
   oppositeState=initialFreeService(oppositeRoute,effectiveFormation(town,true),oppositeCarLength,twinStops,target,-trainState.dir)
     ||{s:0,dir:-trainState.dir,speed:0,playing:false};
 }
 syncFreeStationViews();
}
function syncFreeStationViews(){
 const on=freeStops.length>0;for(const id of ['#station-view','#station-doors-view','#service-info'])$(id).hidden=!on;
 if(!on&&largeLayout){
   $('#station-view').hidden=false;$('#station-view span').textContent='街めぐり';
   if(camMode==='station-doors')setCamera('orbit',true);
   return;
 }
 if(!on&&['station','station-doors'].includes(camMode))setCamera('orbit',true);
}
// 列車がいる駅（無ければ、走っているときは次の駅、再生中は一番近い駅）。
function freeViewStation(v){
 if(!freeStops.length)return null;
 const second=!!twin&&viewTrain===1,geos=second?twin.platforms:freeStopGeometries;
 const state=second?oppositeState:trainState,stops=second?twinStops:freeStops;
 const here=freeStationOf(v?.cars,geos);
 if(here&&(twin||replay||state.stationPhase==='dwell'))return here;
 if(!replay){
   const next=nextFreeStop(second?oppositeRoute:route,state,effectiveFormation(town,second),second?oppositeCarLength:carLength,stops);
   if(next)return geos.find(g=>g.id===stops[next.k].id)||geos[0];
 }
 const b=v?.body||v?.cars?.[0]?.body||[0,0];
 return geos.reduce((a,g)=>Math.hypot(g.cx-b[0],g.cy-b[1])<Math.hypot(a.cx-b[0],a.cy-b[1])?g:a,geos[0]);
}
function advanceFreeTrain(dt,limit,otherLimit){
 if(twin)oppositeState=advanceFreeService(oppositeRoute,{...oppositeState,playing:trainState.playing},effectiveFormation(town,true),dt,otherLimit,oppositeCarLength,twinStops,cabAcceleration(1));
 const formation=effectiveFormation(town);
 trainState=advanceFreeService(route,trainState,formation,dt,limit,carLength,freeStops,cabAcceleration(0));
 if(!freeStops.length)return;
 // 初めて「ホームより長い編成でドアが開く」とき1回だけ（始まりの駅で発車を押したときも含む）。
 if(trainState.playing&&trainState.stationPhase==='dwell'&&!freeShortNotice&&formationOverhangs(freeStops.find(s=>s.index===trainState.station),formation,carLength)){freeShortNotice=true;say(STATION_TEXT.shortPlatform);}
 const next=trainState.stationPhase==='dwell'?null:nextFreeStop(route,trainState,formation,carLength,freeStops);
 const peer=twin&&viewTrain===1;
 const message=peer?freeServiceText(oppositeState,twinStops,town.stations,nextFreeStop(oppositeRoute,oppositeState,effectiveFormation(town,true),oppositeCarLength,twinStops)):freeServiceText(trainState,freeStops,town.stations,next);
 $('#service-info').textContent=(twin?'列車'+(viewTrain+1)+' · ':'')+message;
}
// 自由な駅のある街か（固定コース・見本の駅が動く街は除く）。止まれるかは updateRoute の後に決まる。
function freeStationTown(){return !isMountain(town)&&!isStationLoop(town)&&!isIntercity(town)&&activeStations(town,isDistrict(town,KIT)).length>0;}
function freeDoorPlatform(v,geos=freeStopGeometries){const g=freeStationOf(v?.cars,geos);return g?car=>freeDoorSide(car,g):{side:0};}

function changed(message='街を保存しました。',keep=false){const hadTwin=!!twin;selectedRoadPort=null;placeSpots=[];rebuildTown();rebuildRails();updateRoute(keep);
 if(mode==='build'&&town.land&&twin&&!hadTwin&&!townSwitchBusy&&!loadingModel){
   loadTrain(town.train).catch(()=>say('対向列車を読み込めませんでした。電車を選び直してね。',true));
 }
 if(town.twin&&!twin)message='複線を休止中です。線路と駅を元に戻すと対向列車が走ります。';
 const roadCheck=validateRoadNetwork(town.props.filter(p=>ROAD_TYPES.includes(p.type)),town.rails,KIT);const trouble=findTrouble(roadCheck);warnings=trouble.count;troubleSpots=trouble.spots;troubleText=trouble.text;updateMarkers();persist();ui();palette();if(mode==='build'&&!(selected?.kind==='prop'&&ROAD_TYPES.includes(tool)))keepEditInView();if(town.rides?.length&&rideUI.warning())say(rideUI.warning(),true);else if(warnings)say(troubleText,true);else if(selected?.kind==='prop'&&roadCheck.danglingPorts.some(port=>port.uid===selected.uid))say(message+' 道路のはしを選ぶと、続きをつくれます。');else say(town.district&&!activeDistrict?'線路を変えたため、駅と専用対向線を休止しました。もどすと復帰します。':restingNotice()||message)}
// 見本の駅が戻ったとき、自分の駅はデータに残して休ませる。案内は1回だけ。
function restingNotice(){if(!activeDistrict){stationRestNotice=false;return null;}if(!town.stations?.length||stationRestNotice)return null;stationRestNotice=true;return STATION_TEXT.resting;}
// 発車できない原因を、場所（赤い印）と子どもが読める文にする。warnings の数え方は以前と同じ。
function findTrouble(roadCheck){
 const spots=[],prop=uid=>{const p=town.props.find(p=>p.uid===uid);if(p)spots.push({x:p.pose[0],y:p.pose[1],h:0,r:11});};
 const fix=history.length?'あかい ところを 「↶ もどす」で なおしてね。':'あかい ところの ぶひんを えらんで 「消す」を おしてね。';
 if(isIntercity(town)){const blocked=town.props.filter(intercityObstructs);blocked.forEach(p=>prop(p.uid));return {count:blocked.length,spots,text:'たてものが せんろに ぶつかっているよ。'+fix};}
 const stationHits=townStationConflicts({...town,stations:activeStations(town,activeDistrict)},KIT);
 const support=elevatedSupportPlan(town,KIT).errors,crossCount=railIntersections(town.rails,KIT),hitProps=town.props.filter(p=>overlapsRail(p,town.rails,KIT)),count=support.length+crossCount+hitProps.length+roadCheck.errors.length+stationHits.length;
 if(!count)return {count:0,spots,text:''};
 const middle=it=>{const r=KIT.pieces[it.piece].routes[0],p=sampleItem(it,r,.5);return {x:p[0],y:p[1],h:p[3]||0,r:Math.max(6,Math.min(12,r.length/4))};};
 if(crossCount){const box=town.rails.map(it=>{const m=middle(it);return {x:m.x,y:m.y,reach:Math.max(...KIT.pieces[it.piece].routes.map(r=>r.length))};});
  for(let j=1;j<town.rails.length;j++)for(let i=0;i<j;i++)if(Math.hypot(box[i].x-box[j].x,box[i].y-box[j].y)<box[i].reach+box[j].reach+2&&railIntersections([town.rails[i],town.rails[j]],KIT)){spots.push(middle(town.rails[j]));break;}}
 for(const uid of support){const it=town.rails.find(r=>r.uid===uid);if(it)spots.push(middle(it));}
 hitProps.forEach(p=>prop(p.uid));
 for(const e of roadCheck.errors){for(const uid of [e.roadUid,e.uid,...(e.uids||[])])if(uid!=null)prop(uid);if(e.at)spots.push({x:e.at.x,y:e.at.y,h:0,r:7});}
 for(const h of stationHits)spots.push({x:h.x,y:h.y,h:h.h||0,r:h.r});
 const roadCross=roadCheck.errors.some(e=>e.code==='rail_crossing_without_module'||e.code==='invalid_crossing_module');
 const text=crossCount?'せんろが かさなっているよ。'+fix:hitProps.length?'たてものが せんろに ぶつかっているよ。'+fix:roadCross?'どうろが せんろを よこぎっているよ。「ふみきり道路」を つかうか、'+fix:roadCheck.errors.length?'どうろが かさなっているよ。'+fix:support.length?'たかい せんろの はしらを たてられないよ。あかい ところの したの どうろや せんろを どかしてね。':STATION_TEXT.trouble[stationHits[0].kind]+fix;
 return {count,spots,text};
}
// 編集中のカメラ：ほぼ真上から見るので、地面の上で計算する。パネルやボタンの裏を除いた範囲に収める。
function editSafeArea(){
 const c=canvas.getBoundingClientRect(),e=$('#editor').getBoundingClientRect();let left=c.left,right=c.right,top=c.top,bottom=c.bottom;
 if(!$('#editor').hidden&&e.width&&e.top<c.bottom-8&&e.bottom>c.top+8&&e.left<c.left+c.width*.25&&e.right<c.right-120)left=Math.max(left,e.right);
 const mx=Math.min(58,(right-left)*.14),my=Math.min(54,(bottom-top)*.16);left+=Math.min(22,mx);right-=mx;top+=my*.8;bottom-=my;
 const nx=x=>(x-c.left)/c.width*2-1,ny=y=>1-(y-c.top)/c.height*2;return {x0:nx(left),x1:nx(right),y0:ny(bottom),y1:ny(top),aspect:c.width/Math.max(1,c.height)};
}
function editAxes(){const yaw=orbit.yaw;return {r:[Math.sin(yaw),-Math.cos(yaw)],u:[-Math.cos(yaw),-Math.sin(yaw)]};}
function editPoints(){const ps=town.rails.flatMap(it=>KIT.pieces[it.piece].routes.flatMap(r=>[0,.25,.5,.75,1].map(t=>sampleItem(it,r,t))));for(const r of town.rides||[]){const {hx,hy}=rideRect(r);ps.push([r.x-hx,r.y-hy],[r.x+hx,r.y+hy]);}for(const p of ports)ps.push([p.x,p.y]);for(const p of visibleTownProps())ps.push([p.pose[0]-9,p.pose[1]-9],[p.pose[0]+9,p.pose[1]+9],[p.pose[0]-9,p.pose[1]+9],[p.pose[0]+9,p.pose[1]-9]);return ps;}
function editGoal(){
 const ps=editPoints();if(!ps.length)return {x:0,y:0,distance:130};
 const {r,u}=editAxes(),safe=editSafeArea(),tan=Math.tan(24*Math.PI/180);let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
 for(const p of ps){const a=p[0]*r[0]-p[1]*r[1],b=p[0]*u[0]-p[1]*u[1];a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b);}
 const halfH=Math.max((a1-a0+16)/Math.max(.2,safe.x1-safe.x0)/safe.aspect,(b1-b0+16)/Math.max(.2,safe.y1-safe.y0),90*tan),halfW=halfH*safe.aspect;
 const a=(a0+a1)/2-(safe.x0+safe.x1)/2*halfW,b=(b0+b1)/2-(safe.y0+safe.y1)/2*halfH,X=a*r[0]+b*u[0],Z=a*r[1]+b*u[1];
 return {x:X,y:-Z,distance:Math.min(town.rides?.some(r=>r.points)?24000:1800,halfH/tan)};
}
function fitEdit(){orbitGoal=editGoal();}
// 新しく置いた部品や次の接続端が見える範囲の外へ出たら、全体が入るようにカメラを引く。指で動かした直後は邪魔しない。
function keepEditInView(){
 if(isIntercity(town)||performance.now()-lastEditDrag<1500)return;
 const focus=[],port=ports.find(p=>p.key===selectedPort);if(port)focus.push([port.x,port.y]);
 if(selected?.kind==='rail'){const it=town.rails.find(r=>r.uid===selected.uid);if(it)for(const r of KIT.pieces[it.piece].routes)for(const t of[0,.5,1])focus.push(sampleItem(it,r,t));}
 if(selected?.kind==='prop'){const p=town.props.find(p=>p.uid===selected.uid);if(p)focus.push(p.pose);}
 if(!focus.length)return;
 const now=orbitGoal||orbit,{r,u}=editAxes(),safe=editSafeArea(),halfH=now.distance*Math.tan(24*Math.PI/180),halfW=halfH*safe.aspect;
 const out=focus.some(p=>{const dx=p[0]-now.x,dz=-p[1]+now.y,x=(dx*r[0]+dz*r[1])/halfW,y=(dx*u[0]+dz*u[1])/halfH;return x<safe.x0||x>safe.x1||y<safe.y0||y>safe.y1;});
 if(out)fitEdit();
}
function routeModel(scene){return isIsland(scene)?'monorail':isSuspended(scene)?'suspended-monorail':null;}
function selectableModel(scene,type){
 const special=routeModel(scene);
 return special?type===special:!isMonorail(type)&&(!isMountain(scene)||mountainTypeAllowed(type));
}
function pickerValue(other){
 const value=selectedTrainId(town,trainLibrary,other);
 return routeModel(town)&&!selectableModel(town,trainLibrary.find(e=>e.id===value)?.type||value)?routeModel(town):value;
}
function syncTrainChoices(){
 const ordered=sortedTrainLibrary(),key=String(routeModel(town))+String(isMountain(town))+JSON.stringify(ordered.map(e=>[e.id,e.type,e.design.name]));if(key===choicesKey)return;choicesKey=key;
 for(const id of ['train','opposite-train']){const select=$('#'+id);select.replaceChildren();
  if(trainLibrary.length){const group=document.createElement('optgroup');group.label='保存した電車';ordered.filter(e=>selectableModel(town,e.type)).forEach(entry=>group.append(new Option(entry.design.name+' · '+typeName(entry.type),entry.id)));select.append(group);}
  const group=document.createElement('optgroup');group.label='基本の車両';for(const [value,name] of Object.entries(TRAIN_TYPES).filter(([type])=>selectableModel(town,type)).map(([id,name])=>[id,name+'（基本）']))group.append(new Option(name,value));select.append(group);
  if(isMountain(town))for(const option of select.options){const type=trainLibrary.find(e=>e.id===option.value)?.type||option.value;option.disabled=!mountainTypeAllowed(type);}
 }
}
function movingForReverse(){
 return trainState.speed>.1||((activeDistrict||twin)&&oppositeState?.speed>.1);
}
function ui(){
 syncCrossingChoices();
 tripSelect.disabled=!!replay||!!recording||journeyCapturing||!!paintDraft||loadingModel||townSwitchBusy;
 $('[data-camera="helicopter"]').hidden=!isIsland(town)||!replay;
 if((['helicopter','airliner','heli-ride','airport-gate','ship-deck'].includes(camMode)&&!isIsland(town))||(['airliner','heli-ride','airport-gate','ship-deck'].includes(camMode)&&replay))setCamera('follow',true);
 $('[data-camera="orbit"]').hidden=!!town.trip;$('#fit').hidden=!!town.trip;if(!syncPanoramaOption()&&camMode==='panorama')setCamera('front',true);syncColorButtons();$('#window-view').disabled=!!paintDraft||loadingModel||townSwitchBusy||townImportBusy;syncTrafficChoice();const highSpeed=isIntercity(town)&&isHighSpeed(town.train);const nextMax=normalTopSpeed(town.train),previousMax=Number($('#speed').max);otherSpeedBarLimit=normalTopSpeed(town.oppositeTrain||town.train);$('#speed').step=highSpeed||town.trip?'any':'1';$('#speed').max=String(nextMax);if((highSpeed||town.trip)&&Math.abs(nextMax-previousMax)>.001)$('#speed').value=String(nextMax);if(Number($('#speed').value)>Number($('#speed').max))$('#speed').value=$('#speed').max;updateSpeedBar();$('#view-train').disabled=!!paintDraft||loadingModel;const noTourRoute=!replay&&!route?.length;if(noTourRoute&&autoCamera)setAutoCamera(false);$('#auto-camera').disabled=!!paintDraft||loadingModel||noTourRoute;$('#auto-record').disabled=noTourRoute||!mime||!!recording||recordStarting||!!paintDraft||loadingModel||trafficSelecting;syncTrainChoices();const allTrams=!isMountain(town)&&town.train==='tram'&&(!hasSecondTrain()||town.oppositeTrain==='tram');$('#formation').hidden=false;
 const playing=replay?replayPlaying:trainState.playing;$('#play').toggleAttribute('data-drive',mode==='watch'&&!replay&&!town.rides?.length);$('#play').textContent=!replay&&town.rides?.length&&!town.rails.length?(rideUI.riding()?'降りる':'乗る'):playing?'Ⅱ 停止':'▶ 発車';$('#undo').disabled=!history.length;$('#redo').disabled=!future.length;$('#train').value=pickerValue(false);$('#opposite-train').value=pickerValue(true);for(const [id,other]of [['train',false],['opposite-train',true]]){const type=other?(town.oppositeTrain||town.train):town.train,opt=[...$('#'+id).options].find(o=>o.value===type);if(opt)opt.textContent=town[other?'oppositeTrainId':'trainId']&&selectedTrainId(town,trainLibrary,other)===type?'この街の電車（変えたもの）':typeName(type)+'（基本）';}$('#opposite-picker').hidden=!hasSecondTrain();document.body.classList.toggle('dual-trains',hasSecondTrain());$('#opposite-picker small').textContent=isIntercity(town)?(isHighSpeed(town.oppositeTrain||town.train)?'列車2（内側・高速線）':'列車2（外側・ふつう線）'):'列車2（反対側）';$('#opposite-train').disabled=trial||!!replay||loadingModel||!!recording;$('#opposite-dot').style.background=designFor(town,true).stripe;
 const limit=formationLimit(town);
 $('.formation-picker small').textContent=isMountain(town)?'登山鉄道は2両固定':(limit===8?'車両の数（高速型は8両まで）':'車両の数');$('#formation').value=String(allTrams?effectiveFormation(town).count:Math.min(town.formation.count,limit));
 for(const option of $('#formation').options){
   option.disabled=Number(option.value)>limit||(Number(option.value)<2&&!allTrams);
   option.hidden=!!routeModel(town)&&option.disabled;
 }
 $('#formation').disabled=trial||isMountain(town)||!!replay||loadingModel||!!recording||recordStarting||sceneReading;$('#train-dot').style.background=designFor(town).stripe;$('#selection').textContent=selected?.kind==='station'?`えき「${town.stations?.find(s=>s.id===selected.id)?.name||''}」を選んでいます`:selected?`${selected.kind==='prop'?'建物・道路':'線路'} ${selected.uid} を選んでいます`:'何も選んでいません';$('#replay').disabled=journeyCapturing||!journey||journey.frames.length<2;$('#export-replay').disabled=journeyCapturing||!journey||journey.frames.length<2;$('#reverse').disabled=isStationLoop(town)||isMountain(town)||movingForReverse()||!!replay;$('#train').disabled=trial||!!replay||loadingModel||!!recording;$('#journey-start').disabled=journeyCapturing||townBlocked();$('#journey-stop').hidden=!journeyCapturing;$('#import-replay').disabled=journeyCapturing;$('#replay-info').textContent=journeyCapturing?'記録中 · '+Math.floor(captureElapsed)+'秒（最大10分）':journey?.frames.length?`${Math.floor(journey.frames.at(-1).t)}秒の走行記録・${journey.scene.rails.length}個の線路`:'まだ走行記録がありません';for(const id of ['paint-save','paint-cancel','paint-type-change'])$('#'+id).disabled=loadingModel||savingTrain;$('#paint-open').disabled=!!paintDraft||!!replay||!!recording||loadingModel;for(const id of ['play','train','opposite-train','formation','reverse','menu','mode-build','mode-memories'])if(paintDraft)$('#'+id).disabled=true;else if(['play','menu','mode-build','mode-memories'].includes(id))$('#'+id).disabled=false;$$('[data-camera]').forEach(b=>b.disabled=!!paintDraft);$('#mode-build').disabled=false;if(townSwitchBusy||townImportBusy)for(const id of ['play','train','opposite-train','formation','reverse','paint-open','mode-memories'])$('#'+id).disabled=true;syncChooserButtons();if(isMountain(town))for(const option of $('#train').options)option.disabled=!mountainTypeAllowed(trainLibrary.find(e=>e.id===option.value)?.type||option.value);}
function readDoorTargets(body,leaves){
 body.updateMatrixWorld(true);const inverse=body.matrixWorld.clone().invert(),rows=[];
 for(const leaf of leaves){const box=new T.Box3().setFromObject(leaf);if(box.isEmpty())continue;const local=new T.Box3();
  for(const x of[box.min.x,box.max.x])for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])local.expandByPoint(new T.Vector3(x,y,z).applyMatrix4(inverse));
  rows.push({min:local.min.toArray(),max:local.max.toArray(),side:leaf.userData.side,half:leaf.userData.half,travel:leaf.userData.travel||.69});
 }
 return pairDoorLeaves(rows);
}
function loadAsset(asset){
 if(!modelCache.has(asset)){
  const url=new URL('./assets/'+asset,import.meta.url);
  const packed=/^express-long-(cab|middle|middlePantograph)\.glb$/.test(asset);
  if(packed)url.pathname+='.packed.gz';
  url.searchParams.set('v',CONSIST?.assetVersion||'1');
  const loading=packed?readPackedModel(url).then(bytes=>loader.parseAsync(bytes,'')):loader.loadAsync(url.href);
  modelCache.set(asset,loading.catch(error=>{modelCache.delete(asset);throw error;}));
 }
 return modelCache.get(asset);
}
async function loadTrain(key){const skyPreparation=isIntercity(town)&&!light&&lightingPhase==='day'?natureSky.prepare():Promise.resolve();soundscape?.reset();const ticket=++loadTicket;loadingModel=true;ui();if(mode!=='build')say('電車を準備しています…');try{
  

  async function prepare(train,other=false){
    if(routeModel(town)){
      const design=paintDrafts?.[other?'other':'main']||(isMonorail(train)?designFor(town,other):null);
      return decoratePaint(createIslandTrain(effectiveFormation(town,other),isSuspended(town),other,design),design);
    }
    const preview=paintDrafts?.[other?'other':'main'];const design=preview||designFor(town,other);
    const spec=CONSIST?.trains?.[train],formation=effectiveFormation({...town,train:other?town.train:train,oppositeTrain:other?train:town.oppositeTrain},other);
    if(isLimitedExpress(train)){
      const {createLimitedExpress}=await import('./limited-express-model.mjs?v=train-lamps-1');
      const model=createLimitedExpress(train,formation,design);
      for(const car of model.cars)car.doorTargets=readDoorTargets(car.parts.body,car.doors);
      return decoratePaint(model,design);
    }
    if(formation.count>1&&!spec&&train!=='tram')throw Error('中間車模型を準備中です。');
    const length=(isMountain(town)||town.coupledTrams)&&train==='tram'?12.9:spec?.cab?.couplerAnchors?Math.abs(spec.cab.couplerAnchors.front[0]-spec.cab.couplerAnchors.rear[0]):LEGACY_CAR_LENGTH;
    const assets=await Promise.all(formation.cars.map(car=>{
      if(!spec)return loadAsset(train+'.glb');
      const row=train==='tram'||car.kind==='cab'?spec.cab:(car.roofVariant==='pantograph'?spec.middlePantograph:spec.middle);
      if(!row?.asset)throw Error('必要な中間車模型がありません。');return loadAsset(row.asset);
    }));
    const root=new T.Group(),cars=assets.map((gltf,i)=>{
      const parts={};gltf.scene.updateMatrixWorld(true);
      for(const name of['body','bogieFront','bogieBack']){
        const group=new T.Group();
        if(hasNamedParts(train)){const source=gltf.scene.getObjectByName(name);if(!source)throw Error('模型の部品がありません。');group.add(source.clone(true));group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});root.add(group);parts[name]=group;continue;}
        gltf.scene.traverse(o=>{if(o.isMesh&&(o.name===name||o.name.startsWith(name+'_'))){const m=new T.Mesh(o.geometry,o.material);m.applyMatrix4(o.matrixWorld);group.add(m)}});
        if(!group.children.length){const source=gltf.scene.getObjectByName(name);if(source)group.add(source.clone(true))}
        root.add(group);parts[name]=group;
      }const carSpec=train==='tram'||formation.cars[i].kind==='cab'?spec?.cab:spec?.middle;const doors=prepareDoors(parts.body,hasNamedParts(train)?{type:train,kind:formation.cars[i].kind}:train==='tram'?'tram':formation.cars[i].kind==='cab'?'cab':'middle');return{parts,doors,doorTargets:readDoorTargets(parts.body,doors),motion:train==='steam'?prepareSteamMotion(parts.body):null,bodyAnchor:carSpec?.bodyAnchor,bogieOffsets:carSpec?.bogieOffsets||((isMountain(town)||town.coupledTrams)&&train==='tram'?[3.55,-3.55]:[6.9,-6.9]),bogieOffset:Math.abs(carSpec?.bogieOffsets?.[0]??6.9),tail:!isLocomotive(train)&&formation.count>1&&i===formation.cars.length-1};
    });
    const paint=preparePaint(root,cars,design,spec?.paintProfile);
    if(isLocomotive(train))root.traverse(o=>{if(o.isMesh)for(const material of Array.isArray(o.material)?o.material:[o.material])if(material.name.startsWith('CabGlass')){material.transparent=true;material.opacity=.15;material.depthWrite=false;}});
    return decoratePaint({root,cars,length,train,paint},design);
  }
  const [main,other,...returns]=await Promise.all([prepare(key),hasSecondTrain()?prepare(town.oppositeTrain||key,true):Promise.resolve(null),...(isIntercity(town)?[prepare(key),prepare(town.oppositeTrain||'original',true)]:[])]);
  await skyPreparation;natureSky.authorize();
  if(ticket!==loadTicket){main.paint?.dispose();other?.paint?.dispose();returns.forEach(m=>m.paint?.dispose());return;}
  for(const model of [main,other,...returns])if(model)attachHiddenRiders(model,readDoorTargets);
  for(const m of returnModels){scene.remove(m.root);m.paint?.dispose();}returnModels=returns;for(const m of returnModels)scene.add(m.root);
  mainPaint?.dispose();otherPaint?.dispose();mainPaint=main.paint;otherPaint=other?.paint||null;
  trainRoot.clear();trainRoot.add(...[...main.root.children]);carParts=main.cars;carLength=main.length;
  oppositeRoot.clear();oppositeParts=other?.cars||[];oppositeCarLength=other?.length||main.length;
  if(other)oppositeRoot.add(...[...other.root.children]);
  trainRoot.userData.train=main.train;oppositeRoot.userData.train=other?.train||null;
  setTrainWindowLights(trainRoot,lightingPhase!=='day');setTrainWindowLights(oppositeRoot,lightingPhase!=='day');for(const m of returnModels)setTrainWindowLights(m.root,lightingPhase!=='day');
  model=trainRoot;loadingModel=false;updateRoute(true);ui();if(mode!=='build'&&!paintDraft&&!trainState.playing)say(!town.rails.length&&town.rides?.length?'「のりものに乗る」から景色を楽しめます。':'編成の準備ができました。発車できます。');
}catch(e){if(ticket===loadTicket){loadingModel=false;say(e.message||'電車の読みこみに失敗しました。');ui();}throw e}}

let viewAdjustment=neutralAdjustment(),lastCameraDrag=0;
const previousOrientation=new T.Quaternion();
let lastShotTime=null;
let mountainCameraPose=null,mountainCameraKey=null;
let connectorMode=false,connectorStart=null;
function setMode(next){if(trial&&next==='build')return;repeatRail=null;rideUI.leave();selectedRoadPort=null;if(next!=='build'){tool=null;selected=null;landUI?.leave();firstFieldRail=null;}orbitGoal=null;if(next!=='build'){connectorMode=false;connectorStart=null;stationTool=false;}if(next==='build'&&town.trip){say('特急の旅は20駅の固定コースです。');return;}if(next==='build'&&isStationLoop(town)){say(loopName(town)+'は'+loopStations(town).length+'駅をめぐる専用コースです。');return;}if(next==='build'&&isMountain(town)){say('登山鉄道は地形に合わせた固定コースです。電車の色や音を変えて楽しめます。');return;}if(recording&&next==='build'){say('録画を終えてから編集してください。');return}if(next!==mode)viewGestures.cancel();if(replay&&next==='build')exitReplay();if(mode==='build'&&next!=='build')orbit.pitch=.88;mode=next;$('#editor').hidden=next!=='build';$('#memories').hidden=next!=='memories';document.body.classList.toggle('editing',next==='build');for(const b of $$('header nav button'))b.classList.toggle('active',b.id==='mode-'+next);if(next==='build'){if(twin&&oppositeState){oppositeState.playing=false;oppositeState.speed=0;}invalidateAutoRecord(true);intercityFleet?.stop();if(isIntercity(town))fit();setAutoCamera(false);trainState.playing=false;trainState.speed=0;camMode='orbit';$('#window-view').value='';orbit.pitch=1.47;$$('[data-camera]').forEach(b=>b.classList.toggle('active',b.dataset.camera==='orbit'));$('#view-name').textContent='街全体';finishJourney();ui();palette();}updateMarkers();}
let tokyoView=0;
const tokyoViews=['丸の内広場','中央口','駅舎のドーム','東京駅ホーム','赤い鉄塔'];
let shiomiStop=0;
const shiomiViews=[[163,22,16,95,21,0,52],[583,9,-35,534,5,-37,51],[1019,28,48,1043,22,52,57],[1479,47,-17,1505,38,-12,54],[2072,24,40,2140,22,4,51]];
let mountainStopIndex=0,islandStopIndex=null;
function setCamera(name,automatic=false,leaveRide=false){
 if(town.rides?.length)rideUI.exit();
 wideTrackReady=false;
 if(!leaveRide&&(onAirportFlight()||onShipDeck())&&!['airliner','heli-ride','ship-deck','airport-gate'].includes(name)){setRideView(name,automatic);return;}
 if(name==='station'&&largeLayout&&!freeStops.length){
   const data=localUrbanAnchor?.userData;
   const stops=[0,...(data?.clockPark?[1]:[]),...(data?.turnWheel?[3]:[]),2,...(data?.wideViews||[]).flatMap((ok,i)=>ok?[4+i]:[])];
   largeView=camMode==='station'?stops[(stops.indexOf(largeView)+1)%stops.length]:0;
 }
 if(name==='station'&&isSuspended(town)&&!automatic&&!replay){
   const x=(viewTrain===1?oppositeState:trainState).s;
   shiomiStop=camMode==='station'&&!autoCamera?(shiomiStop+1)%suspendedStations.length:
     suspendedStations.reduce((best,t,i)=>Math.abs(t.s-x)<Math.abs(suspendedStations[best].s-x)?i:best,0);
 }
 if(name==='station'&&isTokyo(town))tokyoView=automatic||replay?0:camMode==='station'&&!autoCamera?(tokyoView+1)%tokyoViews.length:0;
 if(name==='station'&&!automatic&&!replay&&isIsland(town)){
  islandStopIndex=islandTourIndex(camMode==='station'&&!autoCamera?islandStopIndex:null,viewTrain===1?oppositeState:trainState);
 }
 if(name==='station'&&isMountain(town)&&!automatic){
  mountainStopIndex=camMode==='station'?(mountainStopIndex+1)%4:mountainStationIndex(viewTrain===1?oppositeState:trainState);
 }
 if(name!=='ship-deck')clearShipInterior();
 if(leaveRide||name==='airport-gate'){rideAuto=false;deckWalker?.stop();syncRideBand(false);}

 if(name!==camMode){
   boardingTicket++;
   if(!['airliner','heli-ride','ship-deck'].includes(name)){islandRenderer?.releaseShip();returnFlight=false;flightDecision='';flightPose=null;shipOffer.hidden=true;}
 }
 if(town.trip&&name==='orbit')name='follow';if(name==='traffic'||camMode==='traffic')resetRoadView();if(!syncPanoramaOption()&&name==='panorama')name='front';lastShotTime=null;viewGestures.cancel();viewAdjustment=neutralAdjustment();mountainCameraPose=null;mountainCameraKey=null;countryShotKey=countryKey();countryReplayTime=replay?replayTime:null;if(intercityLocked&&!countryViewAllowed(name))name='front';if(!automatic)setAutoCamera(false);scenicLook=null;camMode=name;$('#window-view').value=['left','right','panorama'].includes(name)?name:'';if(mode==='build')setMode('watch');if(name==='orbit'){orbit.pitch=.88;orbit.distance=Math.max(orbit.distance,120)}if(name==='trackside'&&lastVisual){const p=trainView(lastVisual,viewTrain===1).body;trackside.set(p[0]+10,(p[3]||0)+2.5,-p[1]+16);if(isMountain(town)){const view=trainView(lastVisual,viewTrain===1),shot=mountainExteriorCamera(view,'trackside',{carLength:viewTrain===1?oppositeCarLength:carLength,aspect:camera.aspect,height:mountainSurfaceHeight});trackside.fromArray(shot.position);}if(isIntercity(town)&&countryAvailable(movingView(trainView(lastVisual,viewTrain===1))))trackside.fromArray(countryAnchor(movingView(trainView(lastVisual,viewTrain===1)),camera.aspect<1))}$$('[data-camera]').forEach(b=>b.classList.toggle('active',b.dataset.camera===name));$('#view-name').textContent=({'heli-ride':'ヘリの前席',airliner:'遊覧便の窓側席','airport-gate':'未来島空港 · 2F 出発ロビー','ship-deck':'海上都市・帰りの搭乗口'})[name]||$(`[data-camera="${name}"]`)?.textContent||($('#window-view').value?$('#window-view').selectedOptions[0].textContent:'色ぬりを確認');}
function setAutoCamera(on){if(on&&town.rides?.length)rideUI.exit();if(onAirportFlight()||onShipDeck()){rideAuto=on;rideAutoCut=-1;autoCamera=false;$('#auto-camera').setAttribute('aria-pressed',String(on));$('#auto-camera').textContent=on?'オート視点 ON':'オート視点';return;}if(on&&!replay&&!route?.length){say('線路をつなぐとオート視点で走れます。');return;}invalidateAutoRecord(false);autoCamera=on;autoElapsed=0;resetDirector();directorPose=null;director=createDirector();directorCut=-1;$('#auto-camera').setAttribute('aria-pressed',String(on));$('#auto-camera').classList.toggle('active',on);$('#auto-camera').textContent=on?'オート視点 ON':'オート視点';if(on){if(mode==='build')setMode('watch');updateAutoCamera();}}
$('#auto-camera').onclick=()=>setAutoCamera((onAirportFlight()||onShipDeck())?!rideAuto:!autoCamera);
$('#view-train').onchange=()=>{invalidateAutoRecord(false);viewTrain=hasSecondTrain()?Number($('#view-train').value):0;scenicLook=null;autoPhase=null;autoElapsed=0;resetDirector();if(autoCamera)updateAutoCamera();else setCamera(camMode,true);if(lastVisual){applyVisual(lastVisual);moveCamera(lastVisual);}say(`列車${viewTrain+1}を見る視点に切りかえました。`);};
let wideTrackReady=false;
const trackside=new T.Vector3(5,2.5,18);
// Keep the active tool visible even when the parts list scrolls out of view.
const editTitle=$('#editor .panel-title h2').parentElement;
const finishPlacement=document.createElement('button');
finishPlacement.type='button';finishPlacement.id='finish-placement';finishPlacement.hidden=true;
editTitle.after(finishPlacement);
finishPlacement.onclick=()=>{
 placeSpots=[];$('#select-tool').click();
 say('配置を終えました。動かしたい部品を選べます。');
};
function showPlacement(){
 const key=tool||firstFieldRail;
 const active=key&&$('#palette [data-tool="'+key+'"]');
 const label=active?.lastChild?.textContent||(stationTool?'えき':connectorMode?'接続':null);
 editTitle.hidden=!!label;finishPlacement.hidden=!label;
 if(label){
  finishPlacement.textContent=label+'｜終了';
  finishPlacement.setAttribute('aria-label',label+'の配置を終了');
 }
 for(const b of $$('#palette [data-tool]')){
  b.classList.toggle('active',b===active);
  if(category!=='rails'||b===active)b.setAttribute('aria-pressed',String(b===active));
  else b.removeAttribute('aria-pressed');
 }
 if(tool)$('#edit-help').textContent=tool==='hall'?'駅ビルは街の建物です。電車が止まる駅は「線路」の「えき」で置けます。':STREET_ITEMS[tool]?label+'を置く場所をタップ。「90°回転」で向きを変えられます。':ROAD_TYPES.includes(tool)?
  (selectedRoadPort?'街をタップすると、選んだはしにつながります。':'水色の点をタップで道路を接続。空き地なら新しく置けます。'):
  BUILDING_TYPES.includes(tool)?label+'を置く場所をタップ。近くの道路を向きます。':label+'を置く場所をタップ。続けて置けます。';
 else if(firstFieldRail)$('#edit-help').textContent='最初の線路を置く場所をタップしてください。';
 else if(category==='roads')$('#edit-help').textContent='道路を選び、水色の点をタップするとつながります。';
 else if(category==='rails'&&!town.rails.length&&!stationTool)$('#edit-help').textContent=town.land?'最初に置く線路を選び、土地をタップしてください。':'線路を選ぶと、街のまん中に最初の線路が置かれます。';
}
function palette(){const options=category==='rails'?Object.entries(KIT.pieces).filter(([,p])=>!p.intercity).filter(([,p])=>railLayer==='elevated'?p.procedural:!p.procedural).map(([key,p])=>[key,p.name,{straight_long:'━',straight_short:'─',curve_left:'↶',curve_right:'↷',turnout_left:'⑂',turnout_right:'⑂',crossing:'╳',viaduct_straight:'━',viaduct_left:'↶',viaduct_right:'↷',ramp_up:'↗',ramp_down:'↘'}[key]]):category==='buildings'?[['office','オフィス','▥'],['apartment','マンション','▤'],['hotel','高いビル','▥'],['shop','お店','▰'],['warehouse','倉庫','⌂']]:[['road','直線道路','━'],['corner','曲がり角','┗'],['tee','T字路','⊥'],['junction','交差点','╋'],['crossing','ふみきり道路','╳'],['tree','木','♣'],...(isIntercity(town)?[]:[['plaza','駅前広場','▧'],['walk','歩道','▤'],['lamp','街灯','♧'],['hall','駅ビル','▥'],['park','噴水公園','♣'],['parking','駐車場','Ｐ'],['hill','小さな山','△'],['pond','池','≈']])];$('#rail-layer-row').hidden=category!=='rails';$('#palette').replaceChildren();for(const[key,label,icon]of options){const b=document.createElement('button');b.innerHTML=`<b>${icon}</b>${label}`;b.dataset.tool=key;if(isIntercity(town)&&category==='rails')b.disabled=true;const port=ports.find(p=>p.key===selectedPort);if(category==='rails'&&port&&Math.abs((KIT.pieces[key].ports[0].position[2]||0)-(port.h||0))>.001)b.disabled=true;b.onclick=()=>{landUI?.clear();firstFieldRail=null;connectorMode=false;connectorStart=null;stationTool=false;if(category==='rails')addRail(key);else{tool=key;if(!ROAD_TYPES.includes(key))selectedRoadPort=null;showPlacement();}};$('#palette').append(b)}if(category==='rails'){const join=document.createElement('button');join.textContent=connectorMode?'接続をやめる':'はしどうしをつなぐ';join.id='connect-rails';join.classList.toggle('active',connectorMode);join.disabled=isIntercity(town)||ports.length<2;join.onclick=()=>{landUI?.clear();firstFieldRail=null;connectorMode=!connectorMode;connectorStart=null;tool=null;stationTool=false;palette();say(connectorMode?'つなぐはしを2つ、順番に選んでください。':'接続を取り消しました。');};$('#palette').append(join);if(connectorMode){const pick=document.createElement('button');pick.textContent='このはしを使う';pick.disabled=!ports.some(p=>p.key===selectedPort);pick.onclick=()=>connectSelectedPorts(ports.find(p=>p.key===selectedPort));$('#palette').append(pick);}if(railLayer==='ground')stationPalette();}$('#edit-help').textContent=connectorMode?'水色のはしを2つ選びます。小さいはしは「次のはし」→「このはしを使う」でも選べます。':category==='rails'?`水色のはしを選び、部品をつなぎます。${ports.find(p=>p.key===selectedPort)?.h?' 選んだはしはこうか（8m）です。':' 地上からこうかへは上り坂を選びます。'}`:'部品を選んで、街をタップして置きます。';if(category==='rails'&&stationTool)$('#edit-help').textContent=STATION_TEXT.help;showPlacement();}
// ---- 自由編集の駅（置く・選ぶ・変える。計算は free-station.mjs） ----
function freeStationGeometries(){
 if(isMountain(town)||isStationLoop(town)||isIntercity(town))return [];
 return activeStations(town,activeDistrict).map(st=>stationGeometry(st,town.rails,KIT)).filter(Boolean).concat(twin?.platforms||[]);
}
function setStations(list){if(list.length)town.stations=list;else delete town.stations;}
function selectedStation(){return selected?.kind==='station'?town.stations?.find(s=>s.id===selected.id)||null:null;}
function stationAtPoint(x,y){
 for(const st of activeStations(town,activeDistrict)){const g=stationGeometry(st,town.rails,KIT);if(!g)continue;
  const paired=twin?.platforms.find(p=>p.id===st.id);
  const footprints=stationFootprint(g,st.side);
  if(paired)footprints.push(...stationFootprint(paired));
  for(const r of footprints){const c=Math.cos(r.angle),s=Math.sin(r.angle),dx=x-r.cx,dy=y-r.cy;if(Math.abs(c*dx+s*dy)<=r.hx&&Math.abs(-s*dx+c*dy)<=r.hy)return st;}}
 return null;
}
function railAt(x,y){let hit=null,dist=Infinity;for(const it of town.rails)for(const r of KIT.pieces[it.piece].routes)for(let i=0,n=Math.max(20,Math.ceil(r.length/2));i<=n;i++){const p=sampleItem(it,r,i/n),d=Math.hypot(p[0]-x,p[1]-y);if(d<4&&d<dist){hit=it;dist=d;}}return hit;}
function selectStation(st,message){selected={kind:'station',id:st.id};stationNaming=false;say(message);updateMarkers();ui();palette();}
function showPlaceSpots(spots){placeSpots=(spots||[]).map(s=>({x:s.x,y:s.y,h:s.h||0,r:s.r||11}));updateMarkers();}
function placeStationAt(x,y){
 if(activeDistrict){say(STATION_TEXT.district);return;}
 const rail=railAt(x,y),own=stationAtPoint(x,y);
 if(own&&(!rail||own.rails.includes(rail.uid)||!['straight_long','straight_short'].includes(rail.piece))){selectStation(own,STATION_TEXT.exists);return;}
 if(!rail){say(STATION_TEXT.noRail);return;}
 const plan=planStation(town,KIT,rail.uid,stationMode);
 if(plan.select){selectStation(town.stations.find(s=>s.id===plan.select),STATION_TEXT.exists);return;}
 if(!plan.ok){showPlaceSpots(plan.spots);say(plan.reason==='blocked'?STATION_TEXT.blocked(plan.kind):STATION_TEXT[plan.reason]||STATION_TEXT.noRail,true);return;}
 if(!fieldAllows({stations:[plan.station]}))return;remember();setStations([...(town.stations||[]),plan.station]);selected={kind:'station',id:plan.station.id};stationNaming=false;
 const off=!route?.parts?.some(p=>p.it.uid===rail.uid);
 canvas.dispatchEvent(new Event('stationplaced'));
 changed(STATION_TEXT.placed(plan.station.name)+(off?' '+STATION_TEXT.offRoute:''),true);
}
// 選んだ駅の側を変える。重なるときは変えずに赤い丸を出す。
function changeStationSide(mode,message){
 const st=selectedStation();if(!st)return;
 const r=chooseSide(town,KIT,st,mode);
 if(!r.ok){showPlaceSpots(r.spots);say(STATION_TEXT.blocked(r.kind),true);return;}
 if(r.station.side===st.side){palette();return;}
 if(!fieldAllows({stations:[r.station]}))return;remember();setStations(town.stations.map(s=>s.id===st.id?{...s,side:r.station.side}:s));changed(message,true);
}
function setStationMode(next){stationMode=next;const st=selectedStation();if(st){if(next==='both'&&st.side!=='both')return changeStationSide('both',STATION_TEXT.bothSides);if(next==='one'&&st.side==='both')return changeStationSide('one',STATION_TEXT.oneSide);}palette();}
function renameStation(name){
 const st=selectedStation();if(!st)return;
 if(!validStationName(name)){say(STATION_TEXT.badName,true);return;}
 if(name===st.name){stationNaming=false;palette();return;}
 remember();setStations(town.stations.map(s=>s.id===st.id?{...s,name}:s));stationNaming=false;changed(STATION_TEXT.renamed(name),true);
}
function removeSelectedStation(){const st=selectedStation();if(!st)return;remember();setStations(town.stations.filter(s=>s.id!==st.id));selected=null;stationNaming=false;changed(STATION_TEXT.removed,true);}
function stationPalette(){
 const pal=$('#palette'),add=(parent,label,fn,extra={})=>{const b=document.createElement('button');b.type='button';b.innerHTML=label;b.onclick=fn;Object.assign(b,extra);parent.append(b);return b;};
 const tool=add(pal,'<b>🚉</b>えき',()=>{landUI?.clear();firstFieldRail=null;placeSpots=[];if(activeDistrict){stationTool=false;updateMarkers();palette();say(STATION_TEXT.district);return;}stationTool=!stationTool;connectorMode=false;connectorStart=null;palette();updateMarkers();say(stationTool?STATION_TEXT.help:'えきを おくのを やめたよ。');},{id:'station-tool',disabled:isIntercity(town)});
 tool.classList.toggle('active',stationTool);tool.setAttribute('aria-pressed',String(stationTool));
 const st=selectedStation();if(!stationTool&&!st)return;
 const row=document.createElement('div');row.className='station-options';row.setAttribute('role','group');row.setAttribute('aria-label','えきの ホーム');pal.append(row);
 const current=st?(st.side==='both'?'both':'one'):stationMode;
 for(const [value,label] of [['one','かたがわ'],['both','りょうがわ']]){const b=add(row,label,()=>setStationMode(value));b.dataset.stationSide=value;b.classList.toggle('active',current===value);b.setAttribute('aria-pressed',String(current===value));}
 if(!st)return;
 const edit=document.createElement('div');edit.className='station-options station-edit';edit.setAttribute('role','group');edit.setAttribute('aria-label','えらんだ えき');pal.append(edit);
 add(edit,'はんたいがわへ',()=>changeStationSide(st.side==='left'?'right':'left',STATION_TEXT.flipped),{id:'station-flip',disabled:st.side==='both'});
 add(edit,'なまえを かえる',()=>renameStation(nextStationName(town.stations,st.name)),{id:'station-rename'});
 add(edit,'えきを けす',removeSelectedStation,{id:'station-delete'});
 if(!stationNaming){add(edit,'じぶんで つける',()=>{stationNaming=true;palette();$('#station-name')?.focus();},{id:'station-name-open',className:'station-small'});return;}
 const form=document.createElement('form');form.className='station-name-form';form.onsubmit=e=>{e.preventDefault();renameStation($('#station-name').value.trim());};
 const input=document.createElement('input');input.id='station-name';input.maxLength=STATION_NAME_MAX;input.value=st.name;input.autocomplete='off';input.setAttribute('aria-label','えきの なまえ（8もじまで）');
 const ok=document.createElement('button');ok.type='submit';ok.textContent='きめる';form.append(input,ok);edit.append(form);
}
// 選んだ駅のホームと駅舎を、うすい だいだい色で示す。
function markSelectedStation(){const st=selectedStation();if(!st)return;const g=stationGeometry(st,town.rails,KIT);if(!g)return;
 for(const r of stationFootprint(g,st.side)){const m=new T.Mesh(new T.PlaneGeometry(r.hx*2+1,r.hy*2+1),new T.MeshBasicMaterial({color:'#efac46',transparent:true,opacity:.42,depthTest:false,side:T.DoubleSide}));m.rotation.set(-Math.PI/2,0,r.angle);m.position.set(r.cx,r.kind==='platform'?1.2:5.2,-r.cy);m.renderOrder=19;markers.add(m);}}
let repeatRail=null;
function addRail(key,firstPose=null){if(town.land&&!town.rails.length&&!firstPose){landUI.clear();firstFieldRail=key;tool=null;stationTool=false;showPlacement();say('上の景色で、最初の線路を置く場所をタップしてね。');return;}if(isIntercity(town)){say('都市間の専用線です。線路を自由につくる場合は別の街を選んでください。');return;}if(town.rails.length>=300){say('線路は300個まで置けます。');return}const p=ports.find(p=>p.key===selectedPort);if(town.rails.length&&!p){say('一周つながっています。線路を選んで一部を外すと、付け足せます。');return}if(p&&Math.abs((KIT.pieces[key].ports[0].position[2]||0)-(p.h||0))>.001){say('はしの高さがちがいます。上り坂・下り坂でつないでください。');return;}const uid=Math.max(0,...town.rails.map(x=>x.uid))+1,rail={uid,piece:key,pose:p?[p.x,p.y,p.a]:firstPose||[0,0,0],branch:'B'};if(!fieldAllows({rails:[rail]}))return;remember();town.rails.push(rail);repeatRail=key;selected={kind:'rail',uid};selectedPort=uid+':B';changed('線路をつなぎました。')}
function applyProp(fn){if(selected?.kind!=='prop'){say('先に建物や道路を選んでください。');return}const p=town.props.find(p=>p.uid===selected.uid);if(!p)return;const next=clone(p);fn(next);if(!fieldAllows({props:[next]}))return;remember();Object.assign(p,next);changed('置き場所を変えました。')}
function connectSelectedPorts(end){if(!connectorStart){connectorStart=end.key;selectedPort=end.key;updateMarkers();say('1つ目を選びました。つなぎたい、もう一方の水色のはしを選んでください。');return;}
 try{if(town.rails.length>=300)throw Error('線路は300個までです。');const start=ports.find(p=>p.key===connectorStart),uid=Math.max(0,...town.rails.map(r=>r.uid))+1,join=connectRailPorts(start,end,uid,KIT);if(railIntersections([...town.rails,join],KIT)>railIntersections(town.rails,KIT))throw Error('とちゅうで別の線路と重なります。線路を少し組み直してください。');if(!fieldAllows({rails:[join]}))return;remember();town.rails.push(join);connectorMode=false;connectorStart=null;stationTool=false;selected={kind:'rail',uid};selectedPort=null;changed('はしどうしを接続しました。「もどす」で取り消せます。');}
 catch(e){say(e.message,true);}}
// Only free ends can receive an extra road. Never keep an old end across edits.
function markOpenRoads(){
 const ends=roadPorts(visibleTownProps()),points=[],counts=new Map();
 const key=p=>Math.round(p.x*1000)+','+Math.round(p.y*1000);
 for(const p of ends)counts.set(key(p),(counts.get(key(p))||0)+1);
 for(const p of ends)if(counts.get(key(p))===1){
  if(p.key===selectedRoadPort?.key)addMarker(p.x,p.y,'#efac46',1.65);
  else points.push(new T.Vector3(p.x,.5,-p.y));
 }
 if(!points.length)return;
 const dots=new T.Points(new T.BufferGeometry().setFromPoints(points),new T.PointsMaterial({color:'#38e4cf',size:10,sizeAttenuation:false,depthTest:false,transparent:true}));
 dots.renderOrder=17;dots.raycast=()=>{};markers.add(dots);
}
function roadEndAt(x,y){
 const candidates=roadPorts(visibleTownProps());
 let nearest=null,dist=5;
 for(const p of candidates){
  const d=Math.hypot(x-p.x,y-p.y);
  if(d>=dist)continue;
  nearest=p;dist=d;
 }
 // false means the tap hit a joint, null means open ground.
 if(nearest&&candidates.some(q=>q!==nearest&&Math.hypot(q.x-nearest.x,q.y-nearest.y)<=.001))return false;
 return nearest;
}
function selectAt(x,y){selectedRoadPort=null;const nearest=category!=='roads'&&ports.filter(p=>railLayer==="elevated"?KIT.pieces[town.rails.find(r=>r.uid===p.uid).piece].procedural:!KIT.pieces[town.rails.find(r=>r.uid===p.uid).piece].procedural).map(p=>({p,d:Math.hypot(x-p.x,y-p.y)})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<5){if(connectorMode){connectSelectedPorts(nearest.p);return true;}selectedPort=nearest.p.key;selected={kind:'rail',uid:nearest.p.uid};say('このはしに次の線路をつなぎます。');updateMarkers();ui();palette();return true}const road=category==='roads'&&!town.props.some(p=>STREET_ITEMS[p.type]&&Math.hypot(x-p.pose[0],y-p.pose[1])<1.6)&&roadEndAt(x,y);if(road){selectedRoadPort=road;selected=null;updateMarkers();ui();say('道路のはしを選びました。道路の種類を選んで、街をタップするとつながります。');return true}let hit=null,dist=Infinity;for(const p of category==="rails"?[]:visibleTownProps()){const d=Math.hypot(p.pose[0]-x,p.pose[1]-y);if(d<(STREET_ITEMS[p.type]?Math.max(10,...STREET_ITEMS[p.type]):10)&&d<dist){hit={kind:'prop',uid:p.uid};dist=d}}if(hit){selected=hit;const p=town.props.find(p=>p.uid===hit.uid);$('#height').value=String(p.scale);$('#tint').value=p.tint;say('選びました。次の場所をタップで移動できます。');updateMarkers();ui();return true}if(category==='rails'){const st=stationAtPoint(x,y);if(st){selectStation(st,'えき「'+st.name+'」を えらんだよ。');return true}}for(const it of town.rails.filter(it=>railLayer==="elevated"?KIT.pieces[it.piece].procedural:!KIT.pieces[it.piece].procedural))for(const r of KIT.pieces[it.piece].routes)for(let i=0,n=Math.max(20,Math.ceil(r.length/2));i<=n;i++){const p=sampleItem(it,r,i/n),d=Math.hypot(p[0]-x,p[1]-y);if(d<4&&d<dist){hit={kind:'rail',uid:it.uid};dist=d}}if(hit){selected=hit;say('線路を選びました。分岐は「分岐を切りかえ」で行き先を変えられます。');ui();palette();return true}return false}
function tapWorld(x,y){if(mode!=='build')return;if(typeof rideUI!=='undefined'&&rideUI.tap(x,y))return;if(town.land&&landUI?.tap(x,y))return;if(firstFieldRail){addRail(firstFieldRail,[Math.round(x/2)*2,Math.round(y/2)*2,0]);return;}if(placeSpots.length){placeSpots=[];updateMarkers();}if(stationTool){placeStationAt(x,y);return;}if(tool){if(town.props.length>=propLimit(town)){say('建物・道路・木は合計'+propLimit(town)+'個まで置けます。');return}const uid=Math.max(0,...town.props.map(p=>p.uid))+1,end=ROAD_TYPES.includes(tool)&&(selectedRoadPort||roadEndAt(x,y)),part=end?snapRoad(tool,end,uid):{uid,type:tool,pose:[Math.round(x/2)*2,Math.round(y/2)*2,(BUILDING_TYPES.includes(tool)||tool==='hall'||tool==='parking')?facingRoad(Math.round(x/2)*2,Math.round(y/2)*2,town.props):0],scale:Number($('#height').value)||1,tint:$('#tint').value};if(ROAD_TYPES.includes(tool)&&(end===false||visibleTownProps().some(p=>ROAD_TYPES.includes(p.type)&&Math.hypot(p.pose[0]-part.pose[0],p.pose[1]-part.pose[1])<.001))){selectedRoadPort=null;say('そこには道路があるよ。別の場所を選んでね。');return;}if(!fieldAllows({props:[part]}))return;remember();town.props.push(part);selected={kind:'prop',uid};changed('街に部品を置きました。');return}if(!selectAt(x,y)&&selected?.kind==='prop')applyProp(p=>{p.pose[0]=Math.round(x/2)*2;p.pose[1]=Math.round(y/2)*2;});}
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);
const canAdjustView=()=>mode!=='build'&&!paintDraft&&(camMode==='wheel-ride'||freeWalking()||onAirportFlight()||onShipDeck()||deckVisitActive()||adjustableMode(camMode==='heli-ride'?'helicopter':camMode));
function manualView(){if(rideAuto)setAutoCamera(false);if(autoCamera)setAutoCamera(false);}
function zoomView(factor){if(canAdjustView()){manualView();viewAdjustment=zoomAdjustment(viewAdjustment,factor);}else if(camMode==='orbit'||mode==='build'){if(mode==='build'){lastEditDrag=performance.now();orbitGoal=null;}orbit.distance=Math.max(12,Math.min(isIsland(town)||isSuspended(town)?5000:town.rides?.some(r=>r.points)||rideUI.drawing()?Math.max(24000,orbit.distance):1800,orbit.distance*factor));}}
function tapPaintedTrain(){
 const hit=ray.intersectObjects((paintTarget==='other'?oppositeRoot:trainRoot).children,true).find(({object,face})=>{
  const m=Array.isArray(object.material)?object.material[face?.materialIndex??0]:object.material;
  if(!m?.visible||m.userData.letteringOverlay)return false;
  for(let parent=object;parent;parent=parent.parent)if(!parent.visible)return false;
  return true;
 });
 if(!hit)return;
 const index=hitDecorationIndex(hit,paintDraft);
 if(index>=0){decorationEditor.select(index);return;}
 const material=Array.isArray(hit.object.material)?hit.object.material[hit.face?.materialIndex??0]:hit.object.material;
 const part=material?.name?.replace(/^Paint_/,'').replace(/\.\d+$/,'');
 if(part==='stripe'||part==='stripe2'){$('[data-paint-tab="pattern"]').click();return;}
 if(material?.userData.decorationSurface||Object.hasOwn(PAINT_PARTS,part)){
  const face=part==='face'&&!$('#paint-panel').classList.contains('fixed-livery');
  $(face?'[data-paint-tab="face"]':'[data-paint-tab="colors"]').click();
 }
}
const viewGestures=bindViewGestures(canvas,{
 onStart:e=>{
   lastCameraDrag=performance.now();manualView();
   if(mode!=='build'||!rideUI.drawing())return;
   const rect=canvas.getBoundingClientRect(),hit=new T.Vector3();
   function ground(p){
     ray.setFromCamera(new T.Vector2((p.clientX-rect.left)/rect.width*2-1,1-(p.clientY-rect.top)/rect.height*2),camera);
     return ray.ray.intersectPlane(plane,hit)?[hit.x,-hit.z]:null;
   }
   const point=ground(e);
   return point&&rideUI.grab(point,ground);
 },
 drag:(dx,dy)=>{if(shipInterior||freeWalking()){if(!shipInterior?.moving)activeWalker().look(dx,dy);return;}if(mode==='build'){lastEditDrag=performance.now();orbitGoal=null;const f=orbit.distance/Math.max(200,canvas.clientHeight);orbit.x-=dx*f;orbit.y+=dy*f;}else{
   const now=performance.now(),maxPixels=Math.min(40,now-lastCameraDrag)*.32;
   lastCameraDrag=now;
   const scale=Math.min(1,maxPixels/(Math.hypot(dx,dy)||1));dx*=scale;dy*=scale;
   if(camMode==='orbit'){orbit.yaw-=dx*.0022;orbit.pitch=Math.max(.13,Math.min(1.49,orbit.pitch+dy*.0018));}
   else if(canAdjustView()){manualView();viewAdjustment=dragAdjustment(viewAdjustment,dx*.45,dy*.45);}
 }},pinch:zoomView,wheel:zoomView,
 tap:e=>{if(shipInterior||freeWalking()){if(!destMenu.hidden){setDestMenu(false);return;}walkFloorTap(e);return;}if(!paintDraft&&mode!=='build')return;const rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);if(paintDraft){tapPaintedTrain();return;}if(ROAD_TYPES.includes(tool))orbitGoal=null;const hit=new T.Vector3(),railHit=!rideUI.drawing()&&!tool&&!landUI?.active&&!firstFieldRail?ray.intersectObjects([...markers.children,...railRoot.children],true)[0]:null;if(railHit)tapWorld(railHit.point.x,-railHit.point.z);else if(ray.ray.intersectPlane(plane,hit))tapWorld(hit.x,-hit.z);}
});
window.addEventListener('blur',viewGestures.cancel);
window.addEventListener('pagehide',viewGestures.cancel);
document.addEventListener('visibilitychange',()=>{if(document.hidden)viewGestures.cancel();});
$('#reset-view').onclick=()=>{viewGestures.cancel();viewAdjustment=neutralAdjustment();say('視点を標準の位置にもどしました。');};
canvas.addEventListener('keydown',e=>{if(freeWalking()&&walkKey(e,true))return;if(!canAdjustView())return;const steps={ArrowLeft:[14,0],ArrowRight:[-14,0],ArrowUp:[0,14],ArrowDown:[0,-14]};if(steps[e.key]){e.preventDefault();manualView();viewAdjustment=dragAdjustment(viewAdjustment,...steps[e.key]);}else if(e.key==='Home'){e.preventDefault();viewAdjustment=neutralAdjustment();}else if(['+','=','-'].includes(e.key)){e.preventDefault();zoomView(e.key==='-'?1.1:1/1.1);}});

function fit(){if(town.rides?.length){
 rideUI.exit();const ps=editPoints(),xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),u=Math.max(...ys);
 Object.assign(orbit,{x:(l+r)/2,y:(u+b)/2,distance:Math.max(150,1.5*(r-l)/camera.aspect,1.5*(u-b)),pitch:1.12,yaw:Math.PI/2});return;
}if(town.trip){setCamera('follow');return;}if(town.land&&!town.rails.length){Object.assign(orbit,{x:0,y:0,yaw:Math.PI/2,pitch:.85,distance:560});return;}if(isSuspended(town)){Object.assign(orbit,{x:1030,y:15,yaw:1.47,pitch:.89,distance:Math.max(1050,2100/Math.max(.5,camera.aspect))});return;}if(isIsland(town)){Object.assign(orbit,{x:300,y:180,yaw:1.52,pitch:1.06,distance:Math.max(1550,2700/Math.max(.48,camera.aspect))});return;}if(isTokyo(town)){orbit.x=45;orbit.y=-18;orbit.yaw=2.25;orbit.pitch=.67;orbit.distance=innerWidth<650?730:530;return;}if(isMountain(town)){orbit.x=-20;orbit.y=350;orbit.yaw=.9;orbit.pitch=.78;orbit.distance=innerWidth<600?1600:1250;return;}if(isIntercity(town)){const p=trainView(lastVisual,viewTrain===1)?.body||[200,0];orbit.x=p[0]<3000?100:5900;orbit.y=400;orbit.distance=p[0]<3000?750:1100;orbit.pitch=.88;return;}const ps=town.rails.flatMap(it=>KIT.pieces[it.piece].routes.flatMap(r=>[sampleItem(it,r,0),sampleItem(it,r,.5),sampleItem(it,r,1)]));if(!ps.length){orbit.x=0;orbit.y=0;orbit.distance=130;return}const xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]);orbit.x=(Math.min(...xs)+Math.max(...xs))/2;orbit.y=(Math.min(...ys)+Math.max(...ys))/2;const span=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));orbit.yaw=span>300?-1.1:-.55;orbit.distance=Math.max(110,span*(largeLayout&&innerWidth>=900?1.1:span>300?1.3:1.65));if(innerWidth<600)orbit.distance*=1.2}
function saveFile(data,name){const u=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}
async function readFile(input,validator){const f=input.files[0];if(!f)return null;try{const max=validator===validateReplay?96000000:24000000;if(f.size>max)throw Error(`${max/1000000}MB以下のファイルを選んでください。`);return validator(JSON.parse(await f.text()),KIT)}finally{input.value=''}}
// 駅で止まったまま（まだ一度も数えていない8秒の停車）で発車を押したときだけ、待ちを約3秒にする。
// ドアは開いてから閉まり、標準の発車チャイムも鳴る。自作の音がある電車は、メロディーを最後まで鳴らすため短くしない。
function quickDeparture(){
 adventureJourney.depart(townStore.active);
 if((town.land||townStore.active==='empty')&&town.rails.length)canvas.dispatchEvent(new Event('fielddeparture'));
 if(!(activeDistrict||isMountain(town)||(isIntercity(town)&&town.intercityStations===1)||freeStops.length))return;
 if(hasWorkshopSound(soundFor(town,false))||(hasSecondTrain()&&hasWorkshopSound(soundFor(town,true))))return;
 for(const s of isIntercity(town)?[trainState]:[trainState,oppositeState])if(s&&s.stationPhase==='dwell'&&s.dwell>=7.99){s.dwell=QUICK_DWELL;s.dwellDuration=QUICK_DWELL+.3;}
}
function townBlocked(){return crossingSaving||townSwitchBusy||townImportBusy||sceneReading||loadingModel||!!recording||recordStarting||!!replay||!!paintBaseTown||trafficSelecting||savingTrain;}
function townBlockReason(){if(townSwitchBusy||townImportBusy)return '街の切りかえ中です。しばらくお待ちください。';if(sceneReading||loadingModel||trafficSelecting)return '模型を読みこんでいます。読みこみが終わってから、もう一度街を選んでください。';if(recording||recordStarting)return '録画を終えてから街を選んでください。';if(replay)return '走行記録の再生を終えてから街を選んでください。';if(paintBaseTown||savingTrain)return '電車づくりを保存するか終えてから街を選んでください。';return ''; }
function presetTown(id){if(id.startsWith('field-'))return {format:'rail-town',version:4,land:createLand(id.slice(6)),rails:[],props:[],train:'original',formation:defaultFormation(2)};switch(id){case 'san-kai':{
  const t={format:'rail-town',version:3,trip:'san-kai-v1',tripService:'express',rails:[],props:[],train:'limited-classic',oppositeTrain:'original',formation:clone(town.formation||defaultFormation(3))};
  for(const key of Object.keys(town))if(/Design$|SoundProfile$/.test(key)||key==='soundProfile')t[key]=clone(town[key]);
  if((ferryTrip&&isMountain(town))||(ferryTrip&&isTokyo(town))){t.formation=defaultFormation(3);return t;}
  for(const [type,id] of [['train','trainId'],['oppositeTrain','oppositeTrainId']])if(town[type]&&!['suspended-monorail','monorail'].includes(town[type])){t[type]=town[type];if(town[id])t[id]=town[id];}
  return t;
 }case 'suspended':return {format:'rail-town',version:3,suspended:'shiomi-v1',train:'original',oppositeTrain:'original',formation:defaultFormation(2),rails:[],props:[]};case 'island':return {format:'rail-town',version:3,island:'yume-v1',train:'original',formation:defaultFormation(2),rails:[],props:[]};case 'tokyo':return {format:'rail-town',version:3,tokyo:'marunouchi-loop-v1',train:'rinkai',formation:defaultFormation(4),rails:[],props:[]};case 'mountain':return mountainTown();case 'district':return districtTown(KIT);case 'intercity':return intercityTown();case 'elevated':return elevatedTown(KIT);case 'large':return largeTown(KIT);case 'small':return defaultTown(KIT);case 'branch':return {format:'rail-town',version:3,rails:clone(KIT.presets.branch),props:[{uid:1,type:'shop',pose:[20,-24,0],scale:1,tint:'#ffffff'}],train:town.train,formation:defaultFormation(2)};case 'empty':return {format:'rail-town',version:3,rails:[],props:[],formation:defaultFormation(2),train:town.train};default:throw Error('まだ保存した街がありません。');}}
async function openTownChooser(tab='choose'){if(trial)return;try{if(replay&&!recording&&!recordStarting&&!loadingModel&&!sceneReading)await exitReplay();}catch(e){say(e.message||'街をもどせませんでした。');return;}$('#file-menu').hidden=true;$('#menu').setAttribute('aria-expanded','false');townChooser.open(tab);}
async function switchTown(id,edit=false,imported=null,starting=false,takeTrain=false){
 if(id===null){
  if(townSwitchBusy){sceneLoadTicket++;cancelTownPreparation?.();}
  return false;
 }
 if(townBlocked())return false;
 if(!imported&&id===townStore.active){if(edit)setMode('build');return true;}
 if(townStoreError||(!townWritable&&!townStore.temporary))throw Error(townStoreError||'以前の街のデータを保護しています。今の街をファイルに保存してください。');
 const previous=clone(town),oldHistory=history,oldFuture=future,ticket=++sceneLoadTicket;let changedScene=false,success=false,merged=null,libraryBefore;
 invalidateAutoRecord(true);setAutoCamera(false);townSwitchBusy=true;
 try{
 stopSceneAudio();trainState.playing=false;trainState.speed=0;intercityFleet?.stop();if(oppositeState){oppositeState.playing=false;oppositeState.speed=0;}finishJourney();ui();
  const temporary=()=>{townWritable=false;libraryWritable=false;libraryError='一時表示中です。編集した街はファイルに保存してください。';townStore={...townStore,temporary:true,slots:{...townStore.slots,[townStore.active]:previous}};};
  if(townStore.temporary)temporary();
  else try{
   if(localStorage.readOnly)throw localStorage.openError;
   townStore=await withStorageLock(()=>commitTownStore(localStorage,townStore,townStore.active,previous,s=>validateScene(s,KIT),{expectedLive:liveTownText}));liveTownText=townStore.live;
  }catch(error){if(imported||(!localStorage.readOnly&&!isQuotaError(error)))throw error;temporary();}
  let next;
  if(imported){if(!libraryWritable)throw Error(libraryError);libraryBefore=localStorage.getItem(LIBRARY_KEY);const latest=libraryBefore===null?trainLibrary:readLibrary(localStorage);merged=mergeRetainedScene(latest,imported,readPending(localStorage),{migrateLegacy:!imported.trainLibrary});next=merged.scene;}
  else {
    next=clone(townStore.slots[id]||presetTown(id));
    // 未使用の土地だけに列車1の姿と音を持ち込む。既存の街や保存庫は変更しない。
    if(takeTrain){
      if(townStore.temporary||townStore.slots[id]||!next.land||!selectableModel(next,town.train))throw Error('空いている土地を選んでね。');
      next.train=town.train;
      next[designField(next,false)]=clone(designFor(town));
      if(town.soundProfile)next.soundProfile=clone(town.soundProfile);
      if(town.trainId)next.trainId=town.trainId;
    }
  }
  if(ticket!==sceneLoadTicket)return false;
  next=validateScene(next,KIT);
  // A stalled import must not lock the old town after the chooser closes.
  // Never interrupt a storage transaction or abandon a partially rebuilt scene.
  const cancelled=new Promise(resolve=>{cancelTownPreparation=resolve;});
  try{
   await Promise.race([prepareScenery(next),cancelled]);
   if(ticket!==sceneLoadTicket)return false;
   if(!starting)await Promise.race([selectTownTraffic(next),cancelled]);
  }finally{cancelTownPreparation=null;}
  if(ticket!==sceneLoadTicket)throw Error('街の切りかえを取り消しました。元の街は保存されています。');
  town=next;changedScene=true;selected=null;selectedPort=null;selectedRoadPort=null;setMode('watch');setAutoCamera(false);changed('街を準備しています…');await Promise.all([loadTrain(town.train),trafficLoad]);
  if(ticket!==sceneLoadTicket)throw Error('街の切りかえを取り消しました。元の街は保存されています。');
  if(merged&&localStorage.getItem(LIBRARY_KEY)!==libraryBefore)throw Error('電車の保存庫が別の画面で変わりました。もう一度、街ファイルを読みこんでください。');
  try{if(!townStore.temporary){townStore=await withStorageLock(async()=>{if(merged&&localStorage.getItem(LIBRARY_KEY)!==libraryBefore)throw Error('保存庫は別の画面で変えられています。');
   let plan=null;if(merged){const pending=readPending(localStorage),usage=usageMemoryOnly?trainUsage:readUsage(localStorage);plan=planRetention(readCurrentLibrary(),merged.items,town,usage,pending);}
   const result=await commitTownStore(localStorage,townStore,id,plan?.scene||town,s=>validateScene(s,KIT),{expectedLive:liveTownText,...(plan?{libraryItems:plan.items,extraWrites:plan.extraWrites,expected:[[LIBRARY_KEY,libraryBefore]]}:{})});
   if(plan){merged.items=plan.items;town=plan.scene;trainUsage=plan.usage;}return result;
  });liveTownText=townStore.live;}}catch(error){if(imported||!isQuotaError(error))throw error;temporary();}
  if(townStore.temporary){townStore={...townStore,active:id,slots:{...townStore.slots,[id]:clone(town)}};$('#save-status').textContent=libraryError;}
  if(merged)trainLibrary=merged.items;
  if(isMountain(town)){trafficTime=0;mountainTrafficVehicle=MOUNTAIN_BUS_ID;}
  if(!townStore.temporary)rememberTown();history=[];future=[];fit();success=true;
 }catch(error){
  town=previous;history=oldHistory;future=oldFuture;
  try{if(changedScene){changed('元の街へもどしています…');await Promise.all([loadTrain(town.train),trafficLoad]);}else await selectTownTraffic(previous);}catch{say('元の街は保存されています。ページを開き直すと復帰できます。');}
  throw error;
 }finally{townSwitchBusy=false;ui();if(success){setMode(edit?'build':'watch');if(edit&&town.land&&lessonAvailable())requestAnimationFrame(openLesson);if(!edit)setCamera(isSuspended(town)?'front':(isIsland(town)||isMountain(town)||isIntercity(town))?'follow':isTokyo(town)?'front':activeDistrict?'station':'orbit');$('#file-menu').hidden=true;say(townStore.temporary?libraryError:'街を開きました。前の街は「街を選ぶ・つくる」からもどれます。');}}
 return true;
}
let cancelTownPreparation=null;
let replayStoreText=null;
const replayEpoch=createReplayEpoch();
setReplayCleanupGuard(localStorage,()=>replayStoreText);
onReplayCleanup(storage=>{if(storage!==localStorage)return;replayStoreText=null;replayEpoch.suppress();say('作品を守るため、自動の走行記録を整理しました。今の走行記録はファイルに保存できます。');});
function startJourney(){if(soundStationPreview)return;replayEpoch.start();journeyCapturing=true;journey={format:'rail-town-replay',version:2,scene:clone(town),frames:[{t:0,...clone(visualState())}]};captureElapsed=0;nextCapture=.1;ui();}
function finishJourney(){if(soundStationPreview)return;journeyCapturing=false;ui();}
$('#journey-start').onclick=async()=>{
 if(townBlocked()||journeyCapturing)return;
 const previous=journey;
 if(previous?.frames.length>1&&!await confirmTrainChange('今の画面の走行記録を、新しい記録に置きかえますか？必要な記録は先にファイル保存してください。'))return;
 if(townBlocked()||journeyCapturing||journey!==previous)return;
 startJourney();say('走行の記録を開始しました。終わったあと、必要ならファイルに保存してください。');
};
$('#journey-stop').onclick=()=>{finishJourney();say('走行の記録を終えました。ブラウザには自動保存しません。');};
$('#journey-delete').onclick=()=>$('#storage-open').click();
setupStoragePanel({
 read:()=>({...storageUsage(localStorage),raw:localStorage.getItem(REPLAY_KEY),canExport:!!journey&&journey.frames.length>1,canDelete:!!journey||localStorage.getItem(REPLAY_KEY)!==null}),
 blocked:()=>{if(journeyCapturing||townBlocked()||trainState.playing||trainState.speed>.1||intercityFleet?.visual().some(v=>v.speed>.1)){say('列車を止め、録画・再生・編集を終えてから保存データを確認してください。');return true;}return false;},
 exportReplay:()=>{if(journey?.frames.length>1)saveFile(journey,'わたしの街の走行.json');},
 erase:expected=>withStorageLock(async()=>{recoverStorage(localStorage);if(localStorage.getItem(REPLAY_KEY)!==expected)throw Error('走行記録が変わりました。閉じて、保存データをもう一度開いてください。');await commitStorage(localStorage,[[REPLAY_KEY,null]],{expected:[[REPLAY_KEY,expected]]});replayEpoch.suppress();replayStoreText=null;journey=null;captureElapsed=0;nextCapture=0;ui();})
});
async function enterReplay(data=journey){if(journeyCapturing){say('走行の記録を終えてから見返してください。');return;}if(townSwitchBusy||townImportBusy||sceneReading||loadingModel||paintBaseTown||recordStarting){say('準備が終わってから走行記録を開いてください。');return;}if(!data||data.frames.length<2)return;if(recording){say('録画を終えてから再生を始めてください。');return}const nextReplay=validateReplay(data,KIT);sceneReading=true;ui();try{const sceneTicket=++sceneLoadTicket;await prepareScenery(nextReplay.scene);await selectTownTraffic(nextReplay.scene);if(sceneTicket!==sceneLoadTicket)return;if(!liveBackup)liveBackup={town:clone(town),trainState:clone(trainState),oppositeState:clone(oppositeState),mountainControl:clone(mountainControl),trafficTime};replay=nextReplay;town=clone(replay.scene);trainState.playing=false;trainState.speed=0;rebuildTown();rebuildRails();updateRoute();await Promise.all([loadTrain(town.train),trafficLoad]);replayTime=0;replayPlaying=true;$('#exit-replay').hidden=false;$('#replay-controls').hidden=false;setMode('memories');ui();say('走行を再生中です。視点は自由に変えられます。')}finally{sceneReading=false;ui();}}
function exitReplay(){if(!replay)return;if(recording)stopRecord();town=liveBackup.town;trafficTime=liveBackup.trafficTime||0;const restoredPeer=liveBackup.oppositeState,restoredControl=liveBackup.mountainControl;const restored={...liveBackup.trainState,playing:false,speed:0};trainState={...restored};replay=null;liveBackup=null;replayPlaying=false;$('#exit-replay').hidden=true;$('#replay-controls').hidden=true;changed('自分の街にもどりました。');if((town.trip||isTokyo(town)||isIsland(town))&&restoredPeer){trainState=restored;oppositeState={...restoredPeer,playing:false,speed:0};}if(isSuspended(town)&&restoredPeer){trainState=restored;oppositeState={...restoredPeer,playing:false,speed:0};route=lineFor(trainState);oppositeRoute=lineFor(oppositeState);}if(isMountain(town)){trainState=restored;oppositeState=restoredPeer?{...restoredPeer,playing:false,speed:0}:initialMountainOpponent(oppositeCarLength);mountainControl=restoredControl||{owner:null,turn:1};route=mountainRoute(trainState);oppositeRoute=mountainRoute(oppositeState);}const savedTown=town;
 return Promise.all([loadTrain(town.train),trafficLoad]).then(result=>{
   if(town===savedTown&&twin&&restoredPeer&&!replay){trainState={...restored};oppositeState={...restoredPeer,playing:false,speed:0};}
   return result;
 });}
async function ensureAudio(waitForSamples=true){if(!audioContext){audioContext=new (window.AudioContext||window.webkitAudioContext)();audioGain=audioContext.createGain();audioGain.gain.value=0;const limiter=audioContext.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=10;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.2;audioGain.connect(limiter);trafficAmbience=createTrafficAmbience(audioContext,audioGain);limiter.connect(audioContext.destination);audioDestination=audioContext.createMediaStreamDestination();limiter.connect(audioDestination);void loadHornSample(audioContext,viewTrain===1?town.oppositeTrain:town.train).catch(()=>{});audioLoadPromise=loadTrainSamples(audioContext).then(({samples,failures})=>{soundscape=createTrainAudio(audioContext,audioGain,{samples,voices:4});canvas.dataset.audioSamples=String(soundscape.sampleCount);if(failures.length)say('一部の効果音を読みこめなかったため、合成音で再生します。');});}await audioContext.resume();if(waitForSamples)await audioLoadPromise;}
function setGameSound(on){
  audioEnabled=on;
  $('#sound').textContent=on?'音 ON':'音 OFF';
  $('#sound').setAttribute('aria-pressed',String(on));
  audioGain.gain.cancelScheduledValues(audioContext.currentTime);
  audioGain.gain.setTargetAtTime(on?.22:0,audioContext.currentTime,.025);
  if(!on){cabHorn.release();trafficAmbience?.reset();liftAudio?.reset();cablewayAudio?.reset();lakewayAudio?.reset();}
}
const cabHorn=bindHorn($('#cab-horn'),async()=>{
  const ready=ensureAudio(false);
  if(!audioEnabled&&audioContext)setGameSound(true);
  const type=viewTrain===1?town.oppositeTrain:town.train;
  const [,sample]=await Promise.all([ready,loadHornSample(audioContext,type).catch(()=>null)]);
  return ()=>startHorn(audioContext,audioGain,type,sample);
},()=>say('警笛の音声を開始できませんでした。'));
function updateTrainSound(){
  if(!soundscape||audioContext.state!=='running')return;
  const now=audioContext.currentTime,dt=now-lastAudioTime;if(dt<.045)return;lastAudioTime=now;
  const audible=(audioEnabled||!!soundStationPreview)&&!paintDraft&&!document.hidden&&mode!=='build'&&(!replay||replayPlaying)&&!loadingModel&&!townSwitchBusy;
  camera.updateMatrixWorld();const right=camera.matrixWorld.elements;
  if(audible&&audioEnabled&&!soundStationPreview){
    const islandMoving=islandRenderer&&(replay?replayPlaying:trainState.playing);
    trafficAmbience.update(camera.position,right,islandMoving?islandRenderer.emitters:null,
      trafficEnabled?traffic.frame:null,['left','right','front','panorama'].includes(camMode),
      islandMoving&&camMode==='airliner'?{seconds:90*flightSeconds/endOfFlight(flightTiming()),cabin:!exteriorFlight&&!shipCameraWeight()}:null);
    updateLiftAudio();updateCablewayAudio();updateLakewayAudio();
  }else{trafficAmbience.reset();liftAudio?.reset();cablewayAudio?.reset();lakewayAudio?.reset();}
  const guidewaySound=isIsland(town)?'monorail':isSuspended(town)?'suspended-monorail':null;
  const trains=[lastVisual,lastVisual?.opposite,...(lastVisual?.returnTrains||[])].filter(Boolean).map((v,i)=>{
    const cars=v.cars||[{body:v.body}],nearest=cars.reduce((best,c)=>{const d=Math.hypot(c.body[0]-camera.position.x,c.body[1]+camera.position.z,(c.body[3]||0)+2-camera.position.y);return !best||d<best.d?{d,p:c.body}:best;},null);
    const inside=i===viewTrain&&['left','right','front','panorama'].includes(camMode),dx=nearest.p[0]-camera.position.x,dz=-nearest.p[1]-camera.position.z;
    const service=v.service;
    const type=i%2?(town.oppositeTrain||town.train):town.train;
    const expressService=town.trip&&(i===0?town.tripService!=='local':town.tripService==='local');
    const limitedExpress=isLimitedExpress(type)||(type==='original'&&expressService);
    const quietCabin=inside&&limitedExpress;
    const doorAmount=type==='original'&&!expressService&&!guidewaySound?doorOpening(service,v.speed):0;
    return{doorAmount,soundProfile:soundFor(town,!!(i%2)),kind:guidewaySound??soundKind(type),limitedExpress,quietCabin,speed:v.speed,gain:trainSoundGain(nearest.d,inside)*(camMode==='airliner'&&!exteriorFlight?.07:1),distance:nearest.d,pan:inside?0:Math.max(-.9,Math.min(.9,(dx*right[0]+dz*right[2])/Math.max(12,nearest.d))),phase:service?.stationPhase,dwell:service?.dwell,playing:replay?replayPlaying:trainState.playing};
  });
  soundscape.update(trains,{time:now,dt:Math.min(.1,dt),audible,events:dt<.25});
  canvas.dataset.sound=JSON.stringify({time:now,renderDoor:doorOpening(lastVisual?.service,lastVisual?.speed),enabled:audioEnabled,state:audioContext.state,voices:trains.length,audible,sources:trains.map(t=>({kind:t.kind,quietCabin:t.quietCabin,speed:t.speed,gain:t.gain,distance:t.distance,phase:t.phase,dwell:t.dwell})),events:soundscape.stats,activeShots:soundscape.activeShots});
}
const crossingAudio=new Map();
let lastCrossingTone=null;
function stopCrossingAudio(row){
 const sound=crossingAudio.get(row);
 if(!sound)return;
 sound.gain.disconnect();
 crossingAudio.delete(row);
}
function stopSceneAudio(){
 trafficAmbience?.reset();liftAudio?.reset();cablewayAudio?.reset();lakewayAudio?.reset();
 cabHorn.release();
 soundscape?.reset();
 for(const row of crossingAudio.keys())stopCrossingAudio(row);
 lastCrossingTone=null;
}
function crossingPlayback(row,volume){
 let voice=crossingAudio.get(row);
 const now=audioContext.currentTime;
 if(voice?.index!==row.config.sound){
   stopCrossingAudio(row);
   const gain=audioContext.createGain();
   gain.connect(audioGain);
   voice={gain,index:row.config.sound,beat:0,next:now};
   crossingAudio.set(row,voice);
 }
 voice.gain.gain.value=volume;
 if(now<voice.next)return;
 const interval=strike(audioContext,voice.gain,voice.index,voice.beat++,.42);
 // Absorb frame lateness on the next beat without catching up after a pause.
 const base=voice.index>=FIRST_REAL_CROSSING_SOUND&&now-voice.next<interval/2?voice.next:now;
 voice.next=base+interval;
 lastCrossingTone=now;
}
function updateCrossingVisuals(v){
 const audible=audioEnabled&&audioContext?.state==='running'&&!document.hidden&&!paintDraft&&mode!=='build'&&!townSwitchBusy&&!loadingModel&&(!replay||replayPlaying);
 const observer=camera.position.toArray();
 const heard=new Set(),candidates=[];
 let active=false,volume=0;
 for(const row of gateRows){
   const recorded=v.gates?.find(g=>g.uid===row.uid);
   let frame=recorded||row;
   if(row.mountain&&(!row.timing||replay&&!recorded)){
     const mountain=summitCrossingState(v);
     frame=Object.assign(row,{angle:1-mountain.close,alarm:mountain.alarm,dir:mountain.dir});
   }
   row.model.update(frame.angle,frame.alarm,frame.dir||0,replay?replayTime:crossingFlashTime);
   if(!frame.alarm)continue;
   active=true;
   const gain=crossingAudibility(observer,[[row.x,row.height+2,-row.y]]);
   volume=Math.max(volume,gain);
   if(audible&&gain>.005)candidates.push({row,gain});
 }
 // Share a bounded mix across the three nearest audible crossings.
 const nearby=candidates.sort((a,b)=>b.gain-a.gain).slice(0,3);
 const mix=Math.max(1,nearby.reduce((total,item)=>total+item.gain,0));
 for(const {row,gain} of nearby){crossingPlayback(row,gain/mix);heard.add(row);}
 for(const row of crossingAudio.keys())if(!heard.has(row))stopCrossingAudio(row);
 $('#crossing-alert').hidden=!active;
 canvas.dataset.crossingAudio=JSON.stringify({active,audible:volume,enabled:audioEnabled,running:audioContext?.state==='running',lastTone:lastCrossingTone});
}
const types=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];const mime=window.MediaRecorder&&canvas.captureStream?types.find(t=>MediaRecorder.isTypeSupported(t)):null;$('#record').disabled=!mime;$('#record-support').textContent=mime?'録画した動画は、この下で再生・保存できます。':'このブラウザでは動画保存に対応していません。走行再生は利用できます。';
async function startRecord(withAuto=false){
 if(townSwitchBusy||townImportBusy||sceneReading||!mime||recording||recordStarting||loadingModel||paintDraft||trafficSelecting)return false;
 recordRequest={...recordRequest,cancelStart:false};const request={...recordRequest};
 recordStarting=true;$('#record').disabled=true;ui();if(mode==='build')setMode('watch');
 let stream=null;
 try{
  await ensureAudio();
  const decision=recordRequestResult(request,recordRequest);
  if(!decision.start||townSwitchBusy||townImportBusy||sceneReading||paintDraft||mode==='build')return false;
  stream=canvas.captureStream(30);
  if(audioDestination)for(const track of audioDestination.stream.getAudioTracks())stream.addTrack(track.clone());
  canvas.dataset.recordingAudio=String(stream.getAudioTracks().length);
  const chunks=[],recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000});
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onerror=()=>{say('録画に失敗しました。もう一度お試しください。');stopRecord()};
  recorder.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop());
   if(videoURL)URL.revokeObjectURL(videoURL);
   const blob=new Blob(chunks,{type:mime});
   if(blob.size){videoURL=URL.createObjectURL(blob);$('#video').src=videoURL;$('#video').hidden=false;$('#download-video').href=videoURL;$('#download-video').download='わたしの街の電車.'+(mime.includes('mp4')?'mp4':'webm');$('#download-video').hidden=false;$('#delete-video').hidden=false;say('動画ができました。「記録」から再生・保存できます。')}
   recording=null;$('#record').hidden=false;$('#stop-record').hidden=true;document.body.classList.remove('recording');ui();
  };
  recorder.start(1000);recording=recorder;recordStart=performance.now();
  if(withAuto&&decision.auto)setAutoCamera(true);
  document.body.classList.add('recording');$('#record').hidden=true;$('#stop-record').hidden=false;
  recordTimer=setTimeout(stopRecord,30000);ui();say('30秒の録画を開始しました。視点を切りかえながら録画できます。');return true;
 }catch(e){stream?.getTracks().forEach(t=>t.stop());say('録画を開始できませんでした。走行再生をご利用ください。');return false;}
 finally{recordStarting=false;$('#record').disabled=!mime;ui();}
}
$('#delete-video').onclick=async()=>{
 if(recording||recordStarting||!videoURL)return;const expected=videoURL;
 if(!await confirmTrainChange('この画面の動画を消しますか？ファイルに保存した動画は残ります。'))return;
 if(recording||recordStarting||videoURL!==expected)return;
 const video=$('#video');video.pause();video.removeAttribute('src');video.load();video.hidden=true;
 URL.revokeObjectURL(videoURL);videoURL=null;$('#download-video').removeAttribute('href');$('#download-video').hidden=true;$('#delete-video').hidden=true;$('#record-time').textContent='';say('この画面の動画を消しました。');
};
function stopRecord(){clearTimeout(recordTimer);recordTimer=null;if(recording?.state==='recording')recording.stop()}
function visualState(){const offsets=carParts.map(c=>({bogies:c.bogieOffsets,bodyAnchor:c.bodyAnchor})),cars=isMountain(town)?mountainPoses(trainState,carLength,offsets,isLocomotive(town.train)):isIntercity(town)&&intercityFleet?intercityFleet.mainCars(trainState,offsets,effectiveFormation(town)):trainPoses(route,trainState,effectiveFormation(town),carLength,offsets),lead=(isMountain(town)?mountainLead(cars,trainState):cars[0])||{body:[0,0,0],front:[0,0,0],back:[0,0,0]};const v={...(town.rides?.length?{rideTime:rideUI.time()}:{}),tripTime:town.trip?trainState.elapsed:undefined,islandFlightTime:isIsland(town)?simulationTime:undefined,mountainSignals:isMountain(town)?[0,1].map(i=>{const owner=mountainControl.owners?.[i];return owner==null?0:[trainState,oppositeState][owner].trip;}):undefined,mountainSignal:isMountain(town)?(mountainControl.owner==null?0:([trainState,oppositeState][mountainControl.owner].trip)):undefined,trafficTime,crossingTraffic:customTraffic?.crossings?.snapshot(),body:lead.body,front:lead.front,back:lead.back,cars,speed:trainState.speed,service:{mountain:isMountain(town),dir:trainState.dir,facing:isMountain(town)?trainState.facing:effectiveFormation(town).locomotiveDirection,stationPhase:trainState.stationPhase,dwell:trainState.dwell,dwellDuration:trainState.dwellDuration},gates:gateRows.filter(g=>!g.mountain||g.timing).map(g=>({uid:g.uid,angle:g.angle,alarm:g.alarm,dir:g.dir}))};if(hasSecondTrain()&&oppositeState){const offsets=oppositeParts.map(c=>({bogies:c.bogieOffsets,bodyAnchor:c.bodyAnchor})),cars=isMountain(town)?mountainPoses(oppositeState,oppositeCarLength,offsets,isLocomotive(town.oppositeTrain||town.train)):trainPoses(oppositeRoute,oppositeState,effectiveFormation(town,true),oppositeCarLength,offsets),lead=isMountain(town)?mountainLead(cars,oppositeState):cars[0];v.opposite={...lead,cars,speed:oppositeState.speed,service:{mountain:isMountain(town),dir:oppositeState.dir,facing:isMountain(town)?oppositeState.facing:effectiveFormation(town,true).locomotiveDirection,stationPhase:oppositeState.stationPhase,dwell:oppositeState.dwell,dwellDuration:oppositeState.dwellDuration}};}if(isIntercity(town)&&intercityFleet){const [local,...returns]=intercityFleet.visual(carParts.map(c=>({bogies:c.bogieOffsets,bodyAnchor:c.bodyAnchor})),oppositeParts.map(c=>({bogies:c.bogieOffsets,bodyAnchor:c.bodyAnchor})));v.opposite=local;v.returnTrains=returns;}return v;}
function mixService(a,b,t){return a?.stationPhase==='dwell'&&b?.stationPhase==='dwell'&&Number.isFinite(a.dwell)&&Number.isFinite(b.dwell)?{...a,dwell:a.dwell+(b.dwell-a.dwell)*t}:a;}
function mixAngle(a,b,t){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t}
function replayVisual(){const fs=replay.frames;let i=Math.max(0,Math.min(fs.length-2,Math.floor(replayTime*10)));while(i<fs.length-2&&fs[i+1].t<replayTime)i++;while(i>0&&fs[i].t>replayTime)i--;const a=fs[i],b=fs[i+1],t=Math.max(0,Math.min(1,(replayTime-a.t)/(b.t-a.t))),mixPose=(x,y)=>[x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,mixAngle(x[2],y[2],t),...((x.length===5||y.length===5)?[(x[3]||0)+((y[3]||0)-(x[3]||0))*t,(x[4]||0)+((y[4]||0)-(x[4]||0))*t]:[])];const v={rideTime:Number.isFinite(a.rideTime)&&Number.isFinite(b.rideTime)?a.rideTime+(b.rideTime-a.rideTime)*t:replayTime,tripTime:Number.isFinite(a.tripTime)&&Number.isFinite(b.tripTime)?a.tripTime+(b.tripTime-a.tripTime)*t:a.tripTime,islandFlightTime:Number.isFinite(a.islandFlightTime)&&Number.isFinite(b.islandFlightTime)?a.islandFlightTime+(b.islandFlightTime-a.islandFlightTime)*t:replayTime,mountainSignals:a.mountainSignals,mountainSignal:a.mountainSignal,trafficTime:Number.isFinite(a.trafficTime)&&Number.isFinite(b.trafficTime)?a.trafficTime+(b.trafficTime-a.trafficTime)*t:replayTime,speed:a.speed+(b.speed-a.speed)*t,gates:a.gates,crossingTraffic:a.crossingTraffic?.map((n,i)=>b.crossingTraffic?.length===a.crossingTraffic.length?n+(b.crossingTraffic[i]-n)*t:n),service:mixService(a.service,b.service,t)};for(const key of['body','front','back'])v[key]=mixPose(a[key],b[key]);if(Array.isArray(a.cars)&&Array.isArray(b.cars)&&a.cars.length===b.cars.length)v.cars=a.cars.map((c,n)=>({body:mixPose(c.body,b.cars[n].body),front:mixPose(c.front,b.cars[n].front),back:mixPose(c.back,b.cars[n].back),tail:c.tail}));if(a.opposite&&b.opposite&&a.opposite.cars.length===b.opposite.cars.length)v.opposite={service:mixService(a.opposite.service,b.opposite.service,t),speed:a.opposite.speed+(b.opposite.speed-a.opposite.speed)*t,cars:a.opposite.cars.map((c,n)=>({body:mixPose(c.body,b.opposite.cars[n].body),front:mixPose(c.front,b.opposite.cars[n].front),back:mixPose(c.back,b.opposite.cars[n].back),tail:c.tail}))};if(a.returnTrains&&b.returnTrains)v.returnTrains=a.returnTrains.map((r,k)=>({speed:r.speed+(b.returnTrains[k].speed-r.speed)*t,service:mixService(r.service,b.returnTrains[k].service,t),cars:r.cars.map((c,n)=>({body:mixPose(c.body,b.returnTrains[k].cars[n].body),front:mixPose(c.front,b.returnTrains[k].cars[n].front),back:mixPose(c.back,b.returnTrains[k].cars[n].back),tail:c.tail}))}));return v}
function placeCars(partsList,cars){for(let i=0;i<partsList.length;i++){const item=partsList[i],state=cars[i]||cars[0],turn=state.tail?Math.PI:0;item.setDestination?.(Math.cos(cars[0].body[2])>0);animateSteamMotion(item.motion,state.body);for(const [name,group] of Object.entries(item.parts)){const q=name==='body'?state.body:name==='bogieFront'?(state.front||state.body):(state.back||state.body),offset=name==='bogieFront'?item.bogieOffsets[0]:name==='bogieBack'?item.bogieOffsets[1]:0;const angle=q[2]+turn;const pitch=(q[4]||0)*(state.tail?-1:1);group.rotation.set(0,angle,pitch,'YXZ');group.position.set(q[0]-offset*Math.cos(angle)*Math.cos(pitch),(q[3]||0)-offset*Math.sin(pitch),-q[1]+offset*Math.sin(angle)*Math.cos(pitch));}}
  partsList[0]?.updateGangway?.();
}
function tripDoorSide(lane){
 return car=>({side:Math.abs(tripStation(car.body[1]).m-car.body[1])>35?0:lane*Math.sign(Math.sin(car.body[2]))*(car.tail?-1:1)});
}
function applyVisual(v){lastVisual=v;const freightView=(viewTrain===1?town.oppositeTrain:town.train)==='freight';const platformLabel=freightView?'ホームから見る':'ホームのドア';$('#station-doors-view span').textContent=platformLabel;if(camMode==='station-doors')$('#view-name').textContent=platformLabel;const canViewOther=hasSecondTrain()&&!!v.opposite?.cars?.length;$("#view-train").hidden=!canViewOther||onAirportFlight()||onShipDeck();if(!canViewOther&&viewTrain===1){viewTrain=0;$("#view-train").value="0";scenicLook=null;autoElapsed=0;autoPhase=null;}traffic.update(Number.isFinite(v.trafficTime)?v.trafficTime:trafficTime,suspendedFleet?suspendedFleet.suspendedRoadFrame(v.trafficTime??trafficTime):trafficEnabled?roadFrame(v.trafficTime??trafficTime,v.crossingTraffic):null);const {body}=v;const cars=v.cars||[{body,front:v.front,back:v.back,tail:false}];placeCars(carParts,cars);animateDoors(carParts,cars,v,(town.trip||isStationLoop(town)||isMountain(town)||activeDistrict||town.intercityStations===1||freeStops.length>0)&&!paintDraft,town.trip?tripDoorSide(-1):isSuspended(town)?suspendedPlatform(body):isStationLoop(town)?(-body[1]-5.3*Math.cos(body[2])):isMountain(town)?mountainPlatformCenter(v):town.intercityStations===1?platformZ(v.body):freeStops.length?freeDoorPlatform(v):5);if(freeStops.length){const plat=freeDoorPlatform(v);canvas.dataset.freeStation=JSON.stringify({door:doorOpening(v.service,v.speed),sides:cars.map(c=>typeof plat==='function'?plat(c).side:0),phase:v.service?.stationPhase??null,dwell:v.service?.dwell??null,at:freeStationOf(cars,freeStopGeometries)?.name||null,stops:freeStops.map(x=>x.name),camera:camMode});}else if(canvas.dataset.freeStation)delete canvas.dataset.freeStation;if(hasSecondTrain()&&v.opposite){placeCars(oppositeParts,v.opposite.cars);animateDoors(oppositeParts,v.opposite.cars,v.opposite,!paintDraft,town.trip?tripDoorSide(1):isSuspended(town)?suspendedPlatform(v.opposite.cars[0].body):(isIsland(town)||isTokyo(town))?(-v.opposite.cars[0].body[1]-(isIsland(town)?4.55:6.1)*Math.cos(v.opposite.cars[0].body[2])):isMountain(town)?mountainPlatformCenter(v.opposite):town.intercityStations===1?platformZ(v.opposite.cars[0].body):twin?freeDoorPlatform(v.opposite,twin.platforms):5);}for(let i=0;i<returnModels.length;i++){const m=returnModels[i],r=v.returnTrains?.[i];m.root.visible=!!r&&!paintDraft&&isIntercity(town);if(r){placeCars(m.cars,r.cars);animateDoors(m.cars,r.cars,r,town.intercityStations===1&&!paintDraft,platformZ(r.cars[0].body));}}oppositeRoot.visible=hasSecondTrain()&&!!v.opposite&&(!paintDraft||paintTarget==="other");const inside=['left','right','front'].includes(camMode)&&mode!=='build',viewType=viewTrain===1?town.oppositeTrain:town.train;if(inside&&hideViewedTrain(viewType,camMode)&&viewTrain===1)oppositeRoot.visible=false;trainRoot.visible=!(inside&&hideViewedTrain(viewType,camMode)&&viewTrain===0)&&route?.length>0&&(!paintDraft||paintTarget==="main");
  updateCrossingVisuals(v);
}
function prepareCameraObstacles(){
 directorObstacles=isIntercity(town)?countryObstacles(town.intercityStations===1):[];
 if(localUrbanAnchor?.userData.obstacles)directorObstacles.push(...localUrbanAnchor.userData.obstacles);
 if(isIntercity(town)&&town.intercityStations===1)for(const x of[300,5700])for(const z of[-4.5,13.5]){
  directorObstacles.push({min:[x-122,13.04,z-2.9],max:[x+122,13.26,z+2.9]});
  directorObstacles.push({min:[x-17,12.4,z-1.5],max:[x+17,12.6,z+1.5]});
 }
 if(activeDistrict){directorObstacles.push({min:[121,4.24,2.1],max:[299,4.46,7.9]},{min:[205,7.5,-23],max:[215,11.35,13]});}
 for(const prop of town.props){const spec=buildingSpecs[prop.type]||(prop.type==='lamp'?{w:1.4,d:1.4,h:5}:null)||(prop.type==='tree'?{w:6,d:6,h:13}:null);if(!spec)continue;const angle=prop.pose[2],scale=prop.scale||1,w=(Math.abs(Math.cos(angle))*spec.w+Math.abs(Math.sin(angle))*spec.d)*scale/2,d=(Math.abs(Math.sin(angle))*spec.w+Math.abs(Math.cos(angle))*spec.d)*scale/2;
  directorObstacles.push({min:[prop.pose[0]-w,-.5,-prop.pose[1]-d],max:[prop.pose[0]+w,(templates.get(prop.type)?.height||spec.h||spec.hInput)*scale,-prop.pose[1]+d]});}
}
function measureCameraViewport(){
 const rect=canvas.getBoundingClientRect(),blocked=[];
 for(const el of $$('.scene-label,#stats,#service-info,#crossing-alert,#toast,.zoom,.floating-panel,#file-menu')){if(el.hidden||getComputedStyle(el).display==='none')continue;const r=el.getBoundingClientRect();blocked.push({left:r.left-rect.left-3,right:r.right-rect.left+3,top:r.top-rect.top-3,bottom:r.bottom-rect.top+3});}
 directorViewport=safeViewport(rect.width,rect.height,blocked);return rect.width+'x'+rect.height;
}
function cameraDirectorTelemetry(){const sorted=[...cameraWorkSamples].sort((a,b)=>a-b);return{shotId:director.shotId,reason:director.reason,held:director.held,simulationTime,time:director.time,traversalId:director.traversalId,section:director.section,used:director.used,anchor:director.candidate?.anchor||null,axis:director.candidate?.axis??null,metrics:director.candidate?.metrics||null,subject:director.candidate?.subject||null,rejected:director.rejected,safeArea:directorViewport?.safe,cut:director.cut,history:director.history,cpuP95:sorted[Math.floor(sorted.length*.95)]??null};}
function cameraCandidateNeeds(state,orientationChanged,freshPlan=false){
 const used=freshPlan?[]:state.used,active=state.candidate;
 return{hero:!used.includes('hero')||(orientationChanged&&active?.id==='hero'),pass:!used.includes('pass')||(orientationChanged&&active?.id==='pass'),landscape:!used.includes('landscape')||!!state.pending||(orientationChanged&&!!active?.subject)};
}
function updateAutoCamera(){
 if(onAirportFlight()||onShipDeck())return;
 if(!autoCamera)return;
 const workStart=performance.now();
 const v=movingView(trainView(lastVisual,viewTrain===1)),valid=!!v?.cars?.length&&v.cars.every(c=>c.body?.every(Number.isFinite)),time=replay?replayTime:simulationTime;
 if(!valid){director=stepDirector(director,{enabled:true,time,trainId:viewTrain,direction:1,routeId:townStore.active,epoch:directorEpoch,visualAvailable:false});directorPose=null;if(camMode!=='front')setCamera('front',true);return;}
 if(town.trip||isIsland(town)||isTokyo(town)||isSuspended(town)){
  const island=isIsland(town),tokyo=isTokyo(town);
  const tripKind=viewTrain===1?(town.tripService==='local'?'express':'local'):(town.tripService||'express');
  const shot=town.trip?tripTourShot(v,camera.aspect,tripKind):island?islandTourShot(v,camera.aspect):tokyo?tokyoTourShot(v,camera.aspect):suspendedShot(v,camera.aspect);
  if(director.shotId!==shot.id||director.mode!==shot.mode||directorCut<0){
   director={...director,shotId:shot.id,mode:shot.mode,landmark:shot.landmark,reason:town.trip?'trip-location':island?'island-location':tokyo?'tokyo-location':'suspended-location',cut:director.cut+1};
   directorCut=director.cut;autoRenderedPose=null;setCamera(shot.mode,true);applyVisual(lastVisual);
   if(shot.label)$('#view-name').textContent=shot.label;
  }
  directorPose=shot.pose;
  return;
 }
 if(isMountain(town)){
  const selected=trainView(lastVisual,viewTrain===1),next=stepMountainDirector(director,{v:{...v,service:selected.service},time,identity:'mountain/'+viewTrain+'/'+directorEpoch+'/'+(replay?'replay':'live'),aspect:camera.aspect,carLength:viewTrain===1?oppositeCarLength:carLength,traffic:mountainRoadFrame(lastVisual.trafficTime??trafficTime),cableTime:cableCarClock(),ropewayTime:ropewayClock(),loading:loadingModel||townSwitchBusy||townImportBusy||sceneReading});
  director=next;directorPose=next.pose||null;
  if(director.cut!==directorCut){directorCut=director.cut;directorFollow=null;autoRenderedPose=null;setCamera(director.mode,true);applyVisual(lastVisual);}
  return;
 }
 const intercity=isIntercity(town),countrySafe=intercity&&countryAvailable(v),g=countryGeometry(v),type=viewTrain===1?(town.oppositeTrain||town.train):town.train,maxSpeed=intercity?intercityTrainSpeed(type):15,profile=CONSIST?.trains?.[type]?.paintProfile||{},length=viewTrain===1?oppositeCarLength:carLength;
 const selected=trainView(lastVisual,viewTrain===1),routeId=townStore.active+'/'+(replay?'replay':'live'),occupied=intercity&&v.cars.some(c=>c.body[0]>1450&&c.body[0]<4550&&Math.abs(Math.sin(c.body[2]))<.01),stationVisible=(isMountain(town)&&selected.service?.stationPhase==='dwell')||(activeDistrict&&v.cars.some(c=>Math.abs(c.body[1])<16&&c.body[0]>75&&c.body[0]<345))||(town.intercityStations===1&&v.cars.some(c=>stationAt(c.body)))||(freeStops.length>0&&!!freeStationOf(v.cars,freeStopGeometries));
 const localTown=!intercity&&!isStationLoop(town)&&!isMountain(town);
 const freshPlan=director.identity!==[viewTrain,selected.service?.dir||g.dir,routeId].join('/')||director.epoch!==directorEpoch||(occupied&&!director.occupied);
 const orientation=canvas.clientWidth+'x'+canvas.clientHeight,orientationChanged=director.orientation!==null&&director.orientation!==orientation,shouldEvaluate=time-directorCandidateTime>=.2||!directorCandidates||orientationChanged||freshPlan;
 if(shouldEvaluate){
  if(!directorCandidates)prepareCameraObstacles();
  directorViewportKey=measureCameraViewport();directorCandidateTime=time;
  const options={viewport:directorViewport,carLength:length,carHeight:type==='tram'?3.1:3.3,maxSpeed,profile,tram:type==='tram',phase:lightingPhase,obstacles:directorObstacles,reducedMotion:reducedCameraMotion.matches,locomotive:isLocomotive(type),atStation:activeDistrict?v.cars.some(c=>Math.abs(c.body[1])<24&&c.body[0]>90&&c.body[0]<330):!!stationAt(v.body)};
  const needs=cameraCandidateNeeds(director,orientationChanged,freshPlan),active=director.candidate,reframePass=!freshPlan&&orientationChanged&&active?.id==='pass';
  const hero=countrySafe&&needs.hero?heroCandidate(v,options):{},pass=countrySafe&&needs.pass?passCandidate(v,reframePass?{...options,anchorAxis:active.axis,reframe:active}:options):{},land=countrySafe&&needs.landscape?landscapeCandidates(v,options):{candidates:[],rejected:[]},departure=!countrySafe&&(!intercity||stationVisible||(orientationChanged&&active?.localPosition))?serviceExteriorCandidate(v,options):null;
  directorCandidates={localWindow:localTown?localSceneryWindow(v.body,town.props):null,hero:hero.id?{...hero,minimum:reducedCameraMotion.matches?8:5,duration:reducedCameraMotion.matches?8:5}:null,pass:pass.id?pass:null,departure:departure?.id?departure:null,landscapes:land.candidates,rejected:[hero.rejected,pass.rejected,departure?.rejected,...land.rejected].filter(Boolean),options};
 }
 const options={...directorCandidates.options,phase:lightingPhase},active=director.candidate;
 let reframed=null;
 if(orientationChanged&&active){
  if(active.id==='hero')reframed=directorCandidates.hero;
  else if(active.id==='pass')reframed=directorCandidates.pass;
  else if(active.subject)reframed=directorCandidates.landscapes.find(c=>c.id===active.id)||null;
  else if(active.localPosition)reframed=directorCandidates.departure?{...directorCandidates.departure,id:active.id}:null;
 }
 const safeOptions=loadingModel&&autoRenderedPose?{...options,poseOverride:autoRenderedPose}:options;
 const checked=orientationChanged?(reframed||null):active,exterior=checked?.id==='hero'||checked?.id==='pass',activeUnsafe=!!checked&&(exterior?!countryShotSafe(v,checked,safeOptions):checked.subject?!landscapeSafe(v,checked,safeOptions):checked.localPosition?!serviceExteriorSafe(v,checked,safeOptions):false);
 const cross=activeDistrict?pedestrianCrossingView(v,length):null;
 const straight=v.cars.some(c=>c.body[1]>270&&c.body[1]<301&&Math.abs(Math.cos(c.body[2]))>.9),front=g.dir*(v.cars[0].body[0]-185)+length/2,rear=g.dir*(v.cars.at(-1).body[0]-185)-length/2;
 const next=stepDirector(director,{enabled:true,time,trainId:viewTrain,direction:selected.service?.dir||g.dir,routeId,epoch:directorEpoch,orientation,visualAvailable:true,running:replay?replayPlaying:trainState.playing,loading:loadingModel||townSwitchBusy||townImportBusy||sceneReading,speed:v.speed,intercity,localTown,localShort:localTown&&!!route&&!route.closed&&route.length<120,locked:intercity&&intercityZone(v.body).locked,countrySafe,occupied,section:g.z>-400?'outbound':'inbound',exterior,activeUnsafe,reframed,stationVisible,servicePhase:selected.service?.stationPhase,doorClosing:selected.service?.stationPhase==='dwell'&&selected.service.dwell<2.5, crossingActive:!!cross&&straight&&front>=-105&&rear<6&&cross.phase!=='idle',crossingComplete:!straight||rear>=6,passComplete:active?.id==='pass'&&countryExtent(v,length).rear>=active.axis,remaining:countrySafe?countryRemaining(v,maxSpeed,length):0,...directorCandidates,reducedMotion:reducedCameraMotion.matches});
 director=next;
 if(director.cut!==directorCut){directorCut=director.cut;directorFollow=null;autoRenderedPose=null;setCamera(director.mode||'front',true);applyVisual(lastVisual);}
 const candidate=director.candidate;
 directorPose=candidate?.id==='hero'||candidate?.id==='pass'?countryShotPose(v,candidate):candidate?.subject?landscapePose(v,candidate,profile):candidate?.localPosition?serviceExteriorPose(v,candidate):null;
 if(directorPose){
  if(!directorFollow)directorFollow={position:[...directorPose.position],target:[...directorPose.target]};
  else{const amount=1-Math.exp(-Math.min(.1,cameraFrameDelta)*10);for(const key of['position','target'])directorFollow[key]=directorFollow[key].map((x,i)=>x+(directorPose[key][i]-x)*amount);}
  directorPose={...directorPose,position:directorFollow.position,target:directorFollow.target};
 }
 cameraWorkSamples.push(performance.now()-workStart);if(cameraWorkSamples.length>600)cameraWorkSamples.shift();
}
function stationDoorCameraPose(){
 if(freeStops.length){const peer=!!twin&&viewTrain===1,visual=trainView(lastVisual,peer),g=freeStationOf(visual?.cars,peer?twin.platforms:freeStopGeometries);
  // ドアに寄るのは止まっている間だけ。走り出したら駅全体の構図へ戻す（ホームの外の線路の上にカメラが出ないように）。
  if(g&&visual?.service?.stationPhase==='dwell'&&Math.abs(visual.speed||0)<.01){measureCameraViewport();// ホームの中心に近い車両から選ぶ（長い編成で、ホームのはしのドアに寄らないように）。
   const sets=(peer?oppositeParts:carParts).map(c=>c.doorTargets||[]),order=visual.cars.map((c,i)=>[Math.abs(toLocal(g,c.body[0],c.body[1])[0]),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
   const shot=mountainDoorShot({...visual,cars:order.map(i=>visual.cars[i])},order.map(i=>sets[i]||[]),{platform:car=>freeDoorSide(car,g),viewport:directorViewport});if(shot)return shot;}return freeStationView(freeViewStation(visual),camera.aspect<1);}
 if(isMountain(town)){const other=viewTrain===1,visual=trainView(lastVisual,other);measureCameraViewport();return mountainDoorShot(visual,(other?oppositeParts:carParts).map(c=>c.doorTargets||[]),{platform:mountainPlatformCenter(visual),viewport:directorViewport});}
 const other=viewTrain===1,visual=trainView(lastVisual,other),type=other?(town.oppositeTrain||town.train):town.train,elevated=town.intercityStations===1,centerX=elevated?STATIONS.reduce((a,b)=>Math.abs(a.x-visual.body[0])<Math.abs(b.x-visual.body[0])?a:b).x:210,platform=elevated?platformZ(visual.body):5,sets=(other?oppositeParts:carParts).map(c=>c.doorTargets||[]);
 const key=[loadTicket,viewTrain,type,centerX,visual.service?.dir,visual.service?.facing].join('/'),orientation=canvas.clientWidth+'x'+canvas.clientHeight,body=visual.body.join(','),overlays=$$('.floating-panel,#file-menu').filter(el=>!el.hidden).map(el=>el.id+':'+el.offsetWidth+':'+el.offsetHeight).join('/');
 if(stationDoorCache?.key===key&&stationDoorCache.orientation===orientation&&stationDoorCache.body===body&&stationDoorCache.overlays===overlays)return stationDoorCache.shot;
 measureCameraViewport();const selection=stationDoorCache?.key===key?stationDoorCache.shot?.selection:null,shot=platformDoorShot(visual,sets,{centerX,platform,elevated,steam:type==='steam',viewport:directorViewport,selection});
 stationDoorCache={key,orientation,body,overlays,shot};canvas.dataset.doorCamera=JSON.stringify({source:'prepared-door-leaves',type,train:viewTrain+1,selection:shot?.selection||null,angle:shot?.angle||null,position:shot?.position||null,target:shot?.target||null,door:shot?.door||null,fov:shot?.fov||null,geometryDoors:sets.map(s=>s.length)});return shot;
}
const limitedCabProfiles={
 monorail:{cabX:6.38,cabHeight:2.52},'suspended-monorail':{cabX:6.22,cabHeight:2.54},
 'limited-classic':{cabX:8.55,cabHeight:2.68},'limited-stream':{cabX:7.15,cabHeight:2.55},'limited-panorama':{cabX:5.95,cabHeight:4.03}
};
// Aim from behind the aircraft towards the silhouette. The same shot goes from a
// mast above a strip of windows to aircraft, streets and a tower on the deck.
function shipCameraWeight(){
  if(!onAirportFlight()||returnFlight||manualShipView||!islandRenderer?.shipVisible)return 0;
  const timing=flightTiming();
  const entrance=T.MathUtils.smoothstep(flightSeconds,timing.offerStart-4,timing.offerStart-.6);
  if(flightDecision!=='island')return entrance;
  return entrance*(1-T.MathUtils.smoothstep(flightSeconds,choiceSeconds,choiceSeconds+2.2));
}
function shipRevealShot(pose){
  const center=new T.Vector3(pose.x,pose.y,pose.z);
  const focus=shipPoint(-125,voyageModule.shipDeckHeight,-90);
  const distance=Math.hypot(center.x-focus.x,center.z-focus.z);
  const toward=focus.clone().sub(center).setY(0).normalize();
  const side=new T.Vector3(toward.z,0,-toward.x);
  const plane=flightKind()==='plane';
  const trailing=plane?44:18,portrait=camera.aspect<1?1.45:1;
  const pos=center.clone().addScaledVector(toward,-trailing*portrait).addScaledVector(side,(plane?9:4)*portrait);
  pos.y+=plane?12:6;
  focus.y+=Math.min(120,30+distance*.024);
  const heading=focus.sub(pos).normalize();
  const target=pos.clone().addScaledVector(heading,100);
  const fov=plane?(camera.aspect<1?60:49):(camera.aspect<1?62:52);
  return {pos,target,fov};
}
// The front-seat passenger can look out a side window while their eye stays on board.
function heliSeatShot(pose){
  const turn=new T.Euler(pose.bank,pose.yaw,0,'YZX');
  const rear=flightShot==='cabin',seat=seatFrame('heli',flightShot,camera.aspect);
  const pos=new T.Vector3(...seat.eye).applyEuler(turn).add(new T.Vector3(pose.x,pose.y,pose.z));
  const cos=Math.cos(pose.yaw),sin=Math.sin(pose.yaw);
  let yaw=0,pitch=seat.pitch;
  if(!rear&&!returnFlight&&flightDecision!=='ship'){
    // Follow the rail a little ahead of the aircraft, keeping the horizon in sight.
    const x=pos.x+cos*152,z=pos.z-sin*152,cx=T.MathUtils.clamp(x,-760,1360);
    const dx=x-cx,dz=z+185,len=Math.max(1,Math.hypot(dx,dz));
    const rx=cx+245*dx/len-pos.x,rz=-185+245*dz/len-pos.z;
    const glance=T.MathUtils.smoothstep(flightSeconds,4,12)*(1-T.MathUtils.smoothstep(flightSeconds,108,117));
    yaw=T.MathUtils.clamp(Math.atan2(rx*sin+rz*cos,rx*cos-rz*sin),-.73,.73)*glance*(camera.aspect<1?.20:.90);
    pitch=T.MathUtils.lerp(pitch,T.MathUtils.clamp(Math.atan2(14-pos.y,Math.hypot(rx,rz)),-.33,-.20),glance);
  }
  const guide=rear?0:shipCameraWeight();
  if(guide){
    const tower=shipPoint(-125,voyageModule.shipDeckHeight,-90);
    const dx=tower.x-pos.x,dz=tower.z-pos.z;
    const bearing=Math.atan2(dx*sin+dz*cos,dx*cos-dz*sin);
    const gaze=guide*(1-T.MathUtils.smoothstep(flightSeconds,127,139));
    yaw=T.MathUtils.lerp(yaw,T.MathUtils.clamp(bearing,-1.7,1.7),gaze);
    pitch=T.MathUtils.lerp(pitch,Math.atan2(voyageModule.shipDeckHeight+76-pos.y,Math.hypot(dx,dz)),gaze);
  }
  if(flightShot==='left')yaw=-Math.PI/2;
  if(flightShot==='right')yaw=Math.PI/2;
  const limit=rear?1.35:1.74;
  cabinYaw=T.MathUtils.clamp(yaw+viewAdjustment.yaw,-limit,limit);
  cabinPitch=T.MathUtils.clamp(pitch+viewAdjustment.pitch,-.78,.58);
  const heading=cabinYaw-pose.yaw;
  const dir=new T.Vector3(Math.cos(heading)*Math.cos(cabinPitch),Math.sin(cabinPitch),Math.sin(heading)*Math.cos(cabinPitch));
  return {pos,target:pos.clone().addScaledVector(dir,80),fov:T.MathUtils.clamp(seat.fov*viewAdjustment.zoom,44,86)};
}
// 見晴らし駅に止まっている間だけ「のりかえる」を出す。ケーブルカーの視点では「もどる」になる。
let lakeCruise=null,cruiseOpening=false,shipCruiseReturn=false;
let cruiseBerthFactory=null,recoveredCruise=null;
const cruiseStartButton=$('#lake-cruise-start'),cruiseReturnButton=$('#deck-cruise-return');
function syncCruiseEntry(){
  const owner=shipCruiseReturn?islandRenderer?.shipRoot:null;
  if(recoveredCruise&&recoveredCruise.owner!==owner){
    recoveredCruise.dispose();recoveredCruise=null;
  }
  if(!recoveredCruise&&owner&&cruiseBerthFactory)recoveredCruise=cruiseBerthFactory(owner);
  cruiseStartButton.hidden=!(isMountain(town)&&camMode==='lakeway-ride'&&lakewayStop==='湖'&&!replay&&!journeyCapturing);
  const boardingLabel=shipCruiseReturn?'遊覧船で山へ戻る':'遊覧船で山の湖へ';
  if(cruiseReturnButton.textContent!==boardingLabel)cruiseReturnButton.textContent=boardingLabel;
  cruiseReturnButton.hidden=!(onShipDeck()&&!bridgeView&&!shipInterior&&!journeyCapturing&&!recording&&!recordStarting&&islandRenderer?.visit?.phase==='hub'&&!freeWalking()&&!replay);
}
function closeLakeCruise(message){
  lakeCruise?.dispose();lakeCruise=null;
  document.body.classList.remove('lake-cruise-active');
  if(typeof message==='string')say(message,true);
}
async function openLakeCruise(reverse=false){
  if(cruiseOpening||lakeCruise||townBlocked()||journeyCapturing)return;
  cruiseOpening=true;
  const seconds=simulationTime;
  const embarkAtLake=lakewayStop==='湖';
  try{
    const {createLakeCruise}=await import('./lake-cruise.mjs?v=night-lod-2');
    if(reverse){
      const deckOwner=islandRenderer;
      await Promise.all([import('./lake-cruise-sea.mjs?v=night-lod-2'),import('./lakeway-renderer.mjs?v=lakeway-3'),import('./lakeway-camera.mjs?v=lakeway-1'),import('./lakeway-terrain.mjs?v=lakeway-3'),prepareScenery(presetTown('mountain'))]);
      if(deckOwner!==islandRenderer||!onShipDeck()||freeWalking()||shipInterior||islandRenderer?.visit?.phase!=='hub'||journeyCapturing||!await switchTown('mountain'))return;
      shipCruiseReturn=false;
      setCamera('lakeway-ride');ensureLakeway();await lakewayLoading;
    }
    if(!isMountain(town)||camMode!=='lakeway-ride'||!lakeway||(!reverse&&!embarkAtLake))return;
    const owner=mountainRenderer;
    lakeCruise=createLakeCruise({root:lakeway.world.root,panel:$('#lake-cruise-panel'),canvas,
      reverse,seaTime:seconds,
      onExit:message=>{
        closeLakeCruise(message);
        if(mountainRenderer!==owner)return;
        lakewayCabin=lakeway.cam.lakewayRideCabin(lakewayClock(),'湖').cabin;
        transferWatch=null;lakewayActive=true;
      },
      async onEnter(seaSeconds){
        const [,berth]=await Promise.all([loadVoyage(),import('./lake-cruise-sea.mjs?v=night-lod-2')]);
        cruiseBerthFactory=berth.mountRecoveredCruise;
        if(!await switchTown('island'))throw Error('未来島を開けませんでした。');
        simulationTime=seaSeconds;
        islandRenderer.prepareShip();
        shipFrame=voyageModule.shipPose(simulationTime);shipCruiseReturn=true;
        enterShipDeck();deckArrival='heli';
        closeLakeCruise();
      },
    });
    document.body.classList.add('lake-cruise-active');
  }catch(error){console.error(error);say('遊覧船を準備できませんでした。もう一度お試しください。',true);}
  finally{cruiseOpening=false;}
}
cruiseStartButton.onclick=()=>openLakeCruise();
cruiseReturnButton.onclick=()=>openLakeCruise(true);
// Pause both trains at their current positions for the whole outing, including
// module loading. Walking has no effect on either service or the saved town.
const summitButton=document.createElement('button');
summitButton.id='summit-walk';summitButton.type='button';summitButton.hidden=true;
$('#cable-transfer').after(summitButton);
let summitTrip=null;
function summitOffer(){
 if(!isMountain(town)||mode!=='watch'||townBlocked()||paintDraft||journeyCapturing||lakeCruise||
    ferryTrip||ferryOpening||cruiseOpening||soundStationPreview||cableMode(camMode)||ropewayMode(camMode)||lakewayMode(camMode)||camMode==='traffic')return '';
 const st=viewTrain===1?oppositeState:trainState;
 if(st?.stationPhase==='dwell'&&st.speed===0&&st.label==='見晴らし')return '電車をおりる';
 return camMode==='station'&&mountainStopIndex===3?'見晴らし駅を歩く':'';
}
summitButton.onclick=async()=>{
 const offer=summitOffer();
 if(!offer||summitTrip)return;
 const owner=mountainRenderer;
 const ticket=summitTrip={draw(){}};
 summitButton.disabled=true;summitButton.textContent='ホームを準備中…';
 const train=viewTrain===1?oppositeRoot:trainRoot,wasVisible=train.visible;
 const timeout=setTimeout(()=>{
  if(summitTrip===ticket){finish();say('散歩の準備に時間がかかっています。もう一度押してね。',true);}
 },20000);
 function finish(){
  if(summitTrip!==ticket)return;
  clearTimeout(timeout);train.visible=wasVisible;
  summitTrip=null;summitButton.disabled=false;resizePending=true;
  if(summitButton.isConnected&&!summitButton.hidden)summitButton.focus({preventScroll:true});
 }
 try{
  const {visitSummit}=await loadSceneryModule('./summit-walk.mjs?v=chime-1');
  if(summitTrip!==ticket||owner!==mountainRenderer||offer!==summitOffer()||document.querySelector('dialog[open]')){finish();return;}
  clearTimeout(timeout);
  if(offer==='電車をおりる')train.visible=true;
  soundscape?.reset();trafficAmbience?.reset();cablewayAudio?.reset();cabHorn.release();
  const trip=visitSummit({renderer,scene,night:lightingPhase==='night',boarded:offer==='電車をおりる',finish,
   sound:()=>audioEnabled&&audioContext?{ctx:audioContext,out:audioGain}:null,
   toggleSound:async()=>{
    if(audioEnabled){setGameSound(false);return;}
    await ensureAudio(false);
    if(summitTrip===ticket)setGameSound(true);
   }});
  resizePending=true;
  ticket.draw=dt=>{
   try{trip.draw(dt);}catch(error){
    console.error(error);trip.dispose();finish();say('駅の散歩を終了しました。',true);
   }
  };
 }catch(error){if(summitTrip!==ticket)return;console.error(error);finish();say('散歩の準備ができませんでした。もう一度押してね。',true);}
};
function updateCableTransfer(){
 const offer=summitOffer();
 if(summitButton.hidden===!!offer)summitButton.hidden=!offer;
 if(offer&&summitButton.textContent!==offer)summitButton.textContent=offer;
const lookingUp=camMode==='ropeway-up';
 const b=$('#cable-transfer');if(!b)return;const riding=isMountain(town)&&cableMode(camMode),st=viewTrain===1?oppositeState:trainState,arrived=isMountain(town)&&!replay&&!paintDraft&&mode!=='build'&&st?.label==='見晴らし'&&st?.stationPhase==='dwell'&&st?.speed===0,onRope=isMountain(town)&&ropewayMode(camMode),onLake=isMountain(town)&&lakewayMode(camMode),show=riding||(arrived&&!onRope&&!onLake)||(onRope&&ropewayStop==='山頂')||(onLake&&lakewayStop==='山頂'),text=lookingUp?'ケーブルカーへ':riding?'◀ 登山鉄道にもどる':'▲ ケーブルカーにのりかえる';if(b.hidden===show)b.hidden=!show;if(show&&b.textContent!==text)b.textContent=text;
 const r=$('#ropeway-transfer');if(!r)return;const museum=isMountain(town)&&!replay&&!paintDraft&&mode!=='build'&&st?.label==='森の美術館前'&&st?.stationPhase==='dwell'&&st?.speed===0,showRope=onRope||(museum&&!riding&&!onLake)||(riding&&cableStop==='頂上')||(onLake&&lakewayStop==='山頂'),ropeText=lookingUp?'登山鉄道へ':onRope?'◀ 登山鉄道にもどる':'◆ ロープウェイにのりかえる';if(r.hidden===showRope)r.hidden=!showRope;if(showRope&&r.textContent!==ropeText)r.textContent=ropeText;
 const k=$('#lakeway-transfer');if(!k)return;const showLake=onLake||(onRope&&ropewayStop==='山頂')||(riding&&cableStop==='頂上'),lakeText=lookingUp?'地獄谷・湖へ':onLake?'◀ 登山鉄道にもどる':'◆ 地獄谷・湖へのりかえる';if(k.hidden===showLake)k.hidden=!showLake;if(showLake&&k.textContent!==lakeText)k.textContent=lakeText;}
const cableClock=()=>replay?replayTime:cableTime,cableCarClock=()=>replay?replayTime:cableTime+cableShift,ropewayClock=()=>replay?replayTime:cableTime+ropewayShift,cableMode=name=>name==='cable-ride'||name==='cable-view',ropewayMode=name=>name==='ropeway-ride'||name==='ropeway-view'||name==='ropeway-up',lakewayClock=()=>replay?replayTime:cableTime+lakewayShift,lakewayMode=name=>name==='lakeway-ride'||name==='lakeway-view';
function ensureLakeway(){if(lakeway||lakewayLoading||!mountainRenderer?.outer)return;const owner=mountainRenderer;
 lakewayLoading=Promise.all([import('./lakeway-renderer.mjs?v=lakeway-3'),import('./lakeway-camera.mjs?v=lakeway-1'),import('./lakeway-terrain.mjs?v=lakeway-3')]).then(([R,C,G])=>{if(mountainRenderer!==owner)return;const world=R.createLakewayWorld({outer:owner.outer,forest:owner.forest});owner.root.add(world.root);world.setPhase(lightingPhase);world.setShown(false);lakewayShown=false;lakeway={world,cam:C,height:G.lakewayTerrainHeight,inPatch:G.inLakePatch};})
  .catch(e=>console.error(e)).finally(()=>{lakewayLoading=null;});}
// Transfers: the next vehicle is made to pull into the station a few seconds after the button (its own clock shift; not while replaying),
// the rider watches it come in from the platform, and 「もどる」 goes back to the view used before the first transfer.
const leaveTransfer=()=>{const back=transferBack;transferBack=null;transferWatch=null;setCamera(back?.mode||'follow');if(back?.auto)setAutoCamera(true);};
const rememberTransfer=()=>{if(!cableMode(camMode)&&!ropewayMode(camMode)&&!lakewayMode(camMode))transferBack={mode:camMode,auto:autoCamera};};
$('#cable-transfer').onclick=()=>{if(cableMode(camMode)){leaveTransfer();return;}rememberTransfer();if(!replay){cableShift+=cableArrivalShift(cableCarClock());transferWatch='cable';}if(ropewayMode(camMode)||lakewayMode(camMode)){cableActive=true;cableCar=1-cableRideCar(cableCarClock());}else cableActive=false;setCamera('cable-ride');};
$('#ropeway-transfer').onclick=()=>{if(ropewayMode(camMode)){leaveTransfer();return;}rememberTransfer();if(!replay){ropewayShift+=ropewayArrivalShift(ropewayClock());transferWatch='ropeway';}ropewayEnd=cableMode(camMode)||lakewayMode(camMode)?'upper':'lower';ropewayActive=false;setCamera('ropeway-ride');};
$('#lakeway-transfer').onclick=async()=>{
 if(lakewayMode(camMode)){leaveTransfer();return;}
 if(!lakeway){
  const from=camMode,owner=mountainRenderer,button=$('#lakeway-transfer');
  button.disabled=true;
  try{ensureLakeway();await lakewayLoading;}finally{button.disabled=false;}
  if(owner!==mountainRenderer||from!==camMode)return;
  if(!lakeway){say('湖を読み込めませんでした。もう一度押してください。',true);return;}
 }
 rememberTransfer();if(!replay){lakewayShift+=lakeway.cam.lakewayArrivalShift(lakewayClock());transferWatch='lakeway';}lakewayActive=false;lakewayCabin=-1;setCamera('lakeway-ride');};
function moveCamera(v){
  camera.layers.set(0);
  if(!cableMode(camMode)){cableActive=false;cableStop=null;}if(!ropewayMode(camMode)){ropewayActive=false;ropewayStop=null;}if(!lakewayMode(camMode)){lakewayActive=false;lakewayStop=null;}if(transferWatch&&camMode!==transferWatch+'-ride')transferWatch=null;if(!cableMode(camMode)&&!ropewayMode(camMode)&&!lakewayMode(camMode))transferBack=null;camera.far=lakewayShown&&isMountain(town)?5200:(onAirportFlight()||onShipDeck())?15500:(isIntercity(town)||isIsland(town)||isSuspended(town))&&!paintDraft?8000:3000;districtRoot.visible=!paintDraft;townRoot.visible=!paintDraft;traffic.root.visible=(trafficEnabled||!!suspendedFleet)&&!paintDraft;const other=paintDraft?paintTarget==='other':viewTrain===1;v=trainView(v,other);if((autoCamera&&camMode!=='helicopter')||camMode==='panorama')v=movingView(v);v=passengerView(v,other?town.oppositeTrain:town.train,camMode);const p=v?.body||[0,0,0];
  // 追尾は後ろから2両目を基準にして、増結後も最後尾の外にカメラを置く。
  const chase=camMode==='follow'&&routeModel(town)&&v?.cars?.length>2?v.cars.at(-2).body:p;
  const world=(x,y,z,origin=p)=>new T.Vector3(x,y,z).applyEuler(new T.Euler(0,origin[2],origin[4]||0,'YXZ')).add(new T.Vector3(origin[0],origin[3]||0,-origin[1]));
  const cameraType=other?town.oppositeTrain:town.train,profile=(cameraType==='steam'&&camMode==='front'?{cabX:-.98,cabHeight:3.16,cabSide:1.20}:null)||limitedCabProfiles[routeModel(town)||cameraType]||(cameraType==='steam'&&windowMode(camMode)?null:CONSIST?.trains?.[cameraType]?.paintProfile),tram=cameraType==='tram',viewLength=other?oppositeCarLength:carLength;const tramSide=((v?.service?.dir??trainState.dir)<0?1:-1)*(other?-1:1),normalSide=other?Math.sign(Math.cos(p[2]))||1:1;let pos,target;
  if(isMountain(town)){orbit.yaw=Math.max(.25,Math.min(1.35,orbit.yaw));orbit.pitch=Math.max(.35,orbit.pitch);}
  if(camMode==='wheel-ride'&&mode!=='build'){if(wheelRide){const shot=wheelRide.shot(camera.aspect);pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);camera.fov=shot.fov;if($('#view-name').textContent!==shot.label)$('#view-name').textContent=shot.label;}else{pos=camera.position.clone();target=pos.clone().add(camera.getWorldDirection(new T.Vector3()));}}
  else if(camMode==='orbit'||mode==='build'){const pitch=mode==='build'&&!document.body.classList.contains('in-lesson')?1.55:orbit.pitch;pos=new T.Vector3(orbit.x+Math.cos(orbit.yaw)*Math.cos(pitch)*orbit.distance,Math.sin(pitch)*orbit.distance,-orbit.y+Math.sin(orbit.yaw)*Math.cos(pitch)*orbit.distance);target=new T.Vector3(orbit.x,0,-orbit.y);camera.fov=48;}
  else if(camMode==='airliner'&&isIsland(town)){
    const pose=flightPose,rotation=new T.Euler(pose.bank,pose.yaw,pose.pitch,'YZX');
    const center=new T.Vector3(pose.x,pose.y,pose.z);
    if(exteriorFlight){
      const distance=flightDistance('plane',camera.aspect);
      pos=new T.Vector3(22,11,33).multiplyScalar(distance).applyEuler(rotation).add(center);
      target=new T.Vector3(0,3.5,0).applyEuler(rotation).add(center);
      camera.fov=45;
    }else{
      const seat=seatFrame('plane',flightShot,camera.aspect);
      pos=new T.Vector3(...seat.eye).applyEuler(rotation).add(center);
      target=new T.Vector3(...seat.dir).applyEuler(rotation).multiplyScalar(100).add(pos);
      camera.fov=seat.fov;
    }
  }else if(shipInterior){
    const shot=shipInterior.shot(camera.aspect);pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);
    camera.far=500;camera.fov=shot.fov;
  }else if(freeWalking()){
    const shot=deckWalker.shot();
    if(shot.underwater)camera.layers.set(deckWalker.diveLayer);
    pos=shipPoint(...shot.position);target=shipPoint(...shot.target);camera.fov=T.MathUtils.clamp(shot.fov*viewAdjustment.zoom,44,86);
  }else if(deckVisitActive()){
    const visit=islandRenderer.visit,shot=liftOutside()?visit.outsidePose(camera.aspect):visit.cameraPose();
    pos=shipPoint(...shot.position);
    target=shipPoint(...shot.target);
    camera.fov=shot.fov;
  }else if(onShipDeck()&&bridgeView){
    pos=shipPoint(909.6,111.8,-52.5);target=shipPoint(929.6,108.1,-52.5);
    camera.fov=Math.max(65,Math.min(99,2*Math.atan(.73/camera.aspect)*180/Math.PI));
  }else if(onShipDeck()&&viewingDeckPark){
    const deckY=voyageModule.shipDeckHeight;
    const portrait=camera.aspect<1.28;
    pos=portrait?shipPoint(990,deckY+57,87):shipPoint(936,deckY+47,138);
    target=portrait?shipPoint(915,deckY+1,56):shipPoint(901,deckY+1,57);
    camera.fov=portrait?61:Math.max(47,84/camera.aspect);
  }else if(onShipDeck()&&isIsland(town)){
    // See the arriving aircraft just behind the rim, with the lifeboats and waterline below it.
    const plane=deckArrival==='plane',deckY=voyageModule.shipDeckHeight;
    pos=plane?shipPoint(-780,deckY+69,575):shipPoint(700,deckY+71,-625);
    target=plane?shipPoint(-348,deckY+48,30):shipPoint(260,deckY+47,-98);
    camera.fov=camera.aspect<1?68:57;
  }else if(camMode==='airport-gate'&&isIsland(town)){
    const shot=gateWalk.camera(camera.aspect);
    pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);camera.fov=shot.fov;
  }else if(camMode==='heli-ride'&&isIsland(town)){
    const h=flightPose;
    if(insideHeli()){
      const shot=heliSeatShot(h);pos=shot.pos;target=shot.target;camera.fov=shot.fov;
    }else{
      const center=new T.Vector3(h.x,h.y,h.z),rotation=new T.Euler(0,h.yaw,0);
      pos=new T.Vector3(-14,7,12).multiplyScalar(flightDistance('heli',camera.aspect)).applyEuler(rotation).add(center);
      target=center.add(new T.Vector3(-1.4,2.4,0).applyEuler(rotation));camera.fov=52;
    }
  }else if(camMode==='helicopter'&&isIsland(town)&&v?.body){
    const shot=helicopterShot(v,lastVisual?.islandFlightTime??simulationTime,other,camera.aspect);
    pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);camera.fov=shot.fov;
  }
  else if(cableMode(camMode)&&isMountain(town)){if(!cableActive){cableActive=true;cableCar=cableRideCar(cableCarClock());}let shot=transferWatch==='cable'?cablePlatformShot(cableCarClock(),{car:cableCar,aspect:camera.aspect}):null;if(shot?.boarded){transferWatch=null;shot=null;}shot=shot||cableCarShot(camMode,cableCarClock(),{car:cableCar,aspect:camera.aspect,height:mountainSurfaceHeight});pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);cableStop=shot.station;camera.fov=shot.fov;if($('#view-name').textContent!==shot.label)$('#view-name').textContent=shot.label;}
  else if(lakewayMode(camMode)&&isMountain(town)){ensureLakeway();if(!lakeway){const shot=ropewayShot('ropeway-view',ropewayClock(),{car:ropewayCabin,aspect:camera.aspect,height:mountainSurfaceHeight});pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);camera.fov=shot.fov;}
   else{const C=lakeway.cam,t=lakewayClock();if(!lakewayActive||lakewayCabin<0){lakewayActive=true;lakewayCabin=C.lakewayRideCabin(t,'山頂',transferWatch==='lakeway'?.5:0).cabin;}let shot=transferWatch==='lakeway'?C.lakewayPlatformShot(t,{cabin:lakewayCabin,aspect:camera.aspect}):null;if(shot?.boarded){transferWatch=null;shot=null;}shot=shot||C.lakewayShot(camMode,t,{cabin:lakewayCabin,aspect:camera.aspect,height:lakeway.height});pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);lakewayStop=shot.station;camera.fov=shot.fov;if($('#view-name').textContent!==shot.label)$('#view-name').textContent=shot.label;}}
  else if(ropewayMode(camMode)&&isMountain(town)){if(!ropewayActive){ropewayActive=true;ropewayCabin=ropewayRideCabin(ropewayClock(),ropewayEnd);ropewayEnd='upper';}let shot=transferWatch==='ropeway'?ropewayPlatformShot(ropewayClock(),{car:ropewayCabin,aspect:camera.aspect}):null;if(shot?.boarded){transferWatch=null;shot=null;}shot=shot||ropewayShot(camMode,ropewayClock(),{car:ropewayCabin,aspect:camera.aspect,height:mountainSurfaceHeight});pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);ropewayStop=shot.station;camera.fov=shot.fov;if($('#view-name').textContent!==shot.label)$('#view-name').textContent=shot.label;}
  else if(camMode==='station'&&isMountain(town)){
   const shot=mountainStationShot(mountainStopIndex,camera.aspect);
   pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);camera.fov=shot.fov;
   const title=shot.name+'駅 · '+(mountainStopIndex+1)+'/4';
   if($('#view-name').textContent!==title)$('#view-name').textContent=title;
  }
  else if(camMode==='bridge-town'&&isMountain(town)){const shot=mountainSceneryCamera(v,{carLength:viewLength,aspect:camera.aspect,height:mountainSurfaceHeight});pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);camera.fov=shot.fov;}
  else if(camMode==='traffic'){const view=traffic.camera(isMountain(town)?mountainTrafficVehicle:trafficVehicle,camera.aspect<1,roadLook.value,camera.aspect);
    if(roadDrive.driver&&view)$('#road-speed').value=view.speed+' km/h';
    pos=view?.position||world(30,20,10);target=view?.target||world(0,2,0);camera.fov=view?.fov??52;}
  else if(town.trip&&['station','station-doors'].includes(camMode)){
   const station=tripStation(p[1]);
   const rail=(other?oppositeRoute:route).sample(camMode==='station'?station.m:p[1]);
   const side=other?1:-1;
   pos=new T.Vector3(rail[0]+side*(camMode==='station'?14:4),camMode==='station'?9:3.3,-rail[1]+12);
   target=new T.Vector3(rail[0],3,-rail[1]);camera.fov=58;
  }else if(camMode==='station'&&isSuspended(town)&&!autoCamera&&!replay){
    const [x,y,z,u,v,w,f]=shiomiViews[shiomiStop];
    pos=new T.Vector3(x,y,z);target=new T.Vector3(u,v+(camera.aspect<1?[6,0,0,0,6][shiomiStop]:0),w);camera.fov=camera.aspect<1?f+15:f;
  }else if(camMode==='station'&&isSuspended(town)){
    const s=suspendedStations.reduce((a,b)=>Math.abs(p[0]-a.s)<Math.abs(p[0]-b.s)?a:b);
    const q=lineFor({dir:1}).sample(s.s);
    const city=s===suspendedStations[0],coast=s===suspendedStations.at(-1);
    const offset=city?[65,7,-15]:coast?[-41,10,18]:[-20,3.1,4.2];
    pos=new T.Vector3(q[0]+offset[0],q[3]+offset[1],-q[1]+offset[2]);
    target=new T.Vector3(q[0]+(coast?17:3),q[3]+(city?4:2.7),-q[1]);camera.fov=camera.aspect<1?67:56;
  }
  else if(camMode==='station'&&isIsland(town)){
    const route=other?islandOuterRoute:islandRoute,stops=other?islandOuterStations:islandStations;
    let index=(other?oppositeState:trainState)?.station??0;
    if(replay){
      let closest=Infinity;
      stops.forEach((station,i)=>{const q=route.sample(station.s),gap=Math.hypot(q[0]-p[0],q[1]-p[1]);if(gap<closest){closest=gap;index=i;}});
    }
    if(!replay&&!autoCamera&&islandStopIndex!==null)index=islandStopIndex;
    const shot=islandStationShot(index,camera.aspect);
    pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);camera.fov=shot.fov;
  }
  else if(camMode==='station'&&isTokyo(town)){const portrait=camera.aspect<1;if(!autoCamera&&!replay&&tokyoView===0){
    pos=new T.Vector3(-22,portrait?69:62,portrait?181:188);target=new T.Vector3(2,20,92);camera.fov=portrait?72:Math.max(62,2*Math.atan(1.64/camera.aspect)*180/Math.PI);
  }else if(!autoCamera&&!replay&&tokyoView===1){
    pos=new T.Vector3(0,18,164);target=new T.Vector3(0,22,94);camera.fov=portrait?63:45;
  }else if(!autoCamera&&!replay&&tokyoView===2){
    pos=new T.Vector3(80,portrait?33:29,portrait?157:142);target=new T.Vector3(122,portrait?26:27,88);camera.fov=portrait?64:49;
  }else if(!autoCamera&&!replay&&tokyoView===4){
    pos=new T.Vector3(2095,portrait?144:127,portrait?173:158);target=new T.Vector3(1650,portrait?83:91,-330);camera.fov=portrait?52:46;
  }else if(!autoCamera&&!replay){
    pos=new T.Vector3(-76,20.87,-3.4);target=new T.Vector3(-48,20.24,-.5);camera.fov=portrait?74:61;
  }else if(undergroundStationAt(p)){pos=world(-14.8,2.78,-2.55);target=world(-5.2,2.72,-9.25);camera.fov=portrait?75:66;}else{pos=new T.Vector3(-78,portrait?81:65,194);target=new T.Vector3(0,22,71);camera.fov=portrait?68:58;}}
  else if(camMode==='station'&&largeLayout&&!freeStops.length){
    const poses=[[13,7,3,69,1.3,0],[201,22,-55,174,8,-95],[18,9,22,5,2,0],[184,12,-174,174,camera.aspect<1?17.8:11,-207],
      [446,10,-62,454,1,-104],[-53,2.6,-55,-53,2.9,-105],[409,14,-276,427,8,-314]];
    const [x,y,z,u,v,w]=poses[(largeView>=4&&!localUrbanAnchor?.userData.wideViews?.[largeView-4])||(largeView===3&&!localUrbanAnchor?.userData.turnWheel)||(largeView===1&&!localUrbanAnchor?.userData.clockPark)?0:largeView];
    pos=new T.Vector3(x,y,z);target=new T.Vector3(u,v,w);camera.fov=camera.aspect<1?72:56;
  }
  else if(camMode==='station'&&freeStops.length){const g=freeViewStation(v),view=freeStationView(g,camera.aspect<1);pos=new T.Vector3(...view.position);target=new T.Vector3(...view.target);camera.fov=view.fov;}
  else if(camMode==='station'){const mobile=camera.aspect<1;pos=new T.Vector3(mobile?287:300,mobile?85:48,mobile?128:86);target=new T.Vector3(205,2,-10);camera.fov=mobile?54:46;}
  else if(camMode==='crossing-person'||camMode==='station-doors'){const view=camMode==='crossing-person'?pedestrianCrossingView(movingView(v),viewLength):platformDoorView(tram,other,hasNamedParts(cameraType)?{visual:v,doorX:cameraType==='steam'?8.1:-10.7,carLength:viewLength,skipFirst:cameraType==='steam'}:null);pos=new T.Vector3(...view.position);if(autoCamera&&camMode==='crossing-person')pos.z=other?-305:-272;target=new T.Vector3(...view.target);camera.fov=view.fov;}
  else if(camMode==='crossing'){
    const g=chosenCrossing;
    if(g){
      const local=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(g.model.group.matrixWorld);
      g.model.group.updateWorldMatrix(true,false);
      const edge=g.depth/2,post=-g.width/2-.61,high=g.config.mast===3;
      const portrait=camera.aspect<.9;
      pos=local(g.district?1.7:post-3.7,high?4.6:3.6,edge+(portrait?8.5:7.3));
      target=local(post+(portrait?.95:2.7),high?2.95:2.0,edge-1.5);
    }else{pos=new T.Vector3(215,12,-319);target=new T.Vector3(185,1,-281);}
    camera.fov=50;
  }
  else if(camMode==='follow'&&town.intercityStations===1&&!autoCamera){const f=camera.aspect<1?1.45:1;pos=world(-24*f,10*f,6*normalSide);target=world(4,2,0);camera.fov=48;}
  else if(camMode==='follow'&&isIsland(town)&&chase!==p){
    const f=camera.aspect<1?1.4:1;
    pos=world(-32*f,14*f,13*normalSide,chase);target=world(-6,1.5,0,chase);camera.fov=50;
  }
  else if(camMode==='follow'){const f=camera.aspect<1?1.4:1;pos=world((tram?-16:-24)*f,(tram?8:11)*f,tram?8*tramSide:8*normalSide);target=world(tram?0:3,1.5,0);camera.fov=50;}
  else if(camMode==='paint-face'){const distance=Math.max(7,2.3/(Math.tan(Math.PI*20/180)*camera.aspect));pos=world(viewLength/2+distance,2.1,0);target=world(viewLength/2,2.1,0);camera.fov=40;}else if(camMode==='paint-left'||camMode==='paint-right'){const distance=Math.max(12,(viewLength*.6)/(Math.tan(Math.PI*24/180)*camera.aspect));pos=world(0,4.1,(camMode==='paint-left'?1:-1)*distance);target=world(0,2.1,0);camera.fov=48;}else if(camMode==='front-exterior'){const f=camera.aspect<1?1.3:1;pos=world(viewLength/2+(tram?13:17)*f,(tram?5.5:7)*f,(tram?9*tramSide:10*normalSide)*f);target=world(tram?1:3,2,0);camera.fov=48;}
  else if(camMode==='trackside'){pos=trackside.clone();target=world(0,2,0);camera.fov=46;}
  else if(camMode==='panorama'){pos=world(7.45,2.22,0);target=world(60,2.20,0);camera.fov=68;}
  else if(camMode==='front'){pos=world(profile?.cabX??(tram?5.45:8.8),profile?.cabHeight??(tram?2.25:2.45),profile?.cabSide??0);target=world(35,profile?.cabHeight??2.1,profile?.cabSide??0);camera.fov=66;}
  else{const side=camMode==='left'?-1:1;const portrait=camera.aspect<1;pos=world(profile?.passengerX??(tram?.7:1.1),profile?.passengerHeight??(tram?2.13:2.32),side*(cameraType==='freight'&&!autoCamera?.12:profile?.passengerSide??.06));const ahead=autoCamera&&director.shotId?.startsWith('local-window-')?16:(portrait?6.9:2.6);target=world((profile?.passengerX??1.1)+ahead,profile?.passengerHeight??(tram?2.1:2.28),side*20);camera.fov=62;if(town.intercityStations===1){
   const mix=T.MathUtils.smoothstep(Math.min(p[0]-600,5400-p[0]),0,200);
   target.y-=1.1*mix;camera.fov-=(portrait?7:18)*mix;
  }}
  if(largeLayout&&!autoCamera&&!paintDraft&&mode!=='build'&&(camMode==='trackside'||camMode==='follow'||camMode==='front-exterior')){
    // Project onto the outside of the rounded loop, even while the train turns.
    const outside=(ahead,height,offset)=>{
      const q=world(ahead,0,0),x=T.MathUtils.clamp(q.x,0,400),z=T.MathUtils.clamp(q.z,-240,-40);
      const dx=q.x-x,dz=q.z-z,k=(40+offset)/Math.max(1,Math.hypot(dx,dz));
      return new T.Vector3(x+dx*k,height,z+dz*k);
    };
    const narrow=camera.aspect<1;
    if(camMode==='trackside'){
      if(!wideTrackReady||Math.hypot(trackside.x-p[0],trackside.z+p[1])>36){
        trackside.copy(outside(26,9.6,4));wideTrackReady=true;
      }
      pos=trackside.clone();camera.fov=narrow?68:54;
    }else if(camMode==='follow'){
      pos=outside(narrow?-32:-24,narrow?15:11,4);camera.fov=50;
    }else{
      pos=outside(viewLength/2+(narrow?22:17),narrow?12:9,5);camera.fov=50;
    }
    target=world(camMode==='follow'?2:0,2,0);
  }
  if(town.intercityStations===1&&camMode==='station'){const sx=(p[0]<3000?300:5700),f=camera.aspect<1?1.7:1;pos=sx===5700?new T.Vector3(sx,125*f,-210*f):new T.Vector3(sx+190*f,135*f,160*f);target=new T.Vector3(sx,sx===300?12:7,sx===300?-120:4.5);camera.fov=52;}if(autoCamera&&camMode==='front-exterior'){const f=camera.aspect<1?1.4:1;pos=world(viewLength/2+26*f,18*f,8);target=world(0,2,0);camera.fov=48;}
  if(activeDistrict&&!autoCamera&&!paintDraft&&camMode==='follow'){
    // Keep the platform roof behind the train, blending back before the bend.
    const weight=1-T.MathUtils.smoothstep(Math.abs(p[0]-210),132,190);
    if(weight>0&&Math.abs(p[1])<16){
      const side=(other?1:-1)*Math.sign(Math.cos(p[2]));
      const scale=camera.aspect<1?1.36:1;
      pos.lerp(world((tram?-16:-23)*scale,9*scale,side*11),weight);
    }
  }
  if(activeDistrict&&!autoCamera&&!paintDraft&&camMode==='front-exterior'&&(isLimitedExpress(cameraType)||isExpress(cameraType))){
    // Below the platform canopy, the first departure shows the selected train's nose.
    pos=world(viewLength/2+17,3.25,5.3);target=world(2,2.05,0);
  }
  if(isLocomotive(cameraType)&&!paintDraft&&camMode==='front-exterior'&&Math.abs(p[1])<24){const station=isIntercity(town)?stationAt(p):p[0]>90&&p[0]<330;if(station){pos=world(viewLength/2+16,3.4,-3.8);target=world(3,2.2,0);camera.fov=48;}}
  if(cameraType==='freight'&&camMode==='station-doors'&&!freeStops.length){const view=freightPlatformView(v,town.intercityStations===1,other,camera.aspect<1);pos=new T.Vector3(...view.position);target=new T.Vector3(...view.target);camera.fov=view.fov;}
  else if(camMode==='station-doors'&&!paintDraft){const view=stationDoorCameraPose()||(town.intercityStations===1?stationCamera(v,viewLength,camera.aspect<1,cameraType==='steam'):null);if(view){pos=new T.Vector3(...view.position);target=new T.Vector3(...view.target);camera.fov=view.fov;}}
  if(paintDraft&&tram&&camMode==='front-exterior'){const f=camera.aspect<1?1.4:1;pos=world(11*f,6*f,-12*f);target=world(0,2.6,0);camera.fov=48;}
  if(isIntercity(town)&&!paintDraft&&countryAvailable(movingView(v))&&['front-exterior','trackside'].includes(camMode)){const shot=countryCamera(movingView(v),camMode,trackside.toArray(),camera.aspect<1);pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);camera.fov=shot.fov;}
  if(town.trip&&autoCamera&&director.landmark&&windowMode(camMode))target.fromArray(director.landmark);
  if(autoCamera&&directorPose){pos=new T.Vector3(...directorPose.position);target=new T.Vector3(...directorPose.target);camera.fov=directorPose.fov;}
  // Move smoothly under the station canopy as the selected train slows.
  if(!paintDraft&&!autoCamera&&camMode==='front-exterior'&&(town.trip||isIsland(town)||activeDistrict)){
    const close=1-T.MathUtils.smoothstep(Math.abs(v.speed||0),1,6);
    pos.lerp(world(viewLength/2+11,3.1,isIsland(town)?3.1:activeDistrict?4.8:6),close);
    target.lerp(world(tram?3:viewLength*.29,2.2,0),close);
    camera.fov=T.MathUtils.lerp(camera.fov,39,close);
  }
  if(paintDraft&&isMonorail(cameraType)&&camMode==='front-exterior'){
    // Centre the leading cars in the remaining space next to the colour controls.
    const f=Math.max(1,1.33/camera.aspect);
    pos=world(17*f,5.9*f,12*f);target=world(-2.6,cameraType==='monorail'?2:2.8,0);camera.fov=39;
  }else if(isSuspended(town)&&['front-exterior','follow'].includes(camMode)){
    const ahead=camMode==='front-exterior',factor=camera.aspect<1?1.18:1;
    pos=world((ahead?16.8:-26)*factor,ahead?2.85:3.65,(ahead?-7.6:-10)*factor,chase);target=world(ahead?3.1:-4,2.65,0,chase);camera.fov=camera.aspect<1?62:ahead?46:51;
    // Stay on the open platform inside the terminal, clear of the outer wall and columns.
    if(pos.x<145){
      const weight=1-T.MathUtils.smoothstep(pos.x,117,145);
      pos.z=T.MathUtils.lerp(pos.z,-8.6,weight);
      pos.y=T.MathUtils.lerp(pos.y,p[3]+2.65,weight);
      if(!ahead)target.lerp(world(-viewLength,2.65,0,chase),weight);
    }else if(pos.x>2005){
      // 潮見海岸の階段脇の壁を避け、ホームの線路側から見る。
      const weight=T.MathUtils.smoothstep(pos.x,2005,2028);
      pos.z=T.MathUtils.lerp(pos.z,51.5,weight);
      if(!ahead)target.lerp(world(-viewLength-1,2.65,0,chase),weight);
    }
  }
  if(!paintDraft&&isSuspended(town)&&p[0]>suspendedPortal[0]&&p[0]<suspendedPortal[1]&&['follow','front-exterior','trackside'].includes(camMode)){pos=world(10,3.5,2.7);target=world(0,2,0);camera.fov=66;}
  if(isTokyo(town)&&!paintDraft&&!['orbit','station'].includes(camMode)&&p[3]<8&&!['left','right','front','panorama'].includes(camMode)){pos=world(-viewLength*.65,3.9,2.4);target=world(12,2,0);camera.fov=63;}
  const steamDoorFill=!paintDraft&&cameraType==='steam'&&camMode==='station-doors'&&mode!=='build';
  paintLight.visible=!!paintDraft||steamDoorFill;paintLight.intensity=paintDraft?2.4:1.5;
  if(paintDraft){paintLight.position.copy(pos).add(new T.Vector3(0,3,0));paintLight.target.position.copy(target);}
  else if(steamDoorFill){paintLight.position.copy(pos).add(new T.Vector3(0,.8,0));if(stationDoorCache?.shot?.door?.center)paintLight.target.position.fromArray(stationDoorCache.shot.door.center);else paintLight.target.position.copy(target);}
  canvas.dataset.doorLight=JSON.stringify({active:steamDoorFill,visible:paintLight.visible,intensity:paintLight.intensity,paint:!!paintDraft,type:cameraType,mode:camMode});
  const scenicNow=performance.now();if(camMode==='crossing-person'){if(!scenicLook)scenicLook=target.clone();else scenicLook.lerp(target,1-Math.exp(-(autoCamera?cameraFrameDelta:Math.min(.1,(scenicNow-scenicTime)/1000))*5));target=scenicLook;}scenicTime=scenicNow;
  if(autoCamera){if(loadingModel&&director.reason==='model-loading-hold'&&autoRenderedPose){pos=new T.Vector3(...autoRenderedPose.position);target=new T.Vector3(...autoRenderedPose.target);camera.fov=autoRenderedPose.fov;}else autoRenderedPose={position:pos.toArray(),target:target.toArray(),fov:camera.fov};}
  if(isMountain(town)&&!paintDraft){
   if(['left','right'].includes(camMode)&&p[1]>180){const townTarget=new T.Vector3(235,34,-100),toward=townTarget.clone().sub(pos),looking=target.clone().sub(pos);if(toward.x*looking.x+toward.z*looking.z>0){pos=world(profile?.passengerX??(tram?.7:1.1),(profile?.passengerHeight??2.32)+.15,(camMode==='left'?-1:1)*.95);const forward=looking.clone().setY(0).normalize(),desired=toward.clone().setY(0).normalize(),angle=Math.atan2(forward.x*desired.z-forward.z*desired.x,forward.dot(desired)),turn=Math.max(-Math.PI/6,Math.min(Math.PI/6,angle)),dx=forward.x*Math.cos(turn)-forward.z*Math.sin(turn),dz=forward.x*Math.sin(turn)+forward.z*Math.cos(turn);target.set(pos.x+dx*100,pos.y+toward.y/toward.length()*100,pos.z+dz*100);}}

   if(['front-exterior','follow','trackside'].includes(camMode)){
    let shot=mountainExteriorCamera(v,camMode,{carLength:viewLength,aspect:camera.aspect,height:mountainSurfaceHeight,anchor:camMode==='trackside'?trackside.toArray():null});
    const cameraKey=camMode+':'+viewTrain+':'+camera.aspect.toFixed(3);if(camMode!=='trackside')shot=smoothMountainCamera(shot,mountainCameraKey===cameraKey?mountainCameraPose:null,cameraFrameDelta,mountainSurfaceHeight);mountainCameraPose=shot;mountainCameraKey=cameraKey;
    pos=new T.Vector3(...shot.position);target=new T.Vector3(...shot.target);camera.fov=shot.fov;if(shot.anchor)trackside.fromArray(shot.anchor);
   }else if(camMode==='traffic'){if(roadLook.value==='outside')pos.fromArray(clearMountainTerrain(pos.toArray(),target.toArray(),mountainSurfaceHeight));}else if(!cableMode(camMode)&&!ropewayMode(camMode)&&!lakewayMode(camMode)){const floor=mountainHeight(pos.x,-pos.z);if(!['left','right','front','panorama','station-doors'].includes(camMode))pos.y=Math.max(pos.y,floor+(camMode==='crossing'&&chosenCrossing?2:7));}

  }
  const guided=insideHeli()||!rideAuto?0:shipCameraWeight();
  if(guided){
    const reveal=shipRevealShot(flightPose);
    const initial=target.clone().sub(pos).normalize();
    const direction=reveal.target.sub(reveal.pos).normalize();
    pos.lerp(reveal.pos,guided);
    target.copy(pos).addScaledVector(initial.lerp(direction,guided).normalize(),100);
    camera.fov=T.MathUtils.lerp(camera.fov,reveal.fov,guided);
  }
  $('#reset-view').hidden=!canAdjustView();
  if((camMode!=='airport-gate'||gateWalk.phase==='lobby')&&!shipInterior&&!guided&&!insideHeli()&&!freeWalking()&&canAdjustView()){const shot=adjustedCamera({position:pos.toArray(),target:target.toArray(),fov:camera.fov},viewAdjustment,liftOutside()?'follow':deckVisitActive()||onShipDeck()?'front':onAirportFlight()?(exteriorFlight?'follow':'front'):camMode==='wheel-ride'?'front':camMode);pos.fromArray(shot.position);target.fromArray(shot.target);camera.fov=shot.fov;if(isMountain(town)&&!['left','right','front','panorama'].includes(camMode)&&(viewAdjustment.yaw||viewAdjustment.pitch||viewAdjustment.zoom!==1)){for(let i=0;i<10;i++){const t=i/10;pos.y=Math.max(pos.y,(mountainSurfaceHeight(pos.x*(1-t)+target.x*t,-pos.z*(1-t)-target.z*t)+2-target.y*t)/(1-t));}}}
  const insideRoadCabin=camMode==='traffic' && hasRoadCabin(selectedCar()) && roadLook.value!=='outside';
  if(!shipInterior && !paintDraft && !insideRoadCabin && !['left','right','front','panorama'].includes(camMode)){
    let floor=0;
    if(isMountain(town))floor=lakewayShown&&lakeway&&lakeway.inPatch(pos.x,-pos.z)?lakeway.height(pos.x,-pos.z):mountainSurfaceHeight(pos.x,-pos.z);
    else if(isIsland(town))floor=1.5;
    else if(isTokyo(town))floor=camMode==='orbit'||p[3]>=10.97?10.97:0;
    else if(suspendedRenderer){
      const inBore=camMode!=='orbit' && p[0]>=suspendedPortal[0] && p[0]<=suspendedPortal[1];
      floor=suspendedRenderer.groundHeight(pos.x,pos.z,inBore);
    }
    pos.y=Math.max(pos.y,floor+1.05);
  }
  if(onAirportFlight()&&islandRenderer?.boarding?.active){
    const shot=islandRenderer.boarding.shot(camera.aspect);
    pos=shot.pos;target=shot.target;camera.fov=shot.fov;
  }
  // Keep both ends of the sightline inside the bore until the train clears the portal.
  if(town.trip&&(camMode==='follow'||camMode==='front-exterior'||camMode==='trackside')&&
     Math.max(p[1],-pos.z)>=15395&&Math.min(p[1],-pos.z)<=15705){
    const ahead=camMode==='front-exterior'?1:-1;
    const m=p[1]+ahead*(v.service?.dir??(other?-1:1))*(viewLength/2+14);
    const rail=(other?oppositeRoute:route).sample(m);
    pos.set(rail[0]+(other?1:-1)*2.5,6.25,-m);
    target.set(p[0],3.3,-p[1]);camera.fov=camera.aspect<1?65:52;
  }
  previousOrientation.copy(camera.quaternion);
  camera.near=freeWalking()&&deckWalker.swimming ? .018 : camMode==='orbit'||mode==='build'||(town.intercityStations===1&&camMode==='station')?1:.08;camera.position.copy(pos);
  const inJet=camMode==='airliner'&&!exteriorFlight&&!guided&&!islandRenderer?.boarding?.active;
  if(inJet){
    camera.near=.05;
    camera.up.applyEuler(new T.Euler(flightPose.bank,flightPose.yaw,flightPose.pitch,'YZX'));
  }
  camera.lookAt(target);
  if(inJet)camera.up.set(0,1,0);
  if(insideHeli())camera.rotateZ(-flightPose.bank*.65*Math.cos(cabinYaw));
  // Keep distinct cuts immediate. During a shot, avoid whipping around as a train passes.
  if(autoCamera && lastShotTime!==null){
    const goal=camera.quaternion;
    previousOrientation.rotateTowards(goal,Math.min(.08,(scenicNow-lastShotTime)/1000)*.95);
    goal.copy(previousOrientation);
  }
  lastShotTime=autoCamera?scenicNow:null;
  if((mode==='build'||camMode==='orbit')&&orbit.distance>1200&&!paintDraft){
    camera.far=Math.max(camera.far,orbit.distance*2.1);
    camera.near=Math.max(camera.near,orbit.distance*.01);
  }
  camera.updateProjectionMatrix();
  if(onAirportFlight()&&flightPose)flightPose.stopped=!trainState.playing;
  planeCabin?.update(inJet?flightPose:null,flightShot,flightSeconds,lightingPhase);
  heliCabin?.update(insideHeli(),cabinYaw,cabinPitch,camMode==='heli-ride'?flightPose:null,flightSeconds,flightShot,lightingPhase);
  const cabVisible=camMode==='front'&&mode!=='build'&&!paintDraft&&!!route?.length;
  const cabKey=cabVisible&&!loadingModel&&!townSwitchBusy&&!replay?(other?'other:':'main:')+cameraType:null;
  cabHorn.show(cabKey);
  if(cabKey!==leverView){
    leverView=cabKey;leverNotch=null;lever.value='0';showLever('自動');
    $('#cab-control').hidden=cabKey===null;if(cabKey!==null&&$('#toast').textContent.startsWith('出発進行'))$('#toast').classList.add('toast-away');
  }
  const interiorType=routeModel(town)||cameraType;
  const cabDesign=cabVisible?(town[designField(town,other)]||EXPRESS_DESIGNS[interiorType]):null;
  const localRoom=['original','tram','monorail','suspended-monorail'].includes(interiorType);
  expressInterior.update({phase:lightingPhase,type:interiorType,mode:camMode,cars:other?oppositeParts:carParts,pose:!paintDraft&&mode!=='build'&&route?.length?p:null,
    offset:cabVisible?profile?.cabX??8.8:localRoom?0:profile?.passengerX??1.1,
    height:profile?.cabHeight??2.45,color:cabDesign?.face||cabDesign?.body||'#ced5d8'});
  cockpit.update({visible:cabVisible,speed:v?.speed||0,phase:lightingPhase,type:isSuspended(town)?'suspended-monorail':isIsland(town)?'monorail':cameraType,foreground:cameraType==='freight'});
}
function countryKey(){const v=movingView(trainView(lastVisual,viewTrain===1));return [viewTrain,Math.sign(Math.cos(v?.body?.[2]||0)),Math.round(v?.body?.[1]||0),camera.aspect<1].join(":");}
function countryViewAllowed(name){return ['front','left','right','panorama'].includes(name)||(['front-exterior','trackside'].includes(name)&&countryAvailable(movingView(trainView(lastVisual,viewTrain===1))));}
function updateIntercity(){
 const active=isIntercity(town),zone=active?intercityZone(trainView(lastVisual,viewTrain===1)?.body):null,locked=!!zone?.locked&&mode!=='build'&&!paintDraft;
 if(active&&camMode==='orbit'){const center=(trainView(lastVisual,viewTrain===1)?.body?.[0]||0)<3000?100:5900;orbit.x=Math.max(center-400,Math.min(center+400,orbit.x));orbit.y=Math.max(-100,Math.min(900,orbit.y));orbit.distance=Math.min(center<3000?900:1500,orbit.distance);}
 if(active)intercityRenderer?.update(mode==='build'?[(lastVisual?.body?.[0]||0)<3000?200:5800,0]:trainView(lastVisual,viewTrain===1)?.body||[200,0],lightingPhase,camera,light);
 if(locked&&!intercityLocked){returnCamera=autoCamera?null:camMode;intercityLocked=true;if(!autoCamera&&!countryViewAllowed(camMode))setCamera('front',true);}
 else if(!locked&&intercityLocked){intercityLocked=false;const restore=returnCamera;returnCamera=null;if(!autoCamera&&restore&&mode!=='build'){if(restore==='orbit')fit();setCamera(restore,true);}}
 if(!autoCamera){
  if(locked&&camMode==="trackside"&&(countryShotKey!==countryKey()||(replay&&countryReplayTime!==null&&Math.abs(replayTime-countryReplayTime)>.5)))setCamera("trackside",true);
  if(locked&&!countryViewAllowed(camMode))setCamera('front',true);
  if(locked&&camMode==='trackside'&&Math.abs(countryGeometry(movingView(trainView(lastVisual,viewTrain===1))).x-trackside.x)>600)setCamera('front',true);
 }countryReplayTime=replay?replayTime:null;
 for(const b of $$('[data-camera]'))b.disabled=!!paintDraft||(locked&&!countryViewAllowed(b.dataset.camera));
 for(const id of ['delete','rotate','duplicate','next-port','switch'])$('#'+id).disabled=active&&selected?.kind!=='prop';
 if(active){const selected=trainView(lastVisual,viewTrain===1);$('#service-info').hidden=false;$('#service-info').textContent=(town.intercityStations===1&&selected?.service?.stationPhase==='dwell'?(stationAt(selected.body,150)?.name||zone.city)+' · '+(replay?'停車中':departureStatus(trainState.playing,selected.service.dwell)):zone.label==='都市区間'?zone.city:zone.label)+' · '+Math.round((selected?.speed||0)*3.6)+' km/h'+(locked?' · 次の街まで '+(Math.max(0,Math.cos(selected.body[2])>0?5500-selected.body[0]:selected.body[0]-500)/1000).toFixed(1)+' km':' · 自由視点');}
}
const paintLight=new T.DirectionalLight('#ffffff',2.4);scene.add(paintLight,paintLight.target);
const lever=$('#cab-lever');
let leverView=null,leverNotch=null;
function showLever(label){
  $('#cab-control output').textContent=label;
  lever.setAttribute('aria-valuetext',label);
}
const speedControl=$('#speed'),speedReading=$('#speed-value'),speedWarning=$('#speed-over');
let otherSpeedBarLimit=15;
function updateSpeedBar(){
 const other=viewTrain===1;
 const actual=Math.abs((other?lastVisual?.opposite:lastVisual)?.speed||0);
 const limit=other?otherSpeedBarLimit:Number(speedControl.max);
 const over=actual>limit+1e-7;
 if(speedWarning.hidden===over){
   speedWarning.hidden=!over;
   $('#speed-kind').textContent=over?'現在速度':'設定速度';
   speedControl.parentElement.classList.toggle('over-limit',over);
 }
 const label=Math.round((over?actual:Number(speedControl.value))*3.6)+' km/h';
 if(speedReading.textContent!==label)speedReading.textContent=label;
}
function moveLever(){
  if(!leverView)return;
  if(autoCamera)setAutoCamera(false);
  leverNotch=Number(lever.value);
  showLever(leverNotch>0?'加速 '+leverNotch:leverNotch<0?'ブレーキ '+(-leverNotch):'そのまま');
  if(leverNotch>0&&!trainState.playing)$('#play').click();
}
lever.addEventListener('input',moveLever);
lever.addEventListener('click',()=>{if(leverNotch===null)moveLever();});
function fullPower(which){return viewTrain===which&&leverNotch===4;}
function normalTopSpeed(type){if(town.trip)return (town.tripService==='local'?90:120)/3.6;return isMountain(town)?10:isIntercity(town)?intercityTrainSpeed(type):15;}
function cabTopSpeed(type){
 return fullPowerLimit(normalTopSpeed(type));
}
function cabAcceleration(which){
  const type=which===0?town.train:town.oppositeTrain;
  return tractionAcceleration(fullPower(which),type==='maglev'&&isIntercity(town));
}
function cabSpeed(state,which,limit,dt){
  if(leverNotch===null||viewTrain!==which||!state)return limit;
  return leverTarget(state.speed,leverNotch,limit,dt,cabAcceleration(which));
}
let last=performance.now(),lodTime=0;
const statsLabel=()=>town.trip?'特急の旅 · 20駅':isStationLoop(town)?`${loopName(town)} · ${loopStations(town).length}駅`:isMountain(town)?'登山鉄道 · 4駅 · 2両×2列車':`線路 ${town.rails.length} · 街 ${town.props.length}`+(town.rides?.length?' · のりもの '+town.rides.length:'');
function prepareSummitWarning(dt){
 const physical=summitCrossingState(lastVisual);
 const gate=gateRows.find(row=>row.mountain);
 if(gate&&adventureRunning(dt>0)){
  gate.adventure??=createCrossingWatch();
  if(gate.adventure({closed:gate.angle<=.05,open:gate.angle>=1&&!gate.alarm,train:physical.distance<=carLength/2}))adventure.award('crossing');
 }
 if(!gate?.timing)return physical.alarm;
 // Add an earlier warning, retaining the existing upper bound on how far the barrier can remain open.
 const warning=summitCrossingState(lastVisual,130);
 const change=advanceRealCrossing(gate,warning.alarm,dt);
 change.angle=Math.min(change.angle,1-physical.close);
 Object.assign(gate,change,{dir:warning.dir});
 return gate.alarm||gate.angle<1||physical.alarm;
}
// 12月1日〜25日だけ、サンタクロースのソリが空を通る（?santa=1 でいつでも確認できる）。読めなくてもゲームは続ける。
let santa=null;
const santaStill=new Set(['orbit','station','station-doors','crossing','crossing-person','trackside','bridge-town','cable-view','ropeway-view','ropeway-up','airport-gate','ship-deck']);
function santaRide(){
 if(santaStill.has(camMode))return null;
 if(camMode==='traffic'||camMode==='airliner'||camMode.endsWith('-ride'))return camera.position.toArray();
 const p=trainView(lastVisual,viewTrain===1)?.body;return p?[p[0],p[3]||0,-p[1]]:null;
}
{const today=new Date();if((today.getMonth()===11&&today.getDate()<=25)||new URLSearchParams(location.search).get('santa')==='1')import('./santa.mjs?v=santa-2').then(({createSanta})=>{santa=createSanta(scene,{calm:reducedCameraMotion.matches});}).catch(error=>console.warn('サンタクロースを よべませんでした',error));}
function animate(now){requestAnimationFrame(animate);const elapsed=(now-last)/1000,dt=Math.min(.06,elapsed);last=now;if(document.hidden||renderer.getContext().isContextLost())return;if(resizePending)resizeViewport();if(summitTrip||ferryTrip)santa?.hide();if(summitTrip){summitTrip.draw(dt);return;}if(ferryTrip){ferryTrip.draw(Math.min(.1,elapsed));return;}localUrbanAnchor?.userData.turnWheel?.(dt);wheelTick();localUrbanAnchor?.userData.spinMill?.(dt);const replayBefore=replayTime,clockRunning=!loadingModel&&!townSwitchBusy&&!townImportBusy&&!sceneReading&&!paintDraft&&mode!=='build';if(!replay&&clockRunning&&trainState.playing)simulationTime+=dt;if(!replay&&clockRunning&&isMountain(town))cableTime+=dt;cameraFrameDelta=clockRunning&&(replay?replayPlaying:trainState.playing)?dt:0;const roadKey=townStore.active;if(roadTownKey!==roadKey){roadDrive.reset();resetRoadView();roadTownKey=roadKey;}
 if(camMode==='airport-gate'&&clockRunning&&!replay&&(gateWalk.phase==='enter'||trainState.playing)){
   const ready=gateWalk.advance(Math.min(.25,elapsed));
   if(ready){
     if(townBlocked()||journeyCapturing)gateWalk.back();
     else boardFlight(ready==='plane'?'airliner':'heli-ride');
   }
 }
 if(onAirportFlight()||onShipDeck())shipFrame=voyageModule.shipPose(simulationTime);
 if(onAirportFlight()&&clockRunning&&trainState.playing&&isIsland(town)&&!replay){
   const timing=flightTiming();
   if(islandRenderer.boarding.active){
     islandRenderer.boarding.advance(Math.min(.1,elapsed));
     flightStartedAt=simulationTime;
   }else flightSeconds=Math.min(endOfFlight(timing),flightSeconds+Math.min(.25,elapsed));
   if(!returnFlight&&flightSeconds>=timing.offerStart-10)islandRenderer.prepareShip();
   if(!returnFlight&&!flightDecision&&flightSeconds>=timing.branchAt){flightDecision='island';choiceSeconds=timing.branchAt;}
   flightPose=voyageModule.voyagePose(flightKind(),flightSeconds,flightDecision==='ship',returnFlight,simulationTime,flightStartedAt);
   if(flightSeconds>=endOfFlight(timing)){
     if(!returnFlight&&flightDecision==='ship')enterShipDeck();
     else{enterBoardingGates();say('おかえりなさい。未来島空港に到着しました。');}
   }
 }
 if(islandRenderer?.visit&&clockRunning&&trainState.playing&&!replay){
   const changed=islandRenderer.visit.advance(Math.min(.25,elapsed));
   if(changed&&onShipDeck()){
     viewAdjustment=neutralAdjustment();$('#view-name').textContent=shipVisitLabel(islandRenderer.visit);
   }
 }
 if(shipInterior)shipInterior.tick(dt,lightingPhase);
 else if(freeWalking()&&clockRunning&&!replay){deckWalker.tick(dt);deckGuideTick();}
 if(islandRenderer?.visit)islandRenderer.visit.freePosition=freeWalking()&&!shipInterior?deckWalker.position:null;
 if(deckWalker?.suspended&&islandRenderer?.visit?.phase===freeResumePhase)resumeFreeWalk();
 tickRideAuto();
 syncFlightControls();
 if(clockRunning)crossingFlashTime+=dt;
 const showRoad=camMode==='traffic'&&trafficEnabled&&mode==='watch'&&!paintDraft&&!townSwitchBusy&&!sceneReading;
 roadControls.hidden=!showRoad;$('#road-drive').disabled=!!replay;
 if(roadDrive.driver&&(!showRoad||replay||selectedCar()!==roadDrive.driver.id))releaseRoad();
 const mountainRoadClosed=!replay&&isMountain(town)&&prepareSummitWarning(clockRunning?dt:0);
 if(!replay&&clockRunning&&!soundStationPreview&&trafficEnabled){
   const crossingTraffic=customTraffic?.crossings;
   const steps=new Map();
   roadDrive.tick(dt,(t,step,id)=>{
     if(crossingTraffic)steps.set(id,step);
     return isMountain(town)?advanceMountainRoadTime(t,step,mountainRoadClosed,id):t+step;
   });
   crossingTraffic?.tick(dt,steps);
 }
 if(!replay&&clockRunning&&!soundStationPreview&&(trafficEnabled||suspendedFleet))trafficTime=isMountain(town)?advanceMountainRoadTime(trafficTime,dt,mountainRoadClosed):trafficTime+dt;
  if(replay){if(replayPlaying){replayTime=Math.min(replay.frames.at(-1).t,replayTime+dt);if(replayTime>=replay.frames.at(-1).t){replayPlaying=false;ui()}}$('#seek').value=String(replayTime/replay.frames.at(-1).t*1000);applyVisual(replayVisual());if(town.trip||activeDistrict||isStationLoop(town)||freeStops.length)document.querySelector("#service-info").textContent="走行記録を再生中 · "+Math.round((trainView(lastVisual,viewTrain===1)?.speed||0)*3.6)+" km/h";}
  else if(route){
    const cruise=Number($('#speed').value);
    const departed=trainState;
    let safetySpeed=isIntercity(town)?intercitySpeedLimit(trainState.s+trainState.dir*14,trainState.dir,Infinity):Infinity;
    for(const g of gateRows){
      if(g.mountain)continue;
      const tracks=[{route,state:trainState,formation:effectiveFormation(town),carLength}];
      if(g.district)tracks.push({route:oppositeRoute,state:oppositeState,formation:effectiveFormation(town,true),carLength:oppositeCarLength});
      const trains=[];
      for(const [index,train] of tracks.entries()){
        const part=g.district?null:train.route.parts.find(p=>p.it.uid===g.uid);
        if(!g.district&&!part)continue;
        const cross=g.district?crossingDistance(train.route,index?CROSSING.outerY:CROSSING.y):
         part.start+(part.rev?part.r.length-g.offset:g.offset);
        trains.push({...train,cross});
      }
      const roadOccupied=customTraffic?.crossings?.hasVehicle(g);
      const step=clockRunning?dt:0;
      if(!g.timing){
        const crossing=advanceCrossing(g,trains,town.formation,step,carLength);
        g.warningTime=crossing.alarm?(g.warningTime||0)+step:0;
        if(crossing.alarm&&(roadOccupied||g.warningTime<.6))crossing.angle=g.angle;
        Object.assign(g,crossing);
      }
      g.dir=0;
      for(const t of trains){
        if(crossingDemand(t.route,t.state,t.formation,t.cross,t.carLength)){
          const sample=sampleRoute(t.route,t.cross);
          g.dir|=Math.cos(sample[2]-g.angleY)*t.state.dir>=0?1:2;
        }
      }
      if(g.timing)Object.assign(g,advanceRealCrossing(g,g.dir!==0,step,roadOccupied));
      if(!g.adventure)g.adventure=createCrossingWatch();
      if(adventureRunning(clockRunning)&&g.adventure({closed:g.angle<=.05,open:g.angle>=1&&!g.alarm,
        train:trains.some(t=>formationOccupiesDistance(t.route,t.state,t.formation,t.cross,t.carLength,.45,0))}))adventure.award('crossing');
      for(const t of trains){
        const ahead=distanceOnRoute(t.route,t.cross,t.state.s)*t.state.dir;
        if(ahead>0&&(g.angle>(g.timing?0:.05)||roadOccupied)){
          const brakingTarget=Math.sqrt(Math.max(0,5*(ahead-t.carLength/2-g.width/2-3)));
          safetySpeed=Math.min(safetySpeed,brakingTarget);
        }
      }
    }

    const mainLimit=cabSpeed(trainState,0,Math.min(safetySpeed,fullPower(0)?cabTopSpeed(town.train):cruise),dt),otherLimit=cabSpeed(oppositeState,1,Math.min(safetySpeed,fullPower(1)?cabTopSpeed(town.oppositeTrain):cruise),dt);
    const was=trainState.playing,wasMoving=movingForReverse();if(town.trip){
      if(clockRunning){
       const step=dt*Number($('#trip-rate').value);
       trainState=advanceTrip(trainState,step,mainLimit);
       oppositeState=advanceTrip({...oppositeState,playing:was},step,otherLimit);
       if(was&&!trainState.playing)ui();
      }
      const active=viewTrain===1?oppositeState:trainState;
      $('#service-info').textContent=clockText(trainState.elapsed)+' · '+tripLabel(active)+' · '+Math.round(active.speed*3.6)+' km/h';
    }else if(isSuspended(town)){
      if(clockRunning){
        trainState=advanceSuspended(trainState,dt,mainLimit,effectiveFormation(town));
        oppositeState=advanceSuspended({...oppositeState,playing:trainState.playing},dt,otherLimit,effectiveFormation(town,true));
        route=lineFor(trainState);oppositeRoute=lineFor(oppositeState);
      }
      const active=viewTrain===1?oppositeState:trainState;
      $('#service-info').textContent=camMode==='station'&&!autoCamera&&!replay?
        ('0'+(shiomiStop+1)+' '+suspendedStations[shiomiStop].name+' · 次は '+suspendedStations[(shiomiStop+1)%suspendedStations.length].name):
        active.stationPhase==='dwell'?suspendedStations[active.station].name+' · 停車中':('次は '+suspendedStations[active.station+active.dir].name+' · '+Math.round(active.speed*3.6)+' km/h');
    }else if(isStationLoop(town)){
      const stations=loopStations(town);
      if(clockRunning){
        trainState=stepLoop(trainState,dt,mainLimit,effectiveFormation(town),carLength,stations,route.length);
        if(isTokyo(town)||isIsland(town))oppositeState=stepLoop({...oppositeState,playing:trainState.playing},dt,otherLimit,effectiveFormation(town,true),oppositeCarLength,isIsland(town)?islandOuterStations:tokyoInnerStations,oppositeRoute.length);
      }
      const service=viewTrain===1?oppositeState:trainState,i=service.station;
      const inner=isIsland(town)?viewTrain===0:viewTrain===1;
      const line=inner?'内回り · ':'外回り · ';
      $('#service-info').textContent=onShipDeck()?(freeWalking()&&deckGuide&&deckWalker.guided?`${deckGuide.label}へ歩いています · あと${Math.max(1,Math.round(deckWalker.remaining))}m`:freeWalking()&&deckWalker.swimming?(deckWalker.diving?'水中 · 底を押して泳ぐ':'浮きの先は浅瀬 · 手をはなすと流れるよ'):
        freeWalking()&&deckWalker.atPool()?'プールサイド · ボタンで水に入れます':
        bridgeView?'操舵室 · 自動航行'+(trainState.playing?'中':'を一時停止'):viewingDeckPark?'帆船の周りは浅瀬 · 浮きまで泳げるよ':deckVisitActive()?shipVisitLabel(islandRenderer.visit):'甲板から未来島空港へ'):camMode==='airport-gate'?gateStatus():onAirportFlight()?
        islandRenderer?.boarding?.active?islandRenderer.boarding.label:(trainState.playing?(returnFlight?'未来島空港へ':flightDecision==='ship'?'沖の船へ':flightKind()==='plane'?'未来島遊覧便':'線路をめぐるヘリ'):'遊覧を一時停止中')+' · あと'+Math.ceil(endOfFlight(flightTiming())-flightSeconds)+'秒':
        isTokyo(town)&&camMode==='station'&&!autoCamera&&!replay?
          (tokyoViews[tokyoView]+' · 次は '+tokyoViews[(tokyoView+1)%tokyoViews.length]):
        isIsland(town)&&camMode==='station'&&!autoCamera&&islandStopIndex!==null?
          ('0'+(islandStopIndex+1)+' '+stations[islandStopIndex].name+' · 駅めぐり → '+stations[(islandStopIndex+service.dir+stations.length)%stations.length].name):
        isIsland(town)&&service.stationPhase==='dwell'?
          (line+stations[i].name+' · '+(i===airportIndex?'飛行機・ヘリに乗換':'次は '+stations[(i+service.dir+stations.length)%stations.length].name)):
        line+(service.stationPhase==='dwell'?stations[i].name+' · 停車中':('次は '+stations[(i+service.dir+stations.length)%stations.length].name+' · '+Math.round(service.speed*3.6)+' km/h'));
    }else if(isMountain(town)){if(clockRunning){const next=advanceMountainPair(trainState,oppositeState,mountainControl,dt,mainLimit,[carLength,oppositeCarLength],otherLimit);trainState=next.main;oppositeState=next.other;mountainControl=next.control;}route=mountainRoute(trainState);oppositeRoute=mountainRoute(oppositeState);const selected=viewTrain===1?oppositeState:trainState;const info=$('#service-info');
      const message=cableMode(camMode)?(cableStop==='頂上'?'山頂 · 森の美術館前／湖へ乗り換え':'見晴らし ⇄ 山頂'):
       ropewayMode(camMode)?(ropewayStop==='山頂'?'山頂 · ケーブルカー／湖へ乗り換え':'森の美術館前 ⇄ 山頂'):
       lakewayMode(camMode)?(lakewayStop==='湖'?'湖駅 · 桟橋から遊覧船へ':'山頂 ⇄ 地獄谷 ⇄ 湖'):
       camMode==='station'?'「駅めぐり」を押すと次の駅へ':
       camMode==='traffic'?(roadDrive.driver?'アクセル・ブレーキで速度を調整':'「運転する」で車の運転席へ'):mountainService(selected,viewTrain);
      if(info.textContent!==message)info.textContent=message;
    }else if(activeDistrict){trainState=advanceService(route,trainState,effectiveFormation(town),dt,mainLimit,carLength);oppositeState.playing=trainState.playing;oppositeState=advanceService(oppositeRoute,oppositeState,effectiveFormation(town,true),dt,otherLimit,oppositeCarLength);
      const info=$('#service-info'),message=districtStatus(trainState,oppositeState,viewTrain);
      if(info.textContent!==message)info.textContent=message;
     }else if(freeStops.length||twin){advanceFreeTrain(dt,mainLimit,otherLimit);}else{trainState=(town.intercityStations===1?advanceIntercityService:formationAdvance)(route,trainState,effectiveFormation(town),dt,mainLimit,carLength,.45,cabAcceleration(0));if(isIntercity(town)&&intercityFleet&&!loadingModel&&!paintDraft&&mode!=='build'){intercityFleet.advance(dt,trainState.playing,cabSpeed(oppositeState,1,fullPower(1)?cabTopSpeed(town.oppositeTrain):Infinity,dt),fullPower(1));oppositeState=intercityFleet.states[0];}}for(const s of[trainState,oppositeState])if(s?.dwellDuration===QUICK_DWELL+.3&&s.stationPhase!=='dwell')delete s.dwellDuration;if(wasMoving!==movingForReverse()){ui();}if(was&&!trainState.playing){finishJourney();say('線路の終わりで停止しました。方向を変えてもどれます。');ui()}
    if(adventureRunning(clockRunning))for(const id of adventureJourney.step(townStore.active,departed,trainState,dt))adventure.award(id);
    const visual=visualState(),moving=v=>[v,v?.opposite,...(v?.returnTrains||[])].some(t=>t?.speed>0),ending=isIntercity(town)&&moving(lastVisual)&&!moving(visual);applyVisual(visual);if(!soundStationPreview&&journeyCapturing&&journey&&(trainState.playing||moving(visual)||ending||rideUI.running())&&captureElapsed<600){captureElapsed=Math.min(600,captureElapsed+dt);if(captureElapsed>=nextCapture||ending){journey.frames.push({t:captureElapsed,...clone(visual)});nextCapture=captureElapsed+.1;}if(captureElapsed>=600){finishJourney();say('10分の走行記録を終えました。必要ならファイル保存してください。');}}
  }
  updateIntercity();
  cameraFrameDelta=cameraFollowDelta(replay?Math.max(0,replayTime-replayBefore):dt,{blocked:!clockRunning,replay:!!replay,running:replay?replayPlaying:trainState.playing,speed:trainView(lastVisual,viewTrain===1)?.speed||0});
  if(autoCamera){if(paintDraft||mode==='build'||townSwitchBusy||townImportBusy||sceneReading){invalidateAutoRecord(true);setAutoCamera(false);}else updateAutoCamera();}
  if(orbitGoal){if(mode!=='build')orbitGoal=null;else{const k=1-Math.exp(-dt*9);orbit.x+=(orbitGoal.x-orbit.x)*k;orbit.y+=(orbitGoal.y-orbit.y)*k;orbit.distance+=(orbitGoal.distance-orbit.distance)*k;if(Math.abs(orbitGoal.distance-orbit.distance)<.5&&Math.hypot(orbitGoal.x-orbit.x,orbitGoal.y-orbit.y)<.5){Object.assign(orbit,orbitGoal);orbitGoal=null;}}}
  if(troubleSpots.length)for(const m of markers.children)if(m.userData.trouble)m.material.opacity=m.userData.trouble*(.72+.28*Math.sin(now/170));
  updateSpeedBar();if(!lakeCruise)moveCamera(lastVisual);rideUI.update(camera,clockRunning?dt:0,lightingPhase,!!paintDraft,replay?lastVisual.rideTime??replayTime:null);if(tripWorld){
   tripWorld.visible=!paintDraft;
   if(!paintDraft){
    camera.getWorldDirection(tripViewDirection);
    updateTripLand(-camera.position.z,-tripViewDirection.z);
   }

  }ground.visible=!town.trip&&!town.land&&!isMountain(town)&&!isStationLoop(town);if(landScene){landScene.root.visible=!paintDraft;if(!paintDraft)landScene.update(town,camera);}
  if(suspendedRenderer){
    suspendedRenderer.root.visible=!paintDraft;
    if(!paintDraft)suspendedRenderer.update(replay?replayTime:simulationTime,lightingPhase,camera);
  }
  if(islandRenderer)islandRenderer.root.visible=!paintDraft;
  if(islandRenderer&&!paintDraft){
    const deck=onShipDeck(),boarding=islandRenderer.boarding;
    if(camMode==='airport-gate')boarding.gate(gateWalk.state());
    else if(!onAirportFlight())boarding.reset();
    const plane=camMode==='airliner'?flightPose:deck?voyageModule.voyagePose('plane',0,false,true,simulationTime):null;
    const heli=camMode==='heli-ride'?(boarding.active&&!returnFlight?airportHeli():flightPose):deck?voyageModule.voyagePose('heli',0,false,true,simulationTime):camMode==='airport-gate'?airportHeli():null;
    const deckPoint=plane&&shipFrame?voyageModule.worldToShip(plane,shipFrame):null;
    const surface=deckPoint&&Math.abs(deckPoint.x)<1200&&Math.abs(deckPoint.z)<300?voyageModule.shipDeckHeight:0;
    islandRenderer.update(lastVisual?.islandFlightTime??simulationTime,lastVisual?.body,lastVisual?.opposite?.cars?.[0]?.body,plane,heli,surface,insideHeli(),lightingPhase);
  }
  if(tokyoRenderer&&!townSwitchBusy&&!sceneReading){
    const body=trainView(lastVisual,viewTrain===1)?.body;
    const tour=camMode==='station'&&!autoCamera&&(!replay||!undergroundStationAt(body));
    const view=tokyoRenderer.update(body,camMode,!!paintDraft,lightingPhase,tour,camera.position);
    if(view&&!paintDraft){
      if(!tokyoRenderer.trainVisible(lastVisual?.cars,body,view.overview))trainRoot.visible=false;
      if(!tokyoRenderer.trainVisible(lastVisual?.opposite?.cars,body,view.overview))oppositeRoot.visible=false;
    }
  }
  if(mountainRenderer){mountainRenderer.root.visible=!paintDraft;mountainRenderer.update(camMode,replay?{owner:lastVisual.mountainSignal?0:null}:mountainControl,replay?[{trip:lastVisual.mountainSignal}]:[trainState,oppositeState],lastVisual,replay?replayTime:simulationTime,cableCarClock(),ropewayClock());// Riding the big ropeway loads the lake map (so the transfer at the summit is ready); it is shown only on the lake
  // ropeway, so the ground it replaces changes at the transfer's camera cut, never in front of the rider.
  const lakeOn=isMountain(town)&&lakewayMode(camMode)&&!paintDraft;if(lakeOn||(isMountain(town)&&camMode==='ropeway-ride'&&!paintDraft))ensureLakeway();if(lakeway){if(lakeOn!==lakewayShown){lakewayShown=lakeOn;lakeway.world.setShown(lakeOn);}if(lakeOn)lakeway.world.update(lakewayClock(),camMode==='lakeway-ride'||transferWatch==='lakeway'?lakewayCabin:-1);}}updateCableTransfer();if(isIntercity(town)){const p=trainView(lastVisual,viewTrain===1)?.body||[200,0];townRoot.visible=!paintDraft&&(!intercityLocked||intercityZone(p).tunnel);distant.visible=false;ground.position.set(p[0],-.5,-p[1]);scene.fog.near=intercityLocked?200:600;scene.fog.far=intercityLocked?850:1500;sun.position.x=p[0]-140;sun.position.z=-p[1]+110;sun.target.position.set(p[0],0,-p[1]);}else{ground.position.set(0,-.5,0);scene.fog.near=isIsland(town)?1550:800;scene.fog.far=isIsland(town)?(onAirportFlight()||onShipDeck()?11700:6500):2400;
  if((mode==='build'||camMode==='orbit')&&camera.position.y>800&&!paintDraft&&!isIsland(town)&&!isMountain(town)&&!isStationLoop(town)){
    scene.fog.near=Math.max(800,orbit.distance*1.25);scene.fog.far=Math.max(2400,scene.fog.near+1600);
  }
  if(lakewayShown&&isMountain(town)){scene.fog.near=1300;scene.fog.far=4300;}const dusk=lightingPhase==='sunset';sun.position.set(dusk?-100:-140,dusk?75:240,dusk?180:110);sun.target.position.set(200,0,-140);}updateTrainSound();if(now-lodTime>500&&!document.body.classList.contains("in-lesson")){lodTime=now;for(const b of buildingBatches){b.items.forEach((p,i)=>{const near=!light&&Math.hypot(camera.position.x-p.pose[0],camera.position.z+p.pose[1])<700;dummy.position.set(p.pose[0],-.45,-p.pose[1]);dummy.rotation.set(0,p.pose[2],0);dummy.scale.set(near?1:0,near?p.scale:0,near?1:0);dummy.updateMatrix();b.mesh.setMatrixAt(i,dummy.matrix);dummy.scale.set(near?0:1,near?0:p.scale,near?0:1);dummy.updateMatrix();b.far.setMatrixAt(i,dummy.matrix)});b.mesh.instanceMatrix.needsUpdate=true;b.far.instanceMatrix.needsUpdate=true;}}
  if(isIntercity(town)&&lightingPhase==='day'&&!light)natureSky.prepare();natureSky.update(scene,night?nightSky:lightingPhase==='sunset'?sunsetSky:daySky,{intercity:isIntercity(town),day:lightingPhase==='day',light,editing:mode==='build'||!!paintDraft,body:trainView(lastVisual,viewTrain===1)?.body,camera:camera.position.toArray(),stations:town.intercityStations===1,viewKey:viewTrain+'/'+camMode});
  if(tripWorld){
   tripSky??=createTripSky(scene,daySky,sunsetSky,nightSky);
   const hour=15+(lastVisual?.tripTime||0)*16/tripPlans.express.duration;
   const daylight=tripSky.at(hour),period=daylight.period;
   if(period!==lastTripPhase){
    manualTripPeriod=null;lastTripPhase=period;
    setLighting(period==='夜'?'night':['夕方','薄暮','夜明け'].includes(period)?'sunset':'day');
    $('#period-label').textContent=({'夜明け':'DAWN','朝':'MORNING','昼':'DAYLIGHT','夕方':'GOLDEN HOUR','薄暮':'TWILIGHT','夜':'NIGHT'})[period]+' / '+period;
   }
   const skyTime=manualTripPeriod===null?daylight:tripSky.at(lightingPhase==='night'?0:lightingPhase==='sunset'?17.65:12);
   tripSky.mesh.visible=true;
   tripSky.update(skyTime,sun,ambient,renderer);scene.background=null;
  }
  if(islandRenderer?.shipVisible&&!shipInterior){
    islandRenderer.showBridge(bridgeView&&onShipDeck(),clockRunning&&trainState.playing);
    islandRenderer.updateShip(camera.position,shipFrame,simulationTime,lightingPhase);
  }
  farTrains.update(!!islandRenderer?.farDetail,[carParts,oppositeParts]);
  syncCruiseEntry();syncFerry();
  const cruiseScene=lakeCruise?.tick(Math.min(.12,elapsed),camera,lightingPhase,renderer);
  if(layingTrack)trainRoot.visible=oppositeRoot.visible=districtRoot.visible=false;
  if(gateRows.length&&!cruiseScene&&!shipInterior)lightTownGates();
  santa?.update({dt:Math.min(.1,elapsed),camera,phase:lightingPhase,view:camMode+'/'+viewTrain,ride:santaRide(),active:$('#loading').hidden&&mode!=='build'&&!paintDraft&&!townSwitchBusy&&!townImportBusy&&!sceneReading&&!cruiseScene&&!shipInterior&&!document.body.classList.contains('in-lesson')});
  if(cruiseScene)renderer.render(cruiseScene,camera);
  else renderer.render(shipInterior?.scene||scene,camera);frameCount++;
  // 最初の絵が本当に描き終わるまで読み込み表示を残す（readPixels で描画の完了を待つ）。
  if(bootFrames>=0&&++bootFrames>=3){bootFrames=-1;try{const gl=renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));}catch{}if($('#stats').textContent==='準備中')$('#stats').textContent=statsLabel();$('#loading').hidden=true;resumePier();}
  if(previewJob)rememberPreview(now);
  if(now>=nextStopCheck){
    nextStopCheck=now+250;
    if(canvas.dataset.view!==camMode)canvas.dataset.view=camMode;
    nextStop(trainState.playing,trainState.speed,trainState.stationPhase==='dwell');
  }
  if(now-lastStats>1000){if(journeyCapturing)$('#replay-info').textContent='記録中 · '+Math.floor(captureElapsed)+'秒（最大10分）';fps=Math.round(frameCount*1000/(now-lastStats));frameCount=0;lastStats=now;$('#stats').textContent=`${statsLabel()} · ${fps} fps`;canvas.dataset.telemetry=JSON.stringify({sky:natureSky.status,intercity:isIntercity(town)?{...intercityZone(lastVisual?.body),locked:intercityLocked,lanes:4,trains:[lastVisual,lastVisual?.opposite,...(lastVisual?.returnTrains||[])].filter(Boolean).map(v=>({body:v.cars?.[0]?.body,speed:v.speed,count:v.cars?.length})),meeting:intercityFleet?.meeting}:null,arrivalCity:intercityRenderer?.cityStats(),mountain:isMountain(town)?{leg:trainState.leg,trip:trainState.trip,facing:trainState.facing,s:trainState.s,stop:trainState.stopKind,label:trainState.label,waiting:trainState.waiting,owner:mountainControl.owner,other:oppositeState,cars:lastVisual?.cars}:null,autoCamera,director:cameraDirectorTelemetry(),doors:{main:doorOpening(lastVisual?.service,lastVisual?.speed),opposite:doorOpening(lastVisual?.opposite?.service,lastVisual?.opposite?.speed),leaves:carParts.map(c=>c.doors?.map(d=>({side:d.userData.side,x:d.position.x}))||[])},camera:{train:viewTrain+1,body:trainView(lastVisual,viewTrain===1)?.body,speed:trainView(lastVisual,viewTrain===1)?.speed,mainVisible:trainRoot.visible,otherVisible:oppositeRoot.visible,mode:camMode,fov:camera.fov,position:camera.position.toArray(),direction:camera.getWorldDirection(new T.Vector3()).toArray()},traffic:(trafficEnabled||suspendedFleet)?traffic.frame:[],trafficTime:lastVisual?.trafficTime,fps,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,body:lastVisual?.body,speed:lastVisual?.speed,routeLength:route?.length,closed:route?.closed,district:activeDistrict,phase:lightingPhase,station:trainState.stationPhase,dwell:trainState.dwell,opposite:oppositeState?{s:oppositeState.s,speed:oppositeState.speed,phase:oppositeState.stationPhase}:null,trainModels:{main:trainRoot.userData.train,opposite:oppositeRoot.userData.train,mainCars:carParts.length,oppositeCars:oppositeParts.length,carLength,oppositeCarLength},warnings,frames:journey?.frames.length||0,replay:!!replay,gates:gateRows.map(g=>({uid:g.uid,angle:g.angle,alarm:g.alarm,dir:g.dir,kind:g.config.kind,sound:g.config.sound,name:g.config.name,x:g.x,y:g.y}))});if(recording)$('#record-time').textContent=` ${Math.floor((now-recordStart)/1000)}秒 / 30秒`;}
}
const trafficPicker=document.createElement('label');trafficPicker.id='traffic-picker';
const trafficCaption=document.createElement('span');trafficCaption.textContent=`車を選ぶ（全${VEHICLE_IDS.length}種類）`;
const mountainTrafficPicker=document.createElement('select');
mountainTrafficPicker.id='mountain-traffic-vehicle';
mountainTrafficPicker.setAttribute('aria-label','ながめる車');
mountainTrafficPicker.add(new Option('観光バス',MOUNTAIN_BUS_ID));
mountainTrafficPicker.add(new Option('マイクロバス',MOUNTAIN_MINIBUS_ID));
mountainTrafficPicker.add(new Option('軽ボックス','nbox'));
mountainTrafficPicker.add(new Option('キャンピングカー',MOUNTAIN_CAMPER_ID));
mountainTrafficPicker.onchange=()=>{
 mountainTrafficVehicle=mountainTrafficPicker.value;
 syncTrafficChoice();setCamera('traffic');
};
trafficPicker.append(trafficCaption,$('#traffic-vehicle'));$('#camera-scroll').prepend(trafficPicker);
$('#traffic-view').after(mountainTrafficPicker);
$('#file-menu .menu-grid').insertBefore($('#traffic-settings'),$('#menu-quality'));
$('#traffic-vehicle').onchange=async()=>{
 const next=Number($('#traffic-vehicle').value),id=VEHICLE_IDS[next],previous=town.trafficVehicles,ids=selectedVehicles(previous),oldView=trafficVehicle,owner=town,ticket=sceneLoadTicket;
 if(trafficSelecting||!trafficEnabled||isMountain(town)||!id){syncTrafficChoice();return;}
 if(ids.includes(id)){trafficVehicle=next;setCamera('traffic');return;}
 if(townSwitchBusy||townImportBusy||sceneReading||replay||recording||recordStarting||paintDraft){syncTrafficChoice();return;}
 trafficSelecting=true;ui();say('選んだ車を準備しています…');
 try{
  await traffic.select([...ids,id]);
  if(town!==owner||ticket!==sceneLoadTicket)return;
  town.trafficVehicles=selectedVehicles([...ids,id]);
  if(!await persist())throw Error('save');
  trafficVehicle=next;if(journeyCapturing)finishJourney();setCamera('traffic');say('選んだ車が街を走ります。');
 }catch(e){
  if(town!==owner||ticket!==sceneLoadTicket)return;
  town.trafficVehicles=previous;trafficVehicle=oldView;await traffic.select(ids);
  if(town===owner&&ticket===sceneLoadTicket)say('車を読みこむか保存することができませんでした。もう一度選んでください。');
 }finally{trafficSelecting=false;syncTrafficChoice();ui();}
};
function syncTrafficChoice(){
 const mountain=isMountain(town),ids=customTown?(customTraffic?.ids??[]):selectedVehicles(town?.trafficVehicles),available=trafficEnabled&&(mountain||ids.length>0);
 const selectedCount=customTown?townCarIds(town).length:ids.length;
 document.querySelector("#traffic-settings").textContent=`走る車の台数 ${selectedCount}/${VEHICLE_IDS.length}`;
 document.querySelector("#traffic-settings").setAttribute("aria-label",`走る車を選ぶ：全${VEHICLE_IDS.length}種類から${selectedCount}台を選んでいます`);
 for(const button of roadControls.querySelectorAll('[data-steer]'))button.hidden=customTown;
 $('#edit-traffic-settings').hidden=!customTown&&!activeDistrict;
 $('#edit-traffic-settings').disabled=trafficSelecting||!!replay||!!recording||!!paintDraft;
 $('#traffic-settings').hidden=!customTown&&!activeDistrict;$('#traffic-settings').disabled=!!replay||!!recording||!!paintDraft||trafficSelecting;
 trafficPicker.hidden=!trafficEnabled||mountain;$('#traffic-vehicle').hidden=trafficPicker.hidden;$('#traffic-vehicle').disabled=mountain||trafficSelecting||!!paintDraft;$('#traffic-view').hidden=!available;
 mountainTrafficPicker.hidden=!mountain||!trafficEnabled;mountainTrafficPicker.disabled=!!paintDraft;
 mountainTrafficPicker.value=mountainTrafficVehicle;
 const busView=mountain&&mountainTrafficVehicle===MOUNTAIN_BUS_ID;
 const viewLabel=mountain?`${mountainTrafficPicker.selectedOptions[0].textContent}をながめる`:'車をながめる';
 const viewImage=busView?'assets/views/mountain-tour-bus.webp':'assets/views/traffic.webp';
 $('#traffic-view span').textContent=viewLabel;
 const image=$('#traffic-view img');if(image.getAttribute('src')!==viewImage)image.setAttribute('src',viewImage);
 if(camMode==='traffic')$('#view-name').textContent=viewLabel;
 if(mountain)return;
 trafficCaption.textContent=trafficSelecting?'車を準備中…' :`車を選ぶ（全${VEHICLE_IDS.length}種類）`;
 for(const option of $('#traffic-vehicle').options){option.hidden=customTown&&!ids.includes(VEHICLE_IDS[Number(option.value)]);option.disabled=(!!replay||!!recording||recordStarting)&&!ids.includes(VEHICLE_IDS[Number(option.value)]);}
 if(!ids.includes(VEHICLE_IDS[trafficVehicle]))trafficVehicle=ids.length?VEHICLE_IDS.indexOf(ids[0]):0;
 $('#traffic-vehicle').value=ids.length?String(trafficVehicle):'';if(!available&&camMode==='traffic')setCamera('front-exterior');
}
const crossingSite=$('#town-crossing-site'),crossingKind=$('#town-crossing-kind'),crossingSound=$('#town-crossing-sound'),crossingStatus=$('#town-crossing-status');
const crossingPreviewButton=$('#town-crossing-preview');
let crossingSources=[],crossingTarget=null,crossingPreview=null;
function stopCrossingPreview(){
 if(!crossingPreview)return;
 clearTimeout(crossingPreview.timer);
 crossingPreview.gain?.disconnect();
 crossingPreview=null;
 crossingPreviewButton.textContent='試聴';
 crossingPreviewButton.setAttribute('aria-pressed','false');
}
crossingPreviewButton.onclick=async()=>{
 if(crossingPreview){stopCrossingPreview();return;}
 const preview={index:Number(crossingSound.value),beat:0,timer:null,gain:null};
 crossingPreview=preview;
 crossingPreviewButton.textContent='音を止める';
 crossingPreviewButton.setAttribute('aria-pressed','true');
 try{
   await ensureAudio(false);
   if(crossingPreview!==preview)return;
   preview.gain=audioContext.createGain();
   preview.gain.connect(audioContext.destination);
   function playBeat(){
     if(crossingPreview!==preview)return;
     if(preview.beat===4){stopCrossingPreview();return;}
     const interval=strike(audioContext,preview.gain,preview.index,preview.beat++,.65);
     preview.timer=setTimeout(playBeat,1000*(preview.beat===4?Math.max(.7,interval):interval));
   }
   playBeat();
 }catch{
   if(crossingPreview!==preview)return;
   stopCrossingPreview();
   crossingStatus.textContent='試聴できませんでした。もう一度押してください。';
 }
};
crossingDialog.addEventListener('close',stopCrossingPreview);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCrossingPreview();});
crossingSound.onchange=stopCrossingPreview;
function crossingOptions(rows){
 return rows.map(([value,label])=>new Option(label,value));
}
function crossingOptionGroup(label,rows){
 const group=document.createElement('optgroup');
 group.label=label;
 group.append(...crossingOptions(rows));
 return group;
}
let previewRevision=0;
const gatePicture=$('#town-gate-picture');
async function drawGateChoice(){
 const revision=++previewRevision;
 const source=crossingSources[Number(crossingKind.value)];
 const place=crossingTarget;
 gatePicture.hidden=true;
 try{
   const [{drawGate},lens]=await Promise.all([import('./town-gate-picture.mjs?v=town-lens-1'),loadLenses()]);
   if(revision!==previewRevision||!crossingDialog.open)return;
   drawGate(renderer,gatePicture,source,place,makeGate,lens);
   gatePicture.hidden=false;
 }catch(error){console.warn('ふみきりの見本を表示できませんでした',error);}
}
function showCrossingSelection(){
 stopCrossingPreview();
 crossingTarget=gateRows.find(g=>String(g.uid)===crossingSite.value);
 if(!crossingTarget)return;
 const config=crossingTarget.config;
 const originals=presets.slice(0,FIRST_REAL_CROSSING),references=presets.slice(FIRST_REAL_CROSSING);
 const works=crossingWorks(window.localStorage);
 crossingSources=[config,...originals,...works,...references];
 const originalRows=originals.map(({name},i)=>[1+i,name]);
 const worksRows=works.map(({name},i)=>[1+originals.length+i,name]);
 const referenceRows=references.map(({name},i)=>[1+originals.length+works.length+i,name]);
 const groups=[
   ...crossingOptions([[0,`いまの形 · ${config.name||presets[config.kind].name}`]]),
   crossingOptionGroup('実物をお手本に',referenceRows),
   crossingOptionGroup('オリジナル',originalRows)
 ];
 if(worksRows.length)groups.push(crossingOptionGroup('工房の作品',worksRows));
 crossingKind.replaceChildren(...groups);
 crossingSound.value=String(config.sound);
 crossingStatus.textContent='';
 drawGateChoice();
}
function openCrossingDialog(preferred){
 if(!gateRows.length||townBlocked()||journeyCapturing||crossingSaving)return;
 crossingSite.replaceChildren(...crossingOptions(gateRows.map(g=>[g.uid,g.label])));
 if(preferred)crossingSite.value=String(preferred.uid);
 const audioRows=sounds.map((name,i)=>[i,name]);
 crossingSound.replaceChildren(
   crossingOptionGroup('実物をお手本に',audioRows.slice(FIRST_REAL_CROSSING_SOUND)),
   crossingOptionGroup('オリジナル',audioRows.slice(0,FIRST_REAL_CROSSING_SOUND))
 );
 showCrossingSelection();
 crossingDialog.showModal();
}
$('#town-crossing-settings').onclick=()=>openCrossingDialog(chosenCrossing);
$('#edit-crossing-settings').onclick=()=>openCrossingDialog(selectedGate()||chosenCrossing);
crossingSite.onchange=showCrossingSelection;
crossingKind.onchange=()=>{stopCrossingPreview();crossingSound.value=String(crossingSources[Number(crossingKind.value)].sound);drawGateChoice();};
for(const [id,step] of [['gate-prev',-1],['gate-next',1]]){
 $('#'+id).onclick=()=>{
   const options=[...crossingKind.options].slice(1);
   const index=options.findIndex(option=>option.value===crossingKind.value);
   crossingKind.value=options[index<0?(step===1?0:options.length-1):(index+step+options.length)%options.length].value;
   crossingKind.onchange();
 };
}
$('#town-crossing-cancel').onclick=()=>crossingDialog.close();
crossingDialog.addEventListener('cancel',e=>{if(crossingSaving)e.preventDefault();});
$('#town-crossing-apply').onclick=async()=>{
 const row=crossingTarget;
 if(!gateRows.includes(row)||crossingSaving)return;
 const previous=row.owner.crossing;
 const source=crossingSources[Number(crossingKind.value)];
 const name=presets.includes(source)?undefined:source.name;
 const next=crossingConfig({...source,name,sound:Number(crossingSound.value)},row.kind);
 stopCrossingPreview();
 crossingSaving=true;
 for(const control of crossingDialog.querySelectorAll('button,select'))control.disabled=true;
 crossingStatus.textContent='保存しています…';
 const previousTown=clone(town);
 row.owner.crossing=next;
 try{
   if(!await persist()){
     if(previous===undefined)delete row.owner.crossing;
     else row.owner.crossing=previous;
     crossingStatus.textContent='保存できませんでした。空き容量を確認してから、もう一度お試しください。';
     return;
   }
   history.push(previousTown);if(history.length>60)history.shift();future=[];
   setCrossingEquipment(row);
   chosenCrossing=row;
   if(next.kind!==crossingSources[0].kind||source!==crossingSources[0])window.dispatchEvent(new CustomEvent('rail-crossing',{detail:{action:'kind',value:next.kind}}));
   if(next.sound!==crossingSources[0].sound)window.dispatchEvent(new CustomEvent('rail-crossing',{detail:{action:'sound',value:next.sound}}));
   crossingDialog.close();
   if(mode!=='build')setCamera('crossing');
   say('ふみきりを保存しました。');
 }finally{
   crossingSaving=false;
   for(const control of crossingDialog.querySelectorAll('button,select'))control.disabled=false;
   ui();
 }
};
$('#edit-traffic-settings').onclick=()=>$('#traffic-settings').click();
$('#traffic-settings').onclick=()=>{const ids=townCarIds(town);$('#traffic-checks').replaceChildren();for(const option of $('#traffic-vehicle').options){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.value=VEHICLE_IDS[Number(option.value)];input.checked=ids.includes(input.value);label.append(input,document.createTextNode(option.textContent));$('#traffic-checks').append(label);}$('#traffic-settings-status').textContent=customTown?(town.props.some(p=>ROAD_TYPES.includes(p.type))?customHint(ids):'先に車を選べます。道路を置くと走り始めます。'):'0台にすると、車は走りません。';$('#traffic-settings-dialog').showModal();};
$('#traffic-settings-cancel').onclick=()=>$('#traffic-settings-dialog').close();
$('#traffic-settings-dialog').addEventListener('cancel',e=>{if(trafficSelecting)e.preventDefault();});
$('#traffic-settings-apply').onclick=async()=>{
 const ids=$$('#traffic-checks input:checked').map(e=>e.value),previous=town.trafficVehicles;trafficSelecting=true;for(const e of $$('#traffic-settings-dialog button,#traffic-checks input'))e.disabled=true;$('#traffic-settings-status').textContent='選んだ車を準備しています…';
 try{if(customTown){if(!await prepareCustomCars(ids))return;}else await traffic.select(ids);town.trafficVehicles=ids;if(!await persist())throw Error('保存できませんでした。スマホ・パソコンの空き容量を確認してください。');if(trainState.playing)startJourney();syncTrafficChoice();$('#traffic-settings-dialog').close();say(ids.length?(customTown?customHint(ids):`${ids.length}台の車を走らせます。`):'車の走行を止めました。');}
 catch(e){town.trafficVehicles=previous;if(customTown)await prepareCustomCars(townCarIds(town));else await traffic.select(selectedVehicles(previous));$('#traffic-settings-status').textContent='車の読みこみまたは保存ができませんでした。選んだものは変えていません。もう一度お試しください。';}
 finally{trafficSelecting=false;for(const e of $$('#traffic-settings-dialog button,#traffic-checks input'))e.disabled=false;ui();}
};
$('#mode-watch').onclick=()=>setMode('watch');$('#mode-build').onclick=()=>openTownChooser();$('#mode-memories').onclick=()=>{setMode('memories')};$('#editor-close').onclick=()=>setMode('watch');$('#memories-close').onclick=()=>setMode('watch');
$$('[data-camera]').forEach(b=>b.onclick=()=>setCamera(b.dataset.camera));$$('[data-category]').forEach(b=>b.onclick=()=>{landUI?.clear();firstFieldRail=null;selectedRoadPort=null;selected=null;category=b.dataset.category;updateMarkers();ui();tool=null;connectorMode=false;connectorStart=null;stationTool=false;$$('[data-category]').forEach(x=>x.classList.toggle('active',x===b));palette()});
$('#select-tool').onclick=()=>{selected=null;selectedRoadPort=null;updateMarkers();ui();landUI?.clear();firstFieldRail=null;tool=null;connectorMode=false;connectorStart=null;stationTool=false;palette();$$('#palette button').forEach(b=>b.classList.remove('active'));say('建物・道路・線路をタップして選んでください。')};$('#rotate').onclick=()=>applyProp(p=>p.pose[2]+=Math.PI/2);$('#height').onchange=()=>{if(selected?.kind==='prop')applyProp(p=>p.scale=Number($('#height').value))};$('#tint').onchange=()=>{if(selected?.kind==='prop')applyProp(p=>p.tint=$('#tint').value)};
$('#duplicate').onclick=()=>{if(selected?.kind!=='prop'){say('複製する建物や道路を選んでね。');return;}if(town.props.length>=propLimit(town)){say('建物・道路・木は合計'+propLimit(town)+'個まで置けます。');return;}const source=town.props.find(p=>p.uid===selected.uid);if(!source)return;const p=clone(source);p.uid=Math.max(0,...town.props.map(p=>p.uid))+1;p.pose[0]+=20;if(!fieldAllows({props:[p]}))return;remember();tool=null;stationTool=false;connectorMode=false;connectorStart=null;firstFieldRail=null;landUI?.clear();town.props.push(p);selected={kind:'prop',uid:p.uid};changed('複製しました。次の場所をタップして移動できます。')};
$('#delete').onclick=()=>{if(!selected){say('消す部品を先に選んでください。');return}if(selected.kind==='station'){removeSelectedStation();return;}remember();const key=selected.kind==='prop'?'props':'rails';town[key]=town[key].filter(p=>p.uid!==selected.uid);let message='部品を消しました。「もどす」で復元できます。';
 if(key==='rails'&&town.stations?.length){const next=stationsAfterRailRemoval(town.stations,selected.uid,town.rails,KIT);if(next.changed){setStations(next.stations);message=STATION_TEXT.railChanged;}}
 selected=null;changed(message)};
$('#undo').onclick=()=>{if(!history.length)return;future.push(clone(town));town=history.pop();selected=null;changed('1手前にもどしました。');loadTrain(town.train)};$('#redo').onclick=()=>{if(!future.length)return;history.push(clone(town));town=future.pop();selected=null;changed('やり直しました。');loadTrain(town.train)};
$('#switch').onclick=()=>{const it=selected?.kind==='rail'?town.rails.find(p=>p.uid===selected.uid):null;if(!it||!it.piece.startsWith('turnout')){say('先に分岐レールを選んでください。');return}const p=route.parts.find(p=>p.it.uid===it.uid);if(p&&Math.abs(distanceOnRoute(route,p.start+p.r.length/2,trainState.s))<p.r.length/2+11){say('電車が分岐に乗っているため、切りかえできません。');return}remember();it.branch=it.branch==='C'?'B':'C';changed(it.branch==='C'?'分岐先を曲線側に切りかえました。':'分岐先を直進側に切りかえました。',true)};
$('#next-port').onclick=()=>{if(!ports.length)return;selectedPort=ports[(ports.findIndex(p=>p.key===selectedPort)+1)%ports.length].key;updateMarkers();palette();say('接続先を変えました。')};$('#zoom-in').onclick=()=>zoomView(1/1.25);$('#zoom-out').onclick=()=>zoomView(1.25);$('#fit').onclick=()=>{if(mode==='build'){if(isIntercity(town))fit();else fitEdit();return;}fit();setCamera('orbit')};
$('#play').onclick=async()=>{if(mode==='build'&&rideUI.drawing()){say('先にコースを完成させるか、「やめる」を押してね。');return;}if(!replay&&town.rides?.length&&!town.rails.length&&rideUI.play())return;if(loadingModel){say('電車を読みこみ中です。');return}if(replay){if(replayTime>=replay.frames.at(-1).t)replayTime=0;replayPlaying=!replayPlaying;soundscape?.reset();ui();return}if(warnings){if(mode!=='build'&&!replay&&!recording)setMode('build');say('まだ しゅっぱつ できないよ。'+troubleText,true);return}if(!formationFitsRoute(route,effectiveFormation(town),carLength)||twin&&!formationFitsRoute(oppositeRoute,effectiveFormation(town,true),oppositeCarLength)){say('電車をのせるには、線路をもう少し長くつないでください。',true);return}if(mode==='build')setMode('watch');if(town.trip&&!trainState.playing&&(trainState.dir>0?trainState.t>=tripPlans[trainState.kind].duration:trainState.t<=0))resetTrip(trainState.dir<0);trainState.playing=!trainState.playing;if(trainState.playing){quickDeparture();void recordTrainUsage('used',[selectedTrainId(town,trainLibrary),...(hasSecondTrain()?[selectedTrainId(town,trainLibrary,true)]:[])]);if(camMode==='front'&&leverView&&leverNotch!==null&&leverNotch<=0&&(viewTrain===1?oppositeState:trainState).speed<.1)say('レバーを上に動かすと、電車が走るよ。');else if(camMode!=='front')say('出発進行。下の絵カードで、車窓や運転席からの景色を選べます。');else if(/発車できます|発車ボタンで走ります|レバーを上に/.test($('#toast').textContent))$('#toast').classList.add('toast-away');}else finishJourney();if(audioEnabled)await ensureAudio();ui()};
$('#reverse').onclick=()=>{if(isMountain(town)||isStationLoop(town))return;if(movingForReverse()||replay)return;if(town.intercityStations===1&&intercityFleet?.visual().some(v=>v.speed>.1)){say('停止ボタンで全ての列車を止めてから、方向を変えてください。');return;}if(town.trip){trainState.dir*=-1;oppositeState.dir*=-1;}else if(twin){trainState=reverseFreeService(route,trainState,effectiveFormation(town),carLength,freeStops);oppositeState=reverseFreeService(oppositeRoute,oppositeState,effectiveFormation(town,true),oppositeCarLength,twinStops);}else if(activeDistrict){trainState=reverseService(route,trainState,effectiveFormation(town),carLength);oppositeState=reverseService(oppositeRoute,oppositeState,effectiveFormation(town,true),oppositeCarLength);}else{if(town.intercityStations===1)trainState=intercityFleet?intercityFleet.reverseMain(trainState,effectiveFormation(town)):reverseIntercityService(trainState,effectiveFormation(town),carLength,route);else if(freeStops.length)trainState=reverseFreeService(route,trainState,effectiveFormation(town),carLength,freeStops);else if(isLocomotive(town.train))trainState=reverseService(route,trainState,effectiveFormation(town),carLength);else trainState.dir*=-1;if(isIntercity(town)){if(town.intercityStations===1&&intercityFleet)intercityFleet.reverse();else intercityFleet=createIntercityTraffic(route,trainState,effectiveFormation(town),carLength,effectiveFormation(town,true),oppositeCarLength,isHighSpeed(town.train),town.intercityStations===1,intercityTrainSpeed(town.train),{main:town.train,other:town.oppositeTrain||town.train});oppositeRoute=intercityFleet.routes[0];oppositeState=intercityFleet.states[0];}}ui();say(trainState.playing?'進行方向を変えました。':'進行方向を変えました。発車ボタンで走ります。')};$('#speed').oninput=()=>updateSpeedBar();async function selectTrain(field,value){
 if(townSwitchBusy||townImportBusy||sceneReading||replay||recording||loadingModel||paintBaseTown){ui();return;}
 invalidateAutoRecord(false);resetDirector();const previous=clone(town),other=field==='oppositeTrain',entry=trainLibrary.find(e=>e.id===value);
 if(!selectableModel(town,entry?.type||value)||(!entry&&!Object.hasOwn(TRAIN_TYPES,value))){ui();return;}
 if(isMountain(town)&&!mountainTypeAllowed(entry?.type||value)){say('登山鉄道では新幹線とリニアは選べません。');ui();return;}
 trainState.playing=false;trainState.speed=0;if(oppositeState){oppositeState.playing=false;oppositeState.speed=0;}finishJourney();
 town=entry?applySavedTrain(town,entry,other):applyBaseTrain(town,value,other);
 try{await loadTrain(town.train);if(!await persist())throw Error('storage');if(entry)await recordTrainUsage('used',[entry.id]);}catch(e){town=previous;await loadTrain(town.train);ui();say('選んだものを保存できなかったため、以前の電車にもどしました。');}
}

const prototypePicker=$('#workshop-prototype');
const prototypeGallery=$('#prototype-gallery');
prototypeGallery.ontoggle=()=>{
 if(!prototypeGallery.open)return;
 const grid=$('#prototype-pictures');grid.replaceChildren();
 for(const option of Array.from(prototypePicker.options).slice(1)){
  const button=document.createElement('button'),image=document.createElement('img');
  image.src='./assets/workshop-prototypes/'+option.value+'.webp';image.alt='';image.loading='lazy';
  image.style.cssText='display:block;width:100%;aspect-ratio:1.55;object-fit:cover;border-radius:4px';
  button.type='button';button.append(image,option.textContent.split(' · ')[0]);grid.append(button);
  button.onclick=()=>{prototypePicker.value=option.value;prototypePicker.onchange();};
 }
};
prototypePicker.onchange=()=>{
 const example=WORKSHOP_PROTOTYPES.find(item=>item.id===prototypePicker.value);
 prototypePicker.value='';
 if(example&&!paintDraft&&!paintEditId&&selectableModel(town,example.type)){
  typeDrafts[example.type]=normalizeDesign(example.design);
  chooseTrainType(example.type);
 }
};
for(const [part,choices] of Object.entries(TRAIN_SHAPE_OPTIONS)){
 const select=$('#shape-'+part);
 for(const [value,label] of Object.entries(choices))select.add(new Option(label,value));
 select.onchange=()=>{
  if(!paintDraft||(part!=='lights'&&paintType!=='original'))return;
  paintDraft.shape={...normalizeTrainShape(paintDraft.shape),[part]:select.value};
  previewColors();
 };
}
const templateSelect=$('#paint-template');for(const e of TRAIN_EXAMPLES)templateSelect.add(new Option(e.design.name,e.id));
templateSelect.onchange=()=>{const e=TRAIN_EXAMPLES.find(e=>e.id===templateSelect.value);if(!e||!paintDraft)return;paintDraft=normalizeDesign(e.design);templateSelect.value='';paintFields();previewColors();};
let soundLibrarySnapshot=null,paintFirstSound=null;
let workshopOutput=null,workshopLegacySource=null,workshopLegacyTicket=0;
const soundEditor=setupSoundEditor({
 audio:async()=>{await ensureAudio();if(!workshopOutput){workshopOutput=audioContext.createGain();workshopOutput.gain.value=.9;workshopOutput.connect(audioContext.destination);workshopOutput.connect(audioDestination);}
 return{context:audioContext,output:workshopOutput,stopLegacy:()=>{workshopLegacyTicket++;workshopLegacySource?.stop();},legacy:async()=>{const ticket=++workshopLegacyTicket;workshopLegacySource?.stop();const response=await fetch('./assets/audio/departure-bell.mp3');if(!response.ok)throw Error('音を読みこめません');const buffer=await audioContext.decodeAudioData(await response.arrayBuffer());if(ticket!==workshopLegacyTicket)return;workshopLegacySource=audioContext.createBufferSource();workshopLegacySource.buffer=buffer;const g=audioContext.createGain();g.gain.value=.85;workshopLegacySource.connect(g);g.connect(workshopOutput);workshopLegacySource.start();}};},
 library:()=>trainLibrary,
 save:async()=>{await $('#paint-save').onclick();if(paintDraft)throw Error($('#paint-error').textContent||'保存できませんでした。下書きは残っています。');},
 saveAs:async()=>{$("#paint-destination").value="";saveTargetSnapshot=null;soundLibrarySnapshot=localStorage.getItem(LIBRARY_KEY);await $("#paint-save").onclick();if(paintDraft)throw Error($("#paint-error").textContent||"保存できませんでした。");},
 exportDraft:profile=>saveFile({...clone(paintBaseTown),train:paintType,[designField({train:paintType})]:normalizeDesign(paintDraft),soundProfile:profile,trainLibrary:clone(trainLibrary)},'音づくりの街.json'),
 preview:profile=>stationSoundPreview(profile)
});
$('#sound-editor-open').onclick=()=>soundEditor.show();
async function stationSoundPreview(profile){
 if(soundStationPreview||loadingModel||recording||replay||recordStarting)throw Error('準備が終わってから駅でためしてください。');
 const backup={town:clone(town),state:clone(trainState),other:oppositeState?clone(oppositeState):null,trafficTime,journey:clone(journey),captureElapsed,nextCapture,camMode,orbit:clone(orbit),viewTrain,lightingPhase,paintDrafts,paintDraft,autoCamera,autoElapsed,autoPhase,fleet:intercityFleet,mountainControl:clone(mountainControl),gateStates:gateRows.map(g=>({uid:g.uid,angle:g.angle,alarm:g.alarm,clear:g.clear,dir:g.dir,warningTime:g.warningTime}))};
 const before={scene:JSON.stringify(town),state:JSON.stringify(trainState),other:JSON.stringify(oppositeState),fleet:JSON.stringify(intercityFleet?.states),trafficTime,record:JSON.stringify(journey),captureElapsed,nextCapture,camMode,orbit:JSON.stringify(orbit),viewTrain,lightingPhase};
 soundStationPreview=backup;trainState.playing=false;intercityFleet?.stop();soundscape?.reset();workshopLegacySource?.stop();
 const overlay=document.createElement('div');overlay.className='sound-station-overlay';overlay.innerHTML='<strong>駅でためす</strong><span>この駅は音をためすだけです。街と記録は進みません。</span><button>■ 止めて編集へもどる</button>';document.body.append(overlay);const inertStates=[...document.body.children].filter(el=>el!==overlay).map(el=>[el,el.inert]);for(const [el]of inertStates)el.inert=true;overlay.querySelector('button').focus();
 $('#paint-panel').hidden=true;document.body.classList.remove('customizing');
 try{town={...districtTown(KIT),train:paintType,oppositeTrain:paintType,[designField({train:paintType})]:normalizeDesign(paintDraft),[designField({train:paintType},true)]:normalizeDesign(paintDraft),soundProfile:profile,oppositeSoundProfile:{version:1,departure:{mode:'off'},signal:{mode:'off'},close:{mode:'off'}},formation:clone(backup.town.formation)};
 paintDrafts=null;paintDraft=null;rebuildTown();rebuildRails();updateRoute();await loadTrain(town.train);setCamera('station-doors');viewTrain=0;setLighting('day');await ensureAudio();soundscape.reset();audioGain.gain.setValueAtTime(.22,audioContext.currentTime);trainState.playing=true;trainState.stationPhase='dwell';trainState.dwell=8;trainState.speed=0;if(oppositeState){oppositeState.playing=false;oppositeState.speed=0;}await new Promise(resolve=>overlay.querySelector('button').onclick=resolve);
 }finally{soundscape?.reset();overlay.remove();for(const [el,wasInert]of inertStates)el.inert=wasInert;mountainControl=backup.mountainControl;town=backup.town;paintDraft=backup.paintDraft;paintDrafts=backup.paintDrafts;rebuildTown();rebuildRails();updateRoute();await loadTrain(town.train);trainState={...backup.state,playing:false,speed:0};oppositeState=backup.other?{...backup.other,playing:false,speed:0}:null;trafficTime=backup.trafficTime;journey=backup.journey;captureElapsed=backup.captureElapsed;nextCapture=backup.nextCapture;mountainControl=backup.mountainControl;if(isMountain(town)){route=mountainRoute(trainState);oppositeRoute=mountainRoute(oppositeState);}if(backup.fleet){intercityFleet=backup.fleet;oppositeRoute=intercityFleet.routes[0];oppositeState=intercityFleet.states[0];}for(const g of gateRows){const state=backup.gateStates.find(s=>s.uid===g.uid);if(state)Object.assign(g,state);}viewTrain=backup.viewTrain;orbit=backup.orbit;autoCamera=false;autoElapsed=backup.autoElapsed;autoPhase=backup.autoPhase;setCamera(backup.camMode);setLighting(backup.lightingPhase);audioGain?.gain.setValueAtTime(audioEnabled?.22:0,audioContext.currentTime);const after={scene:JSON.stringify(town),state:JSON.stringify(trainState),other:JSON.stringify(oppositeState),fleet:JSON.stringify(intercityFleet?.states),trafficTime,record:JSON.stringify(journey),captureElapsed,nextCapture,camMode,orbit:JSON.stringify(orbit),viewTrain,lightingPhase};canvas.dataset.workshopPreview=JSON.stringify({checks:Object.fromEntries(Object.keys(before).map(k=>[k,before[k]===after[k]])),paused:!trainState.playing&&!oppositeState?.playing,stationRecording:false});soundStationPreview=null;$('#paint-panel').hidden=false;document.body.classList.add('customizing');ui();}
}
const decorationEditor=setupDecorationEditor({
 getDesign:()=>paintDraft,getType:()=>paintType,getFormationCount:()=>effectiveFormation(town).count,
 onChange:items=>{if(!paintDraft)return;if(items.length)paintDraft.decorations=items;else delete paintDraft.decorations;previewColors();}
});
const paintControls=setupPaintControls({getDraft:()=>paintDraft,onChange:previewColors,onPreset:index=>{const old=paintDraft;paintDraft=normalizeDesign({...DESIGN_PRESETS[index],name:old.name,shape:old.shape,wrap:old.wrap,face:old.face,front:old.front,lettering:old.lettering,decorations:old.decorations});paintFields();previewColors();},onView:setCamera});
function paintFields(){if(!paintDraft)return;
 $('#commuter-shape').hidden=false;
 for(const id of ['#shape-cab','#shape-windows'])$(id).closest('label').hidden=paintType!=='original';
 for(const [key,value] of Object.entries(normalizeTrainShape(paintDraft.shape)))$('#shape-'+key).value=value;
 $('#paint-name').value=paintDraft.name;for(const key of Object.keys(PAINT_PARTS)){$('#paint-'+key).value=paintDraft[key];$('#hex-'+key).value=paintDraft[key];$('#hex-'+key).setCustomValidity('');}paintControls.sync();decorationEditor.refresh();}
function previewColors(){paintTouched.add(paintTarget);paintDrafts[paintTarget]=paintDraft;(paintTarget==='other'?otherPaint:mainPaint)?.apply(paintDraft);paintControls.sync();}
function refreshWorkshopSaved(selected=$('#workshop-saved').value){
 const list=$('#workshop-saved');list.replaceChildren();sortedTrainLibrary().filter(e=>selectableModel(town,e.type)).forEach(e=>list.add(new Option(e.design.name+' · '+typeName(e.type),e.id)));
 if(trainLibrary.some(e=>e.id===selected))list.value=selected;
 $('#workshop-library').hidden=!list.options.length;
 if(isMountain(paintBaseTown||town))for(const option of list.options)option.disabled=!mountainTypeAllowed(trainLibrary.find(e=>e.id===option.value)?.type);
 return list;
}
const workshopFamilies={
 shinkansen:{name:'新幹線',shapes:shinkansenTypes},
 limited:{name:'特急列車',shapes:limitedExpressTypes}
};
const shapeDescriptions={
 'express-short':'短く丸みのある先頭車。',
 'express-long':'前に長くのびた流線形の先頭車。',
 'express-retro':'丸い鼻と、左右の丸いライトが目じるしの先頭車。',
 'limited-classic':'左右の運転窓と、列車名をかかげるヘッドマーク。',
 'limited-stream':'ななめにかたむいた前面と、側面へ回りこむ運転窓。',
 'limited-panorama':'前面の大きな展望窓の上に運転席。'
};
let shapeFamily=null,workshopShape=null,shapeVersion=0;
function closeShapePicker(){
 if(!shapeFamily)return;
 const family=shapeFamily;shapeFamily=null;workshopShape=null;shapeVersion++;
 trainPreview?.stop();
 $('.chooser-detail').prepend($('#chooser-canvas'));
 $('#shape-picker').hidden=true;$('#workshop-home').hidden=false;
 $('#workshop-title').textContent='どんな電車をつくる？';
 return family;
}
async function previewWorkshopShape(type){
 if(!shapeFamily||!workshopFamilies[shapeFamily].shapes.includes(type))return;
 const version=++shapeVersion;workshopShape=type;
 for(const b of $$('[data-train-shape]'))b.setAttribute('aria-pressed',String(type===b.dataset.trainShape));
 $('#shape-choose').disabled=true;$('#shape-info').textContent='模型を読みこみ中…';
 try{
   const viewer=getTrainPreview();
   viewer.start();
   const design=normalizeDesign(typeDrafts[type]||EXPRESS_DESIGNS[type]);
   const loaded=await viewer.show(type,design,CONSIST?.trains?.[type]);
   if(shapeVersion!==version||!loaded)return;
   $('#shape-info').textContent=shapeDescriptions[type];$('#shape-choose').disabled=false;
 }catch{
   if(version===shapeVersion)$('#shape-info').textContent='模型を読みこめませんでした。形をおすともう一度試せます。';
 }
}
function openShapePicker(family){
 const {name,shapes}=workshopFamilies[family];
 shapeFamily=family;$('#workshop-home').hidden=true;$('#shape-picker').hidden=false;
 $('#workshop-title').textContent=name+'の形を選ぶ';$('#shape-model').append($('#chooser-canvas'));
 const initial=paintDraft&&shapes.includes(paintType)?paintType:shapes[0];
 for(const b of $$('[data-train-shape]')){
   b.hidden=!shapes.includes(b.dataset.trainShape);
   if(!b.hidden){const image=b.querySelector('img');if(!image.hasAttribute('src'))image.src=image.dataset.src;}
 }
 $('#train-workshop').scrollTop=0;
 document.querySelector('[data-train-shape="'+initial+'"]').focus({preventScroll:true});
 previewWorkshopShape(initial);
}
function showWorkshop(keepDraft=false){
 if(trial||townSwitchBusy||townImportBusy||sceneReading||loadingModel||replay||recording||recordStarting||savingTrain)return;
 invalidateAutoRecord(true);setAutoCamera(false);intercityFleet?.stop();
 trainState.playing=false;trainState.speed=0;if(oppositeState){oppositeState.playing=false;oppositeState.speed=0;}finishJourney();
 setMode('watch');$('#file-menu').hidden=true;
 if(!keepDraft){paintBaseTown=clone(town);paintEditId=null;paintOriginalEntry=null;typeDrafts={};}else if(paintDraft){typeDrafts[paintType]=normalizeDesign(paintDraft);paintControls.cancel();}
 const list=refreshWorkshopSaved();
 $('#workshop-library').hidden=!list.options.length;$('#workshop-error').textContent=libraryError;$('#workshop-error').hidden=!libraryError;
 for(const b of $$('[data-train-kind],#workshop-edit,#workshop-delete'))b.disabled=!libraryWritable;
 if(isMountain(paintBaseTown||town)){for(const b of $$('[data-train-kind]'))b.disabled=b.disabled||!mountainTypeAllowed(b.dataset.trainKind);for(const option of list.options)option.disabled=!mountainTypeAllowed(trainLibrary.find(e=>e.id===option.value)?.type);}
 const special=routeModel(town);
 prototypePicker.replaceChildren(new Option('見本を選ぶ',''));
 for(const example of WORKSHOP_PROTOTYPES){
  if(selectableModel(town,example.type))prototypePicker.add(new Option(example.label,example.id));
 }
 $('#workshop-prototype-row').hidden=!!paintDraft||!!paintEditId||prototypePicker.length<2;
 prototypePicker.disabled=!libraryWritable;
 prototypeGallery.open=false;prototypeGallery.hidden=$('#workshop-prototype-row').hidden||!libraryWritable;
 $('#prototype-pictures').replaceChildren();
 for(const b of $$('[data-train-family]')){
   b.hidden=!!special;
   b.disabled=!libraryWritable||!workshopFamilies[b.dataset.trainFamily].shapes.some(type=>selectableModel(town,type));
 }
 for(const b of $$('[data-train-kind]')){
   const type=b.dataset.trainKind;
   b.hidden=special?type!==special:!!paintDraft&&isMonorail(type);
 }
 $('#garage-open').hidden=!!paintDraft;
 $('#train-workshop').showModal();
}
async function chooseTrainType(type,entry=null){
 if(isMonorail(type)&&type!==routeModel(town)){
   if(paintDraft||loadingModel||savingTrain)return;
   $('#train-workshop').close();closePaint();
   try{if(!await switchTown(type==='monorail'?'island':'suspended'))return;}
   catch(e){say(e.message,true);return;}
   showWorkshop();if(!paintBaseTown)return;
 }
 if(!selectableModel(town,type))return;
 if(isMountain(paintBaseTown||town)&&!mountainTypeAllowed(type)){say('登山鉄道では新幹線とリニアは選べません。');return;}
 if(loadingModel||savingTrain||!libraryWritable)return;
 if(entry){paintEditId=entry.id;paintOriginalEntry=JSON.stringify(entry);typeDrafts={};}
 soundLibrarySnapshot=localStorage.getItem(LIBRARY_KEY);soundEditor.open(entry?.soundProfile||soundFor(paintBaseTown),type);paintFirstSound=entry?.soundProfile||soundFor(paintBaseTown);paintType=type;paintTarget='main';paintDraft=normalizeDesign(entry?.design||typeDrafts[type]||(type==='tram'?TRAM_DESIGN:EXPRESS_DESIGNS[type]||DESIGN_PRESETS[0]));
 town=clone(paintBaseTown);town.train=type;paintDrafts={main:paintDraft};paintTouched.clear();
 $('#train-workshop').close();$('#paint-panel').hidden=false;document.body.classList.add('customizing');
 const limited=workshopFamilies.limited.shapes.includes(type),special=isMonorail(type)||limited;
 $('#paint-panel').classList.toggle('fixed-livery',special);
 const faceColor=$('#paint-face').closest('.paint-color');
 if(limited)$('[data-paint-page="colors"] .paint-colors').append(faceColor);
 else $('[data-paint-page="face"] .paint-colors').prepend(faceColor);
 faceColor.querySelector('label').textContent=limited?'前面':'地色';
 $('#paint-template-row').hidden=type==='tram'||special;
 $('#paint-template-row').nextElementSibling.hidden=special;
 $('#paint-preview').hidden=special;
 $('#paint-roof').closest('.paint-color').hidden=type==='suspended-monorail';
 for(const tab of $$('[data-paint-tab]'))tab.hidden=special&&!['colors','pattern','mark','sound'].includes(tab.dataset.paintTab);
 if(special)$('[data-paint-tab="colors"]').click();
 $('#paint-kind').textContent=typeName(type);$('#paint-save').textContent=paintEditId?'上書き保存':'電車を保存';$('#paint-error').hidden=true;
 refreshSaveDestinations(paintEditId);paintFields();document.querySelector('[data-paint-tab].active')?.click();setCamera('front-exterior');
 try{await loadTrain(town.train);}catch{showPaintError('模型を読みこめませんでした。型を選び直すか、×でもどれます。');}
}
function showPaintError(message){$('#paint-error').textContent=message;$('#paint-error').hidden=false;}
async function cancelWorkshop(){
 if(loadingModel||savingTrain)return;
 closeShapePicker();$('#train-workshop').close();const previous=paintBaseTown;const hadPreview=!!paintDraft;
 if(previous)town=previous;closePaint();if(hadPreview)await loadTrain(town.train);say('作りかけを保存せずにもどしました。');
}
$('#garage-open').onclick=()=>{if(paintDraft)return;$('#train-workshop').close();closePaint();openTrainChooser('train');};
$('#paint-open').onclick=()=>showWorkshop();
$('#paint-type-change').onclick=()=>showWorkshop(true);
for(const b of $$('[data-train-kind]'))b.onclick=()=>chooseTrainType(b.dataset.trainKind);
for(const b of $$('[data-train-family]'))b.onclick=()=>openShapePicker(b.dataset.trainFamily);
for(const b of $$('[data-train-shape]'))b.onclick=()=>previewWorkshopShape(b.dataset.trainShape);
$('#shape-back').onclick=()=>{
 const family=closeShapePicker();
 document.querySelector('[data-train-family="'+family+'"]')?.focus();
};
$('#shape-choose').onclick=()=>{
 const type=workshopShape;if(!type||$('#shape-choose').disabled)return;
 closeShapePicker();chooseTrainType(type);
};
$('#workshop-edit').onclick=()=>{const entry=trainLibrary.find(e=>e.id===$('#workshop-saved').value);if(entry)chooseTrainType(entry.type,entry);};
$('#workshop-close').onclick=cancelWorkshop;
$('#train-workshop').oncancel=e=>{e.preventDefault();if(shapeFamily)$('#shape-back').click();else cancelWorkshop();};

$('#paint-name').addEventListener('compositionstart',()=>{nameComposing=true;});$('#paint-name').addEventListener('compositionend',()=>{nameComposing=false;$('#paint-name').oninput();});
$('#paint-name').oninput=()=>{if(nameComposing)return;paintDraft.name=normalizeDesign({name:$('#paint-name').value}).name;previewColors();};
for(const key of Object.keys(PAINT_PARTS)){
 $('#paint-'+key).oninput=()=>{paintDraft[key]=$('#paint-'+key).value;$('#hex-'+key).value=paintDraft[key];previewColors();};
 $('#hex-'+key).oninput=()=>{const input=$('#hex-'+key),valid=/^#[0-9a-f]{6}$/i.test(input.value);input.setCustomValidity(valid?'':'#と6けたの色コードで入力してください');if(valid){paintDraft[key]=input.value.toLowerCase();$('#paint-'+key).value=paintDraft[key];previewColors();}};
}
$$('[data-preset]').forEach(b=>b.onclick=()=>{paintDraft={...DESIGN_PRESETS[Number(b.dataset.preset)]};paintFields();previewColors();});
function closePaint(){soundEditor.stop();workshopLegacySource?.stop();paintControls.cancel();if(camMode.startsWith('paint-'))setCamera('front-exterior');paintDraft=null;paintDrafts=null;paintBaseTown=null;paintEditId=null;paintOriginalEntry=null;nameComposing=false;typeDrafts={};$('#paint-panel').hidden=true;document.body.classList.remove('customizing');ui();}
$('#paint-cancel').onclick=cancelWorkshop;
let saveTargetSnapshot=null;
function refreshSaveDestinations(selected=''){
 const list=$('#paint-destination');list.replaceChildren(new Option('新しい電車として保存', ''));
 const targets=document.createElement('optgroup');targets.label='上書きする電車を選ぶ';
 const ordered=sortedTrainLibrary().filter(e=>selectableModel(town,e.type)),names=new Map();
 for(const entry of ordered)names.set(entry.design.name,(names.get(entry.design.name)||0)+1);
 for(const entry of ordered){
  const suffix=names.get(entry.design.name)>1?' · '+entry.id:'';
  targets.append(new Option(entry.design.name+' · '+typeName(entry.type)+suffix,entry.id));
 }
 if(ordered.length)list.append(targets);
 list.value=trainLibrary.some(e=>e.id===selected)?selected:'';
 $('#library-count').textContent=`保存済み ${trainLibrary.length}台`;
 updateSaveDestination();
}
function updateSaveDestination(){
 const entry=trainLibrary.find(e=>e.id===$('#paint-destination').value);
 saveTargetSnapshot=entry?JSON.stringify(entry):null;
 $('#paint-save').textContent=entry?'選んだ電車に上書き保存':'電車を保存';
 $('#paint-delete').disabled=!entry;
}
$('#paint-destination').onchange=updateSaveDestination;
function confirmTrainChange(message){const origin=document.activeElement;const dialog=document.createElement('dialog');dialog.className='sound-confirm';const text=document.createElement('p'),cancel=document.createElement('button'),accept=document.createElement('button');text.textContent=message;cancel.textContent='もどる';accept.textContent='実行する';accept.className='primary';dialog.append(text,cancel,accept);document.body.append(dialog);return new Promise(resolve=>{const finish=value=>{dialog.close();dialog.remove();if(origin?.isConnected)origin.focus({preventScroll:true});resolve(value);};cancel.onclick=()=>finish(false);accept.onclick=()=>finish(true);dialog.oncancel=e=>{e.preventDefault();finish(false);};dialog.showModal();cancel.focus();});}
function chooseStoredTrain(initialEntry){
 const dialog=$('#choose-stored-train'),list=$('#choose-stored-list'),accept=$('#choose-stored-accept');
 const entries=sortedTrainLibrary();
 list.replaceChildren(new Option('電車を選んでください',''));
 for(const entry of entries)list.add(new Option(entry.design.name+' · '+typeName(entry.type),entry.id));
 list.value=initialEntry?.id||'';
 const update=()=>{accept.disabled=!list.value;};
 list.onchange=update;update();dialog.returnValue='';
 return new Promise(resolve=>{
  dialog.addEventListener('close',()=>resolve(dialog.returnValue==='remove'?entries.find(entry=>entry.id===list.value):null),{once:true});
  dialog.showModal();list.focus();
 });
}

async function deleteSavedEntry(entry,{fromChooser=false,chooseTarget=false}={}){
 if((!chooseTarget&&!entry)||savingTrain||!libraryWritable)return false;
 savingTrain=true;
 try{
 if(chooseTarget){entry=await chooseStoredTrain(entry);if(!entry)return false;}
 else if(!await confirmTrainChange(`「${entry.design.name}」を保存一覧から外して保管しますか？「外した電車をもどす」からもどせます。編集中の内容・走行中の見た目・記録は残ります。`))return false;
  const fresh=readLibrary(localStorage),current=fresh.find(e=>e.id===entry.id);
  if(JSON.stringify(current)!==JSON.stringify(entry))throw Error('この電車は別の画面で変えられています。一覧を開き直してください。');
  let next=removeTrain(fresh,paintBaseTown||town,entry.id);const expectedLibrary=localStorage.getItem(LIBRARY_KEY);
  next=await commitTrainLibrary(next.items,next.scene,expectedLibrary);
  trainLibrary=next.items;libraryError='';if(paintBaseTown)paintBaseTown=next.scene;
  if(paintDraft){for(const key of ['trainId','oppositeTrainId'])if(town[key]===entry.id)delete town[key];}
  else town=clone(next.scene);
  if(paintEditId===entry.id){paintEditId=null;paintOriginalEntry=null;}
  savingTrain=false;ui();if(!paintDraft&&!fromChooser)showWorkshop(true);refreshSaveDestinations($('#paint-destination').value);say('電車を保存一覧から外しました。こうぼうの「外した電車をもどす」からもどせます。');return true;
 }finally{savingTrain=false;}
}
$('#workshop-delete').onclick=async()=>{try{if(await deleteSavedEntry(trainLibrary.find(e=>e.id===$('#workshop-saved').value))&&paintDraft)showWorkshop(true);}catch(e){$('#workshop-error').textContent=e.message;$('#workshop-error').hidden=false;}};
$('#paint-delete').onclick=async()=>{
 try{if(await deleteSavedEntry(trainLibrary.find(e=>e.id===$('#paint-destination').value)))$('#paint-error').hidden=true;}catch(e){showPaintError(e.message);}
};
function offerSavedTrainRide(name,updated){
 soundEditor.dialog.close();setMode('watch');openTrainChooser('train');
 const card=$('#chooser-cards [aria-pressed="true"]');
 card?.focus({preventScroll:true});card?.scrollIntoView({block:'nearest'});
 $('#chooser-saved').textContent='「'+name+'」を'+(updated?'上書き':'保存')+'しました。';
 $('#chooser-ride').hidden=false;$('#chooser-use').hidden=true;
}
// 見本・既存の電車をそのまま保存しただけの車両は、自分でつくったものに数えない。
function handmadeTrain(target){
 const sound=normalizeSoundProfile(paintFirstSound),row=design=>({design:normalizeDesign(design),sound});
 const type=paintType,original=paintOriginalEntry?JSON.parse(paintOriginalEntry):null;
 const samples=[type==='tram'?TRAM_DESIGN:EXPRESS_DESIGNS[type]||DESIGN_PRESETS[0],
  ...WORKSHOP_PROTOTYPES.filter(p=>p.type===type).map(p=>p.design),...TRAIN_EXAMPLES.map(e=>e.design),
  ...[original,target].filter(e=>e?.type===type).map(e=>e.design)];
 return editedByHand({design:normalizeDesign(paintDraft),sound:normalizeSoundProfile(soundEditor.profile)},samples.map(row));
}
$('#paint-save').onclick=async()=>{
 if(!paintDraft||loadingModel||savingTrain||paintControls.busy||nameComposing)return;
 if(!decorationEditor.commitPending())return;
 soundEditor.stop();if(localStorage.getItem(LIBRARY_KEY)!==soundLibrarySnapshot){showPaintError("保存庫が別の画面で変えられています。下書きは残っています。音のこうぼうで「別名で保存」を選べます。");return;}const invalid=$$('.paint-hex').find(i=>!i.checkValidity());if(invalid){document.querySelector('[data-paint-tab='+invalid.closest('[data-paint-page]').dataset.paintPage+']').click();invalid.reportValidity();return;}
 let targetId=$('#paint-destination').value,expected=saveTargetSnapshot,entry=trainLibrary.find(e=>e.id===targetId);
 if(targetId&&!entry){showPaintError('保存先が見つかりません。保存先を選び直してください。');return;}
 if(entry){savingTrain=true;let accepted;try{accepted=await confirmTrainChange(`保存先「${entry.design.name}」を「${normalizeDesign(paintDraft).name}」で上書きしますか？ この街の列車1に設定します。他の街は保存時の車両で走ります。`);}finally{savingTrain=false;}if(!accepted)return;}
 const previewTown=town,draft=normalizeDesign(paintDraft),type=paintType,id=targetId||'saved-'+crypto.randomUUID();let candidate,savedName=null;
 const prepare=()=>{
  const fresh=readCurrentLibrary(),current=fresh.find(e=>e.id===targetId);
  if(targetId&&JSON.stringify(current)!==expected)throw Error('保存先は別の画面で変えられたり消されたりしています。編集内容は残しています。保存先を選び直してください。');
  return saveUniqueTrain(fresh,paintBaseTown,{id,type,design:draft,soundProfile:soundEditor.profile},readPending(localStorage));
 };
 try{candidate=prepare();}catch(e){showPaintError(e.message);return;}
 let handmade=false;try{handmade=handmadeTrain(entry);}catch{}
 savingTrain=true;$('#paint-error').hidden=true;$('#paint-destination').disabled=true;
 try{
  town=candidate.scene;paintDrafts=null;await loadTrain(town.train);
  candidate=prepare();const libraryExpected=localStorage.getItem(LIBRARY_KEY);town=candidate.scene;candidate=await commitTrainLibrary(candidate.items,candidate.scene,libraryExpected,{createdId:!targetId&&!candidate.duplicate?id:null});town=candidate.scene;
  trainLibrary=candidate.items;libraryError='';savedName=draft.name;
 }catch(e){
  town=previewTown;paintDrafts={main:paintDraft};try{await loadTrain(town.train);}catch{}
  savingTrain=false;ui();showPaintError(e.message||'保存できませんでした。編集内容は残しています。');
 }finally{savingTrain=false;$('#paint-destination').disabled=false;}
 if(savedName!==null){
  try{closePaint();ui();$('#save-status').textContent='このスマホ・パソコンに保存済み';offerSavedTrainRide(savedName,!!targetId);if(handmade)adventure.award('make');}
  catch{paintDraft=null;paintBaseTown=null;$('#saved-train-ride')?.remove();soundEditor.dialog.close();$('#paint-panel').hidden=true;document.body.classList.remove('customizing');$('#save-status').textContent='このスマホ・パソコンに保存済み';say('電車は保存できました。発車ボタンから走らせられます。');}
 }
};


let trainPreview=null,chooserField='train',chooserVersion=0,chooserSnapshot=null,disposeThumbnails=null;
function chosenTrain(id){const entry=trainLibrary.find(e=>e.id===id);if(id.startsWith('saved-')&&!entry)throw Error('保存データが見つかりません。');const type=entry?.type||id,scene=entry?applySavedTrain(town,entry):applyBaseTrain(town,type);return{entry,type,design:designFor(scene)};}
function renderChooserCards(){
 $('#chooser-capacity').textContent=`保存済み ${trainLibrary.length}台`;
 disposeThumbnails?.();const container=$('#chooser-cards'),items=[];container.replaceChildren();
 for(const option of $('#chooser-list').querySelectorAll('option')){if(option.disabled)continue;const choice=chosenTrain(option.value),button=document.createElement('button'),canvas=document.createElement('canvas'),label=document.createElement('span'),name=document.createElement('strong'),kind=document.createElement('small');
  button.type='button';button.className='chooser-card';button.dataset.trainId=option.value;button.setAttribute('aria-pressed',String(option.value===$('#chooser-list').value));canvas.setAttribute('aria-hidden','true');name.textContent=choice.design.name;kind.textContent=typeName(choice.type)+(choice.entry?"":" · 基本");label.append(name,kind);button.append(canvas,label);container.append(button);items.push({canvas,type:choice.type,design:choice.design});
  button.onclick=()=>{$('#chooser-list').value=option.value;showChosenTrain();};
 }
 disposeThumbnails=observeTrainThumbnails(container,items);
}
function syncChooserButtons(){for(const id of ['train','opposite-train']){const select=$('#'+id),button=$('#'+id+'-model');if(button){button.textContent=select.selectedOptions[0]?.textContent||'電車を選ぶ';button.disabled=select.disabled;}}}
for(const id of ['train','opposite-train']){const button=document.createElement('button');button.id=id+'-model';button.type='button';button.className='train-model-button';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-label',(id==='train'?'列車1':'列車2')+'を3Dで選ぶ');$('#'+id).hidden=true;$('#'+id).after(button);button.onclick=()=>openTrainChooser(id);}
function getTrainPreview(){
 if(!trainPreview)trainPreview=createTrainPreview($('#chooser-canvas'),loadAsset,syncPreviewRotation);
 return trainPreview;
}
function openTrainChooser(field){
 if(townSwitchBusy||townImportBusy||sceneReading||replay||recording||loadingModel||paintBaseTown)return;
 ui();chooserField=field;$('#chooser-saved').textContent='';$('#chooser-ride').hidden=true;$('#chooser-use').hidden=false;$('#chooser-title').textContent='時計仕掛けの車庫 · '+(field==='train'?'列車1':'列車2')+'の電車を選ぶ';
 $('#chooser-delete').disabled=!libraryWritable||!trainLibrary.length;$('#chooser-use').disabled=$('#chooser-edit').disabled=true;
 $('#chooser-list').replaceChildren(...Array.from($('#'+field).children,c=>c.cloneNode(true)));$('#chooser-list').value=$('#'+field).value;
 $('#train-chooser').showModal();
 renderChooserCards();
 try{getTrainPreview();trainPreview.start();syncPreviewRotation();showChosenTrain();}catch(e){$('#chooser-status').textContent='3Dを準備できませんでした。閉じてもう一度お試しください。';$('#chooser-use').disabled=true;}
}
function syncPreviewRotation(){const paused=trainPreview.paused;$('#chooser-rotate').textContent=paused?'回転を再開':'回転を止める';$('#chooser-rotate').setAttribute('aria-pressed',String(!paused));}
async function showChosenTrain(){if($('#chooser-list').value!==pickerValue(false)){$('#chooser-ride').hidden=true;$('#chooser-use').hidden=false;}const version=++chooserVersion,id=$('#chooser-list').value,entry=trainLibrary.find(e=>e.id===id);$('#chooser-delete').disabled=!libraryWritable||!trainLibrary.length;$('#chooser-use').disabled=$('#chooser-edit').disabled=true;for(const b of $$('#chooser-cards button'))b.setAttribute('aria-pressed',String(b.dataset.trainId===id));$('#chooser-status').textContent='1両の模型を読みこみ中…';chooserSnapshot=entry?JSON.stringify(entry):null;
 try{if(id.startsWith('saved-')&&!entry)throw Error('保存データが見つかりません。');const type=entry?.type||id,previewScene=entry?applySavedTrain(town,entry):applyBaseTrain(town,type),design=designFor(previewScene);
 const loaded=await trainPreview.show(type,design,CONSIST?.trains?.[type]);if(version!==chooserVersion||!loaded)return;
 $('#chooser-status').textContent=design.name+' · '+typeName(type)+' · 1両プレビュー'+(libraryError?' · '+libraryError:'');$('#chooser-use').disabled=false;$('#chooser-edit').disabled=!libraryWritable;
 }catch(e){if(version===chooserVersion)$('#chooser-status').textContent='模型を読みこめませんでした。別の電車を選んでお試しください。';}
}
function closeTrainChooser(){chooserVersion++;disposeThumbnails?.();disposeThumbnails=null;trainPreview?.stop();$('#train-chooser').close();}
$('#chooser-edit').onclick=async()=>{
 if(loadingModel||savingTrain||!libraryWritable||replay||recording||recordStarting)return;
 const id=$('#chooser-list').value;
 if(id.startsWith('saved-')&&JSON.stringify(trainLibrary.find(e=>e.id===id))!==chooserSnapshot){$('#chooser-status').textContent='保存データが変わりました。電車を選び直してください。';$('#chooser-edit').disabled=$('#chooser-use').disabled=true;return;}
 const choice=chosenTrain(id);closeTrainChooser();showWorkshop();if(!paintBaseTown)return;if(!choice.entry)typeDrafts[choice.type]=choice.design;await chooseTrainType(choice.type,choice.entry);
};
$('#chooser-delete').onclick=async()=>{
 if(savingTrain)return;
 const id=$('#chooser-list').value,entry=trainLibrary.find(e=>e.id===id);
 try{if(!await deleteSavedEntry(entry,{fromChooser:true,chooseTarget:true}))return;
  $('#chooser-list').replaceChildren(...Array.from($('#'+chooserField).children,c=>c.cloneNode(true)));$('#chooser-list').value=$('#'+chooserField).value;renderChooserCards();await showChosenTrain();
 }catch(e){$('#chooser-status').textContent=e.message;}
};
$('#chooser-list').onchange=showChosenTrain;
$('#chooser-rotate').onclick=()=>{if(trainPreview){trainPreview.toggle();syncPreviewRotation();}};
$('#chooser-close').onclick=closeTrainChooser;
$('#chooser-ride').onclick=()=>{
 if($('#chooser-list').value!==pickerValue(false))return;
 closeTrainChooser();viewTrain=0;$('#view-train').value='0';$('#view-train').onchange();
 setCamera('front-exterior');if(!trainState.playing)$('#play').click();
};
$('#train-chooser').oncancel=e=>{e.preventDefault();closeTrainChooser();};
$('#chooser-use').onclick=async()=>{const id=$('#chooser-list').value;if(id.startsWith('saved-')&&JSON.stringify(trainLibrary.find(e=>e.id===id))!==chooserSnapshot){$('#chooser-status').textContent='保存データが変わりました。電車を選び直してください。';$('#chooser-use').disabled=true;return;}closeTrainChooser();await selectTrain(chooserField==='train'?'train':'oppositeTrain',id);};

$('#train').onchange=()=>selectTrain('train',$('#train').value);
$('#opposite-train').onchange=()=>selectTrain('oppositeTrain',$('#opposite-train').value);
$('#formation').onchange=async()=>{
  if($('#formation').disabled){ui();return}
  const picker=$('#formation'),count=Number(picker.value),previous=town;
  if(!picker.selectedOptions[0]||picker.selectedOptions[0].disabled){ui();return}
  const next={...town,formation:count===1?town.formation:defaultFormation(count,CONSIST?.assetVersion||'pending'),coupledTrams:count>1};
  const fits=(line,other)=>!line?.length||formationFitsRoute(line,effectiveFormation(next,other),(other?(town.oppositeTrain||town.train):town.train)==='tram'?12.9:(other?oppositeCarLength:carLength));
  if(!fits(route,false)||!fits(oppositeRoute,true)){say('この線路には編成が収まりません。');ui();return}
  trainState.playing=false;trainState.speed=0;intercityFleet?.stop();
  if(oppositeState){oppositeState.playing=false;oppositeState.speed=0}
  finishJourney();
  // s は先頭車の中心。編成中央を動かさず、停車中も走行中も次駅までの距離を保つ。
  const shift=routeModel(town)?(count-town.formation.count)*(islandCarLength+.45)/2:0;
  function shiftHeads(distance){
    for(const state of [trainState,oppositeState])if(state&&distance)state.s+=state.dir*distance;
  }
  shiftHeads(shift);town=next;
  try{await loadTrain(town.train);await persist();}
  catch{town=previous;shiftHeads(-shift);await loadTrain(town.train);say('編成を読みこめなかったので、元の両数にもどしました。');}
};
$('#sound').onclick=async()=>{$('#sound').disabled=true;try{await ensureAudio();setGameSound(!audioEnabled);soundscape?.reset();for(const row of crossingAudio.keys())stopCrossingAudio(row);lastCrossingTone=null;}finally{$('#sound').disabled=false;}};$('#quality').onclick=()=>{light=!light;
 try{window.localStorage.setItem('rail-light-mode',light?'1':'0');}catch{}
 updateQuality();say(light?'遠景を簡略化し、軽い表示にしました。':'標準の表示にもどしました。')};
function updateQuality(){renderer.shadowMap.enabled=!light;renderer.setPixelRatio(light?1:Math.min(devicePixelRatio,1.5));$('#quality').setAttribute('aria-pressed',String(light));$('#quality').textContent=light?'標準表示':'軽量表示';$('#menu-quality').textContent=light?'標準表示にもどす':'軽量表示にする';}
try{if(window.localStorage.getItem('rail-light-mode')==='1'){light=true;updateQuality();}}catch{}
$('#menu-quality').onclick=()=>$('#quality').click();
$('#menu').onclick=()=>{$('#file-menu').hidden=!$('#file-menu').hidden;$('#menu').setAttribute('aria-expanded',String(!$('#file-menu').hidden))};$('#menu-close').onclick=()=>{$('#file-menu').hidden=true;$('#menu').setAttribute('aria-expanded','false')};$('#save-town').onclick=()=>saveFile({...clone(replay?liveBackup.town:town),trainLibrary:clone(trainLibrary)},'わたしの街.json');
$('#load-town').onchange=async e=>{
 if(townBlocked()){e.target.value='';say('録画・再生・準備が終わってから街ファイルを読みこんでください。');return;}
 townImportBusy=true;ui();try{const next=await readFile(e.target,validateScene);if(!next)return;const dialog=$('#town-import-confirm');dialog.returnValue='cancel';const accepted=await new Promise(resolve=>{dialog.addEventListener('close',()=>resolve(dialog.returnValue==='load'),{once:true});dialog.showModal();});if(!accepted)return;townImportBusy=false;await switchTown('mine',false,next);}catch(error){say(error.message);}finally{townImportBusy=false;ui();}
};
$('#town-menu-open').onclick=()=>openTownChooser();
$('#rail-layer').onchange=()=>{
 if($('#rail-layer').value==='mono'){$('#rail-layer').value=railLayer;rideUI.railMenu();return;}
 railLayer=$('#rail-layer').value;firstFieldRail=null;tool=null;stationTool=false;connectorMode=false;connectorStart=null;palette();};
$('#replay').onclick=()=>enterReplay();$('#exit-replay').onclick=exitReplay;$('#export-replay').onclick=()=>{if(journey)saveFile(journey,'わたしの街の走行.json')};$('#import-replay').onchange=async e=>{if(journeyCapturing){e.target.value='';return;}if(townSwitchBusy||townImportBusy||sceneReading||loadingModel||paintBaseTown||recording||recordStarting){e.target.value='';say('準備が終わってから走行記録を読みこんでください。');return;}sceneReading=true;ui();try{const data=await readFile(e.target,validateReplay);if(data){replayEpoch.suppress();journey=data;sceneReading=false;await enterReplay(data)}}catch(e){say(e.message,true)}finally{sceneReading=false;ui();}};$('#seek').oninput=()=>{if(replay){soundscape?.reset();resetDirector();replayTime=Number($('#seek').value)/1000*replay.frames.at(-1).t;replayPlaying=false;ui()}};$('#record').onclick=()=>startRecord(false);$('#auto-record').onclick=()=>{if(!mime||recording||recordStarting||loadingModel||paintDraft||trafficSelecting)return;startRecord(true);};$('#stop-record').onclick=stopRecord;
window.addEventListener('storage',event=>{if(trial)return;if(event.key===USAGE_KEY){if(!usageMemoryOnly){try{trainUsage=readUsage(localStorage);choicesKey='';}catch{usageMemoryOnly=true;}}return;}if((event.key==='rail-town-v2'&&event.newValue!==liveTownText)||(event.key==='rail-town-slots-v1'&&event.newValue!==townStore.raw)){townWritable=false;townStoreError='街が別の画面で変わりました。この画面の街はファイル保存できます。開き直してから切りかえてください。';say(townStoreError);ui();return;}if(event.key!==LIBRARY_KEY||savingTrain)return;try{trainLibrary=readLibrary(localStorage);libraryWritable=townWritable;libraryError=townWritable?'':townStoreError;ui();}catch{libraryWritable=false;libraryError='保存した電車を読みこめません。元のデータを守るため保存を止めています。';}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){soundscape?.reset();cablewayAudio?.reset();lakewayAudio?.reset();intercityFleet?.stop();trainState.playing=false;trainState.speed=0;if(oppositeState){oppositeState.playing=false;oppositeState.speed=0;}replayPlaying=false;stopRecord();finishJourney();if(audioContext)audioContext.suspend();ui()}else{last=performance.now();if(audioEnabled&&audioContext)audioContext.resume()}});window.addEventListener('pagehide',()=>{persist();finishJourney();stopRecord()});
const restorePanel=$('#rail-restore');
restorePanel.querySelector('button').onclick=()=>{
 const url=new URL('game.html',location.href);
 url.search=location.search;url.searchParams.set('town','resume');
 location.replace(url.href);
};
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();
 restorePanel.hidden=false;
 trainState.playing=false;
 if(oppositeState)oppositeState.playing=false;
 intercityFleet?.stop();
 stopRecord();
});
canvas.addEventListener('webglcontextrestored',()=>{
 resizePending=true;
 restorePanel.hidden=true;
 say('3D表示が戻りました。');
});
// Resizing clears WebGL. Do it immediately before the next draw, never after a rendered frame.
let resizePending=true;
new ResizeObserver(()=>{resizePending=true;}).observe(canvas);
function resizeViewport(){
 const r=canvas.getBoundingClientRect();
 if(!r.width||!r.height)return;
 resizePending=false;renderer.setSize(r.width,r.height,false);
 camera.aspect=r.width/r.height;camera.updateProjectionMatrix();
}
// ---- 冒険スタンプ帳：成立の判定は adventure-watch.mjs、記録と画面は adventure.mjs ----
const adventureJourney=createJourney();
// 自分の列車が実際に走っている場面だけを見る。再生・試聴・編集・飛行機や船の上は除く。
function adventureRunning(running){return running&&!replay&&!soundStationPreview&&!onAirportFlight()&&!onShipDeck();}
function adventureReachable(){
 // おためしの電車と専用踏切は保存に触れないので、いつでも開ける。
 if(trial)return ['train','station','crossing','mountain','ship','make'];
 const list=['train','crossing'];
 if(!townWritable||townStore.temporary||townStoreError)return list;
 const district=townStore.active==='district'?town:townStore.slots.district;
 if(!district||isDistrict(district,KIT)||district.stations?.length)list.push('station');
 list.push('mountain','ship');
 if(libraryWritable)list.push('make');
 return list;
}
async function adventureGo(id){
 if(trial){
  if(id==='train')return {ok:true,arrive:()=>say('「▶ 発車」を おしてみよう。')};
  location.assign(destinationURL(id,location.href,collectionId));return {ok:true};
 }
 // 保存の途中では persist() が書かずに戻るため、先に確かめる。
 if(townBlocked()||ferryTrip||ferryOpening||lakeCruise||cruiseOpening)return {message:townBlockReason()||'じゅんびが おわってから、もういちど おしてね。'};
 if(journeyCapturing)return {message:'走行の記録を おえてから いこう。'};
 if(townStore.temporary||!townWritable)return {message:'いまの 街は まだ ほぞん できていないよ。「街をファイルに保存」してからに しよう。'};
 if(!await persist())return {message:'ほぞん できなかったので、いまの 街に のこるよ。'};
 if(id==='train'||id==='crossing'){
  if(journey?.frames.length>1&&!await confirmTrainChange('この画面の走行記録は消えます。残したいときは、先にファイル保存してください。このまま行きますか？'))return {message:'いまの 街に のこったよ。'};
  location.assign(destinationURL(id,location.href,collectionId));return {ok:true};
 }
 if(id==='make')return {ok:true,arrive:()=>showWorkshop()};
 try{if(!await switchTown({station:'district',mountain:'mountain',ship:'island'}[id]))return {message:townBlockReason()};}
 catch(error){return {message:error.message};}
 return {ok:true,arrive(){
  $('#file-menu').hidden=true;setMode('watch');
  if(onAirportFlight()||onShipDeck()||camMode==='airport-gate')setCamera('follow',false,true);
  if(id==='ship'){dockTrain();openFerry();return;}
  setCamera(id==='station'?'station':'follow');
  say(id==='station'?'「▶ 発車」で、つぎの えきまで いってみよう。':'「▶ 発車」で、見晴らし駅まで のぼってみよう。');
 }};
}
const adventure=setupAdventure({
 sound:()=>audioEnabled&&audioContext?.state==='running'?{context:audioContext,gain:audioGain}:null,
 travel:{reachable:adventureReachable,editing:()=>mode==='build',go:adventureGo}
});
$('#adventure-open').hidden=!adventure.enabled;
$('#adventure-open').onclick=()=>{$('#menu-close').click();adventure.open($('#menu'));};
try{if(navigator.locks?.request)await withStorageLock(()=>{replayStoreText=localStorage.getItem(REPLAY_KEY);recoverStorage(localStorage);});else if(localStorage.getItem('rail-save-journal-v2')!==null)throw Error('このブラウザでは保存の復旧を安全に行えません。対応ブラウザで開いてください。');}catch(e){townWritable=false;libraryWritable=false;townStoreError=e.message;libraryError=e.message;}
replayStoreText=localStorage.getItem('rail-town-replay');
try{townStore=readTownStore(localStorage,s=>validateScene(s,KIT));}catch(error){townStoreError=error.message;}
try{liveTownText=localStorage.getItem('rail-town-v2');town=liveTownText!==null?validateScene(JSON.parse(liveTownText),KIT):townStore.slots[townStore.active]?clone(townStore.slots[townStore.active]):{...districtTown(KIT),train:'original',oppositeTrain:'original',trainDesign:designFor({}),oppositeTrainDesign:designFor({},true)};}catch(error){town=districtTown(KIT);townWritable=false;townStoreError='以前の街の保存データを読みこめません。上書きせず保護しています。今の画面はファイルに保存できます。';say(townStoreError);}
const entryId=initialId;
const pcTip=document.createElement('div');
pcTip.id='pc-rail-tip';
pcTip.textContent='R で同じ線路をもう一つ。建物は選んだまま、置きたい場所をクリック。';
$('#edit-help').after(pcTip);
lever.title='W で加速側、S でブレーキ側に動かす';

lever.setAttribute('aria-keyshortcuts','W S');
const nextStop=setupNextStop({
 canvas,
 canUse:()=>$('#loading').hidden&&!townBlocked()&&!document.querySelector('dialog[open]')&&$('#file-menu').hidden&&!journeyCapturing&&!freeWalking()&&!ferryTrip&&!onAirportFlight()&&!onShipDeck()&&!lakeCruise&&!paintDraft&&!soundStationPreview,
 offer:()=>!trial&&mode==='watch'&&!autoCamera&&viewTrain===0&&!town.land&&!townStoreError&&townWritable&&!routeModel(town)&&!town.rides?.length&&camMode!=='traffic'&&!airportRequest&&vacantLand(townStore),
 async begin(id){
   try{if(!await switchTown(id,true,null,false,true))say('今の街を保存してから、もう一度試してね。');}
   catch(e){say(e.message,true);}
 },
 keys(action){
   if(mode==='build'){
     if(action!=='repeat'||!repeatRail||category!=='rails'||!selectedPort||stationTool||connectorMode||rideUI.drawing()||selected?.kind!=='rail'||town.rails.find(r=>r.uid===selected.uid)?.piece!==repeatRail)return false;
     addRail(repeatRail);return true;
   }
   if(mode!=='watch'||town.rides?.length||camMode==='traffic'||camMode==='airport-gate'||cableMode(camMode)||ropewayMode(camMode)||lakewayMode(camMode))return false;
   if(action==='play'&&!$('#play').disabled){$('#play').click();return true;}
   if((action==='up'||action==='down')&&camMode==='front'&&leverView&&!lever.disabled){
     lever.value=String((leverNotch??0)+(action==='up'?1:-1));moveLever();return true;
   }
   return false;
 }
});
let nextStopCheck=0;
const entryChoice=TOWN_CHOICES.some(t=>t.id===entryId)&&entryId!=='mine';
const freshEntry=entryChoice&&!townStore.raw&&liveTownText===null&&!townStoreError&&townWritable;
if(freshEntry){
 town=validateScene(presetTown(entryId),KIT);
 if(trial)town=validateScene(applyBaseTrain(town,'tram'),KIT);
}
let previewJob=null;
function rememberPreview(now){
  if(!previewJob||now<previewJob.at||!$('#loading').hidden||townBlocked()||paintDraft||layingTrack||document.body.classList.contains('in-lesson'))return;
  const {key,text,info}=previewJob;previewJob=null;
  if(townStore.active!==info.id||townStore.temporary)return;
  try{
    if(window.localStorage.getItem(key)!==text)return;
    const shot=document.createElement('canvas');
    shot.width=224;shot.height=126;
    const w=Math.min(canvas.width,canvas.height*16/9),h=w*9/16;
    shot.getContext('2d').drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,224,126);
    const picture=shot.toDataURL('image/jpeg',.68);
    if(picture.length<16000)window.localStorage.setItem(key,JSON.stringify({...info,picture}));
  }catch{} // 縮小画像を作れなくても作品の保存・復帰には影響させない。
}
function rememberTown(saved=town){
  if(trial)return;
  try{
    const suffix=collection?.id||'',id=townStore.active;
    window.localStorage.setItem('rail-entry-town:'+suffix,id);
    const info={id,train:typeName(routeModel(saved)||saved.train),rails:saved.rails.length,stations:saved.stations?.length||0,parts:saved.props.length};
    const key='rail-entry-info:'+suffix,days='rail-field-sizes:'+suffix;
    // 各土地の前日までの規模と現在の規模だけを持ち、無制限に履歴を増やさない。
    if(saved.land||id==='empty'){
      const day=new Date().toDateString();
      let sizes={};
      try{sizes=JSON.parse(window.localStorage.getItem(days))||{};}catch{}
      const old=sizes[id],before=old?.day===day?old.before:old?.now;
      sizes[id]={day,before,now:info.rails+info.parts};
      if(before!=null)info.growth=info.rails+info.parts-before;
      window.localStorage.setItem(days,JSON.stringify(sizes));
    }
    const text=JSON.stringify(info);
    window.localStorage.setItem(key,text);
    previewJob={key,text,info,at:performance.now()+800};
  }catch{}
}
try{trainLibrary=localStorage.getItem(LIBRARY_KEY)===null&&localStorage.getItem(LEGACY_LIBRARY_KEY)===null?clone(TRAIN_EXAMPLES):readLibrary(localStorage);}catch{libraryWritable=false;libraryError='保存した電車を読みこめません。元のデータを守るため、新しい保存を止めています。';}
if(trial)libraryWritable=false;
if(libraryWritable&&townWritable){try{const merged=mergeSceneLibrary(trainLibrary,town,{migrateLegacy:!freshEntry&&localStorage.getItem(LIBRARY_KEY)===null&&localStorage.getItem(LEGACY_LIBRARY_KEY)===null});trainLibrary=merged.items;town=merged.scene;}catch(e){libraryError=e.message;libraryWritable=false;}}
async function saveInitialTrainLibrary(){
 try{const plan=await commitTrainLibrary(trainLibrary,town,localStorage.getItem(LIBRARY_KEY));trainLibrary=plan.items;town=plan.scene;}
 catch(e){const retryable=isQuotaError(e)&&localStorage.getItem(JOURNAL_KEY)===null;libraryWritable=retryable;libraryError=retryable?'保存容量が不足しています。編集はできますが、保存時に空き容量が必要です。':e.message;}
}
if(libraryWritable&&townWritable)await saveInitialTrainLibrary();
if(freshEntry&&!townStore.raw)townStore={...townStore,active:entryId};
if(!townWritable){libraryWritable=false;libraryError=townStoreError;}
if(localStorage.readOnly&&!townStoreError){
 townStore.temporary=true;townWritable=false;libraryWritable=false;
 libraryError='このスマホ・パソコンの保存庫を開けないため、移行前のデータを一時表示しています。編集した街はファイルに保存してください。';
 $('#save-status').textContent=libraryError;
}
const townChooser=setupTownChooser({current:()=>({fixed:!!(town.trip||isStationLoop(town)||isMountain(town)),active:townStore.active,saved:Object.keys(townStore.slots),slots:townStore.slots,error:townStoreError}),select:switchTown,edit:()=>setMode('build'),blocked:townBlockReason});
setupTownDeletion({snapshot:()=>({...townStore,live:liveTownText}),blocked:townBlockReason,erase:async(snapshot,id)=>{
 if(townBlocked())throw Error(townBlockReason());
 if(townStore.temporary)throw Error(libraryError);
 const wasActive=id===townStore.active;townSwitchBusy=true;
 try{const next=await withStorageLock(()=>deleteTown(localStorage,snapshot,id,s=>validateScene(s,KIT),{format:'rail-town',version:3,rails:[],props:[],train:'original',formation:defaultFormation(2)}));townStore=next;liveTownText=next.live;
 try{
   const suffix=collection?.id||'',key='rail-field-sizes:'+suffix;
   if(wasActive){previewJob=null;window.localStorage.removeItem('rail-entry-info:'+suffix);}
   const sizes=JSON.parse(window.localStorage.getItem(key));if(sizes?.[id]){delete sizes[id];window.localStorage.setItem(key,JSON.stringify(sizes));}
 }catch{}
 if(wasActive){replayEpoch.suppress();townWritable=false;trainState.playing=false;window.location.reload();}else townChooser.refresh();
 }finally{townSwitchBusy=false;ui();}
}});
try{const j=localStorage.getItem('rail-town-replay');if(j)journey=validateReplay(JSON.parse(j),KIT)}catch(e){journey=null;say('以前の走行記録を読みこめませんでした。保存した街はそのままです。')}
async function init(){try{await Promise.all(Object.keys(KIT.pieces).filter(k=>k!=='crossing'&&!KIT.pieces[k].procedural).map(async key=>{const gltf=await loader.loadAsync('./assets/'+key+'.glb');railTemplates.set(key,collect(gltf.scene))}));
  // Classify the saved scene before selecting the two formations. The road and
  // rail models can then download while the synchronous town rebuild runs.
  if(entryChoice&&townStore.active!==entryId){
    if(!await switchTown(entryId,false,null,true))throw Error('街を開けませんでした。');
  }else{
  await prepareScenery(town);
  activeDistrict=isDistrict(town,KIT);
  refreshTwin();
  const trainPreparation=loadTrain(town.train);
  changed('街の準備ができました。発車して車窓をながめてみましょう。');
  fit();palette();
  await Promise.all([trainPreparation,trafficLoad]);
  }
  const entryParams=new URLSearchParams(location.search);
  const openCab=entryId==='district'&&activeDistrict&&entryParams.get('cab')==='1';
  setLighting('day');if(openCab||isSuspended(town))setCamera('front');else if(isIsland(town)||isMountain(town)||isIntercity(town))setCamera('follow');else if(isTokyo(town))setCamera('front');else if(activeDistrict)setCamera('station');bootFrames=0;requestAnimationFrame(animate);if(entryId==='workshop')showWorkshop();
  if(entryParams.get('edit')==='1'&&townStore.active===entryId&&['empty','field-plain','field-coast','field-river'].includes(entryId)){
    setMode('build');
    if(town.rails.length) say('前につくった線路の続きから遊べるよ。');
    else if(town.land){
      say('「複線の環状線」で駅を２つまとめて置けるよ。');
      $('#land-twin').scrollIntoView({block:'nearest',inline:'nearest'});
      if(entryParams.get('lesson')==='1')requestAnimationFrame(openLesson);
    }
    else say('「線路」の「長い直線」からつないでみよう。');
  }
  if(trial)say('おためしの 路面電車「こもれび」だよ。「▶ 発車」で はしるよ。');
  const entryURL=new URL('./',location.href);entryURL.search=location.search;entryURL.searchParams.delete('town');entryURL.searchParams.delete('edit');entryURL.searchParams.delete('cab');entryURL.searchParams.delete('lesson');entryURL.searchParams.delete('ride');window.history.replaceState(null,'',entryURL);}catch(e){console.error(e);$('#load-detail').textContent='読みこみに失敗しました。ページを再読みこみしてください。'}}
if(trial)void setupTrialBar(collectionId);
setupColorPicker();
window.addEventListener('hashchange',()=>{if(location.hash==='#san-kai')location.reload();});
init();
document.querySelector('#photo').onclick=()=>canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='まちとレール_'+lightingPhase+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);say('いまの景色を写真に保存しました。');},'image/png');

setupStationAdControls();
