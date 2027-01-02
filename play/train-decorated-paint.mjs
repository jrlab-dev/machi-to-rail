import {trimTrain} from './train-trim.mjs';
import {finishTrain} from './train-lighting.mjs';
import {prepareCustomLights} from './train-custom-lights.mjs?v=train-lamps-1';
import {prepareTrainShape} from './train-shape-3d.mjs?v=prototype-shapes-1';
import {attachDecorations} from './train-decoration-3d.mjs?v=rail-90';

// The train loader transfers the car groups out of root before live editing.
export function decoratePaint(model,design){
 const original=model.paint,shape=model.train==='original'?prepareTrainShape(model):prepareCustomLights(model);
 let release;
 let key='',clear=null;
 function update(d){
  release?.fit(d);
  shape?.apply(d);
  const next=d?.decorations?.length?JSON.stringify(d.decorations):'';
  if(key===next)return;
  clear?.();clear=null;key=next;
  if(next)clear=attachDecorations(model,d);
 }
 shape?.apply(design);
 const type=model.train;
 const stock=['original','tram','express-short','express-long','express-retro','maglev','limited-classic','limited-stream','limited-aero','limited-panorama','freight'].includes(type);
 finishTrain(model.root,stock?type:'');
 release=stock?trimTrain(model,design):null;
 // 飾りは仕上げの後に貼る。先に貼ると finishTrain が飾りの描画を上書きする。
 update(design);
 model.paint={...original,apply(d){original?.apply(d);update(d);},
  dispose(){release?.dispose();clear?.();clear=null;shape?.dispose();original?.dispose();}};
 return model;
}
