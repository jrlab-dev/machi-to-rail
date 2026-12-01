import {COMMUTER_EXAMPLES} from './train-design.mjs?v=prototype-shapes-1';

// Each recipe uses an existing running model. The editor saves ordinary paint
// values, so the player can change any colour and keep the result in the garage.
const recipes=[
 ['express-retro','0系風','丸い先頭と青い帯','#eee9d9','#244987','#244987','#eee9d9','#92979a'],
 ['express-long','E5系風','長い先頭と緑・ピンクの配色','#e2e6df','#c74882','#248e83','#248e83','#248e83'],
 ['express-short','E2系風','流線形と白・紺の配色','#edeff1','#cb5183','#253758','#eeeff0','#353f60'],
 ['limited-classic','485系風','クリーム地に赤い帯','#e9d7ab','#a6423f','#a6423f','#e6d4a8','#737474'],
 ['limited-stream','681系風','白い傾斜前面と青い帯','#ebeae3','#31577d','#747e87','#e8e7df','#72787c'],
 ['limited-panorama','GSE風','展望窓とローズ色の車体','#c4483f','#f2ece5','#a92e34','#b8433b','#807472'],
 ['tram','都電9000形風','えんじとクリームの路面電車','#85343b','#e5d3aa','#a79466','#85343b','#727674'],
 ['freight','EF65形風','青とクリームの電気機関車','#274e83','#ead8ad','#dfd2aa','#2c5081','#575c61'],
 ['steam','蒸気機関車風','黒いボイラーと動輪','#272a2b','#373b3d','#a99261','#242627','#333637'],
 ['maglev','L0系風','白い車体と青い帯','#eff2f4','#285da3','#315c97','#f4f5f6','#e9eef0']
];
export const WORKSHOP_PROTOTYPES=[
 ...COMMUTER_EXAMPLES.map(({id,label,design})=>({id,label,type:'original',design})),
 ...recipes.map(([type,name,feature,body,stripe,stripe2,face,roof])=>({
  id:type,type,label:name+' · '+feature,design:{name,body,stripe,stripe2,face,roof,door:body,doorSeparate:false}
 }))
];
