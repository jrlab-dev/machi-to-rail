// The land beyond the summit for the lake ropeway: the steaming 地獄谷 basin, the slope down to the lake and the lake.
// It replaces a rectangle of the mountain map's coarse outer slopes (see mountain-renderer: outer), so its edge
// follows that coarse mesh exactly and no crack shows. Pure functions apart from a height cache.
import {naturalMountainHeight,terrainRandom} from './mountain-data.mjs?v=drive-view-1';
import {LAKEWAY_STATIONS,LAKEWAY_YAWS,LAKEWAY_SECTIONS,LAKEWAY_HANG,lakewaySectionCoordinates} from './lakeway-data.mjs?v=lakeway-1';
const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,r=(a,b)=>terrainRandom(a*157+b*311),u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return r(i,j)*(1-u)*(1-v)+r(i+1,j)*u*(1-v)+r(i,j+1)*(1-u)*v+r(i+1,j+1)*u*v;};
// A soft minimum: where two shapes meet, the ground rounds over instead of leaving a crease.
const smin=(a,b,k)=>{const h=Math.max(0,Math.min(1,.5+.5*(b-a)/k));return b+(a-b)*h-k*h*(1-h);};
// Ridged noise (0..~.9): sharp crests and soft hollows, for hills that read as ridges and valleys, not one smooth sheet.
const ridged=(x,y)=>{let sum=0,a=.5,f=1;for(let o=0;o<4;o++){const n=1-Math.abs(2*noise(x*f+o*31.7,y*f+o*17.3)-1);sum+=n*n*a;a*=.5;f*=2.07;}return sum;};
// The coarse outer mesh of the mountain map: a 9000 m square, 160 cells a side, centred on (0, 420).
export const OUTER={size:9000,cells:160,step:9000/160,x0:-4500,yTop:4920};
// The patch, in whole outer cells: an L. The rectangle x -1462.5..4500, y 1095..4920 without its south-west corner
// (the notch, x < 1125 and y < 1545), where the detailed valley mesh, the summit and the big ropeway are.
// Its north and east edges are the outer mesh's own edges (the end of the world), so only the west edge, the
// notch's two edges and the south edge have to meet the outer mesh. Reaching west lets the high ridge beside the
// lake (1300 to 2400 m at x 300..1100) become hills that climb slowly to the far western peaks.
export const LAKE_PATCH={ix0:54,ix1:160,iy0:0,iy1:68,notch:{ix:100,iy:60}};
LAKE_PATCH.x0=OUTER.x0+LAKE_PATCH.ix0*OUTER.step;LAKE_PATCH.x1=OUTER.x0+LAKE_PATCH.ix1*OUTER.step;
LAKE_PATCH.y1=OUTER.yTop-LAKE_PATCH.iy0*OUTER.step;LAKE_PATCH.y0=OUTER.yTop-LAKE_PATCH.iy1*OUTER.step;
LAKE_PATCH.notch.x=OUTER.x0+LAKE_PATCH.notch.ix*OUTER.step;LAKE_PATCH.notch.y=OUTER.yTop-LAKE_PATCH.notch.iy*OUTER.step;
// m widens the patch (m > 0) or narrows it (m < 0) on every side, the notch's included.
export const inLakePatch=(x,y,m=0)=>{const P=LAKE_PATCH,N=P.notch;return x>P.x0-m&&x<P.x1+m&&y>P.y0-m&&y<P.y1+m&&!(x<N.x-m&&y<N.y-m);};
// Height the outer mesh shows at (x,y): its vertices are naturalMountainHeight-0.5, split along the cell diagonal
// the way three.js PlaneGeometry splits it.
const outerCache=new Map();
const outerVertex=(ix,iy)=>{const k=ix*1000+iy;let h=outerCache.get(k);if(h===undefined){h=naturalMountainHeight(OUTER.x0+ix*OUTER.step,OUTER.yTop-iy*OUTER.step)-.5;outerCache.set(k,h);}return h;};
export function outerHeight(x,y){const fx=(x-OUTER.x0)/OUTER.step,fy=(OUTER.yTop-y)/OUTER.step,ix=Math.floor(fx),iy=Math.floor(fy),u=fx-ix,v=1-(fy-iy);
 const ha=outerVertex(ix,iy),hb=outerVertex(ix,iy+1),hc=outerVertex(ix+1,iy+1),hd=outerVertex(ix+1,iy);
 return v>=u?hb+v*(ha-hb)+u*(hd-ha):hb+u*(hc-hb)+v*(hd-hc);}

// ---- Features --------------------------------------------------------------------------------------------
const [S0,S1,S2]=LAKEWAY_STATIONS;
// 地獄谷: an oval basin under the first section, its floor 200 m below the cabins.
export const HELL={d:500,q:-25,along:235,across:215,floor:224};
export function hellCoordinates(x,y){const [d,q]=lakewaySectionCoordinates(0,x,y),a=(d-HELL.d)/HELL.along,b=(q-HELL.q)/HELL.across;return {d,q,r:Math.hypot(a,b),a,b};}
export function hellPoint(r,angle){const d=HELL.d+Math.cos(angle)*r*HELL.along,q=HELL.q+Math.sin(angle)*r*HELL.across,s=Math.sin(LAKEWAY_YAWS[0]),c=Math.cos(LAKEWAY_YAWS[0]);return [S0.x+c*d-s*q,S0.y+s*d+c*q];}
// The lake: a long oval from the lake station, along the second section's direction.
export const LAKE={level:200,along:1020,across:800,start:28};
// Its long axis is turned east of the second section, toward the open ground (the high peaks are close on the west).
export const LAKE_YAW=LAKEWAY_YAWS[1]-31*Math.PI/180;
const L2=[Math.cos(LAKE_YAW),Math.sin(LAKE_YAW)];
export const LAKE_CENTRE=[S2.x+L2[0]*(LAKE.start+LAKE.along),S2.y+L2[1]*(LAKE.start+LAKE.along)];
// How far the shore bulges out (1 = the plain oval) at angle ang round the centre. The southern tip, by the station, stays put.
// A bay on the west side and a wooded point on the east give the shore a shape a boat can go round; the south-east
// shore keeps back from the high mountains on the edge of the map.
const bump=(ang,at,width)=>{const d=Math.atan2(Math.sin(ang-at),Math.cos(ang-at))/width;return Math.exp(-d*d);};
export function lakeWobble(ang){const south=Math.max(0,-Math.cos(ang))**6;return 1+(.06*Math.sin(ang*3+1.3)+.045*Math.sin(ang*5+.4)+.025*Math.sin(ang*9+2.2)+.012*Math.sin(ang*17+.8)+.16*bump(ang,1.75,.16)-.13*bump(ang,-.85,.09)-.2*bump(ang,-2.05,.3))*(1-south);}
// Islands, in lake coordinates (u along the axis, v across, to the left): radii along/across and the top above the water.
export const LAKE_ISLANDS=[{u:260,v:-300,ru:120,rv:75,top:30,yaw:.5},{u:720,v:250,ru:45,rv:34,top:13,yaw:-.3}];
function islandShore(u,v){let best=-Infinity;for(const i of LAKE_ISLANDS){const c=Math.cos(i.yaw),s=Math.sin(i.yaw),a=(u-i.u)*c+(v-i.v)*s,b=-(u-i.u)*s+(v-i.v)*c,r=Math.hypot(a/i.ru,b/i.rv);best=Math.max(best,(1-r)*Math.min(i.ru,i.rv));}return best;}
export const LAKE_AXES=L2;
export function lakeCoordinates(x,y){const dx=x-LAKE_CENTRE[0],dy=y-LAKE_CENTRE[1],u=dx*L2[0]+dy*L2[1],v=-dx*L2[1]+dy*L2[0],ang=Math.atan2(v/LAKE.across,u/LAKE.along),wobble=lakeWobble(ang);
 const r=Math.hypot(u/LAKE.along,v/LAKE.across)/wobble,island=islandShore(u,v);return {u,v,r,ang,island,shore:Math.max((r-1)*Math.min(LAKE.along,LAKE.across)*wobble,island)};}
// The quay in front of the lake station: a flat apron a little above the water.
export const QUAY={level:202.4};
// Steam vents (fumaroles): basin coordinates r (0 = centre, 1 = rim) and angle; strength scales the plume.
export const HELL_VENTS=[[.12,.4,1.2],[.3,2.1,1],[.42,-1.2,.9],[.55,.9,.8],[.25,-2.6,.9],[.6,2.8,.7],[.68,-.3,1],[.5,-2.1,.6],[.36,1.4,.7],[.75,1.9,.8],[.8,-1.6,.6]];
// Small milky hot pools on the basin floor.
export const HELL_POOLS=[[.18,-.6,16],[.33,2.6,11],[.2,1.9,9]];

// The patch melts into the outer mesh near the two edges that meet it: over 230 m on the south and on the west by
// 地獄谷 (it is close to them), over 520 m on the west further north, where the high peaks would stand up as a wall.
// East of 地獄谷 (and short of the east end of the world, which must stay a low ridge) the south edge takes 820 m, so the high outer ground there rises gently behind the lake's hills.
// The far west edge melts over 1300 m into the western peaks; the notch's edges over 230 m by 地獄谷 and the summit,
// widening to 700 m further west along its top.
const BLEND={south:230,southEast:820,west:1300,notch:230,notchWest:700};
export function lakewayEdgeWeight(x,y){const P=LAKE_PATCH,N=P.notch;
 const dn=x<N.x&&y<N.y?0:x<N.x?y-N.y:y<N.y?x-N.x:Math.hypot(x-N.x,y-N.y),notchWidth=BLEND.notch+(BLEND.notchWest-BLEND.notch)*smooth((N.x-x-200)/900);
 const south=x>=N.x?(y-P.y0)/(BLEND.south+(BLEND.southEast-BLEND.south)*smooth((x-2100)/400)*(1-smooth((x-3700)/500))):Infinity;
 return 1-smooth(Math.min((x-P.x0)/BLEND.west,dn/notchWidth,south));}
// Toward the end of the world (north and east) the hills rise into a ragged ridge that hides the edge from every station.
export const WORLD_RIDGE={top:620,slope:.5};
const ridgeTop=(x,y)=>WORLD_RIDGE.top+60+180*(ridged(x/650,y/650)-.4)+40*(noise(x/120,y/120)-.5);
const worldEdge=(x,y)=>Math.min(OUTER.x0+OUTER.size-x,OUTER.yTop-y);
// The hills round the lake, s metres from the water: beaches here, rocky banks there, then ridges and hollows
// climbing to a few hundred metres, as round a mountain lake.
function lakeHills(x,y,s){const rocky=smooth((noise(x/260,y/260)-.45)/.25),near=s*(.07+.33*rocky)+(noise(x/30,y/30)-.5)*3*smooth(s/20);
 const far=270*(1-Math.exp(-s/520))+s*.04+ridged(x/540,y/540)*200*smooth((s-30)/300)-40*smooth((s-30)/300)+(noise(x/90,y/90)-.5)*24;
 return LAKE.level-1.5+near+(far-near)*smooth((s-20)/170);}
// The shape before it melts into the outer mesh.
function shape(x,y){
 let h=naturalMountainHeight(x,y);
 if(h>360)h=360+(h-360)*.5;// hills round the lake stay hills, not the high peaks further out
 // Slope from the 地獄谷 knoll down to the lake: a broad valley under the second section.
 const [d2,q2]=lakewaySectionCoordinates(1,x,y),dd=Math.max(-200,Math.min(1100,d2));
 const clear=8+26*smooth((dd-20)/150)*smooth((870-dd)/170),ramp=dd<0?404:dd<=900?Math.min(404,LAKEWAY_SECTIONS[1].height(dd)-LAKEWAY_HANG-.25-clear+Math.sin(dd/70)*4*smooth((dd-60)/60)*smooth((840-dd)/60)):QUAY.level-(dd-900)*.2;
 const valley=ramp+Math.max(0,Math.abs(q2)-25)*.28+(noise(x/70,y/70)-.5)*10*smooth((Math.abs(q2)-30)/40),inValley=smooth((dd+120)/120)*(1-smooth((Math.abs(q2)-260)/180))*(1-smooth((d2-960)/80));
 h+=(Math.min(h,valley)-h)*inValley;
 // 地獄谷 basin: steep crumbling walls down to a rough floor.
 const b=hellCoordinates(x,y),edge=1+.12*Math.sin(Math.atan2(b.b,b.a)*4+.7)+.08*(noise(x/60,y/60)-.5);
 if(b.r<edge*1.25){const t=b.r/edge,bowl=HELL.floor+(h-HELL.floor)*Math.pow(smooth((t-.28)/.82),1.15)+((noise(x/24,y/24)-.5)*12*smooth(t/.4)+(noise(x/9,y/9)-.5)*3)*(1-smooth((t-1)/.24));h=Math.min(h,bowl);}// the roughness fades out before the bowl ends, so its rim leaves no step
 // The knoll the 地獄谷 station stands on, on the far rim.
 const k=Math.hypot(x-S1.x,y-S1.y),knoll=LAKEWAY_STATIONS[1].rope-5.6-6.5-Math.max(0,k-26)*.5-(noise(x/40,y/40)-.5)*6*smooth((k-30)/30);
 if(k<260)h+=(Math.max(h,knoll)-h)*(1-smooth((k-190)/70));// fades out, so its edge is a slope, not a cliff
 // The lake: shores fall to the water, the bed under it.
 const l=lakeCoordinates(x,y);
 if(l.island>0){const top=LAKE_ISLANDS.reduce((m,i)=>Math.max(m,i.top),0),t=smooth(l.island/45);h=LAKE.level-1+Math.min(top,l.island*.55)*(.75+.25*t)+(noise(x/18,y/18)-.5)*4*t;}
 else if(l.shore<0)h=LAKE.level-1.5-Math.min(34,-l.shore*.07);
 else{h=smin(h,lakeHills(x,y,l.shore),30);
  // Away from the ropeway's valley, 地獄谷 and its knoll, the hills round the lake take their own ridged shape.
  const free=(1-inValley)*smooth((b.r-1.4)/1.1)*smooth((k-300)/420)*(1-smooth((l.shore-1300)/400));h+=(lakeHills(x,y,l.shore)-h)*free;}
 // The ridge at the end of the world. It stands back from the lake: it may not rise out of the water or the shore.
 h=Math.max(h,ridgeTop(x,y)-worldEdge(x,y)*WORLD_RIDGE.slope-(1-smooth(l.shore/850))*600*smooth((worldEdge(x,y)-40)/560));
 // The quay round the lake station.
 const apron=(1-smooth((Math.abs(q2)-42)/14))*(1-smooth((-(d2-900)-60)/20))*(1-smooth((d2-900-16)/6));
 if(apron>0)h+=(QUAY.level-h)*apron;
 // A dredged basin in front of the quay wall (15.5 m out), so the quay stands in the water.
 const basin=smooth((d2-900-15.5)/1)*(1-smooth((Math.abs(q2)-40)/12))*(1-smooth((d2-900-140)/40));
 if(basin>0)h+=(Math.min(h,LAKE.level-4)-h)*basin;
 return h;
}
const cache=new Map();
// Ground height anywhere in the patch (outside it: the outer mesh).
// Edges included: the patch's own edge vertices on the end of the world belong to it.
export function lakewayTerrainHeight(x,y){const P=LAKE_PATCH,N=P.notch;if(x<P.x0||x>P.x1||y<P.y0||y>P.y1||(x<N.x&&y<N.y))return outerHeight(x,y);const w=lakewayEdgeWeight(x,y);if(w>=1)return outerHeight(x,y);const s=shape(x,y);return s+(outerHeight(x,y)-s)*w;}
// What the ground is made of there: 'water' 'lake-bed' 'shore' 'quay' 'hell' 'rim' 'forest'.
export function lakewayGround(x,y,h=lakewayTerrainHeight(x,y)){
 const l=lakeCoordinates(x,y);if(l.shore<-2)return 'lake-bed';
 const [d2,q2]=lakewaySectionCoordinates(1,x,y);if(Math.abs(q2)<40&&d2>840&&d2<920&&Math.abs(h-QUAY.level)<.6)return 'quay';
 if(l.shore<14||h<LAKE.level+3)return 'shore';
 const b=hellCoordinates(x,y);if(b.r<1.02)return 'hell';if(b.r<1.3)return 'rim';
 if(Math.hypot(x-S1.x,y-S1.y)<70)return 'rim';
 return 'forest';
}
export {smooth,noise};
