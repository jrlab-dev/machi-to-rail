import {validateBundle} from '../play/collection-store.mjs';

export const earlyOrigin='https://machi-to-rail.j-kato.chatgpt.site';
export function importWorkFile(raw){
 if(raw?.format==='rail-collection')return validateBundle(raw);
 const oldTrack=raw?.version===1&&Array.isArray(raw.items)&&(!raw.format||raw.format==='rail-town');
 const town=raw?.format==='rail-town'&&[2,3,4].includes(raw.version)&&Array.isArray(raw.rails)&&Array.isArray(raw.props);
 if(!oldTrack&&!town)throw Error('街ファイルの形式が違います。');
 const {trainLibrary,...scene}=raw;
 if(trainLibrary!==undefined&&!Array.isArray(trainLibrary))throw Error('電車の一覧を読み込めません。');
 const values={'rail-town-v2':JSON.stringify(scene)};
 if(trainLibrary!==undefined)values['rail-train-library-v2']=JSON.stringify({version:2,items:trainLibrary});
 return validateBundle({format:'rail-collection',version:1,values});
}

export function describeWorks({values}){
 const parse=key=>JSON.parse(values[key]??'null');
 const slots=Object.keys(parse('rail-town-slots-v1')?.slots||{}).length;
 const library=parse('rail-train-library-v2')??parse('rail-train-library-v1');
 return '街 '+(slots||(values['rail-town-v2']?1:0))+'件・保存した電車 '+(library?.items?.length??0)+'台'+(values['rail-town-replay']?'・走行記録あり':'');
}
