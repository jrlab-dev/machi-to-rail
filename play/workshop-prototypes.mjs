import {COMMUTER_EXAMPLES} from './train-design.mjs?v=prototype-shapes-1';

// Each recipe uses an existing running model. The editor saves ordinary paint
// values, so the player can change any colour and keep the result in the garage.
const recipes=[
 ['express-retro','丸い先頭の新幹線ふう','丸い先頭と青い帯','#eee9d9','#244987','#244987','#eee9d9','#92979a'],
 ['express-long','長い先頭の新幹線ふう','長い先頭と緑・ピンクの配色','#e2e6df','#c74882','#248e83','#248e83','#248e83'],
 ['express-short','流線形の新幹線ふう','流線形と白・紺の配色','#edeff1','#cb5183','#253758','#eeeff0','#353f60'],
 ['limited-classic','むかしの特急ふう','クリーム地に赤い帯','#e9d7ab','#a6423f','#a6423f','#e6d4a8','#737474'],
 ['limited-stream','白い特急ふう','白い傾斜前面と青い帯','#ebeae3','#31577d','#747e87','#e8e7df','#72787c'],
 ['limited-panorama','展望特急ふう','展望窓とローズ色の車体','#c4483f','#f2ece5','#a92e34','#b8433b','#807472'],
 ['tram','路面電車ふう','えんじとクリームの路面電車','#85343b','#e5d3aa','#a79466','#85343b','#727674'],
 ['freight','電気機関車ふう','青とクリームの電気機関車','#274e83','#ead8ad','#dfd2aa','#2c5081','#575c61'],
 ['steam','蒸気機関車ふう','黒いボイラーと動輪','#272a2b','#373b3d','#a99261','#242627','#333637'],
 ['maglev','リニアふう','白い車体と青い帯','#eff2f4','#285da3','#315c97','#f4f5f6','#e9eef0']
];
export const WORKSHOP_PROTOTYPES=[
 ...COMMUTER_EXAMPLES.map(({id,label,design})=>({id,label,type:'original',design})),
 ...recipes.map(([type,name,feature,body,stripe,stripe2,face,roof])=>({
  id:type,type,label:name+' · '+feature,design:{name,body,stripe,stripe2,face,roof,door:body,doorSeparate:false}
 }))
];
