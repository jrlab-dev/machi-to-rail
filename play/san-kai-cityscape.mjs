import {addUrbanBuildings} from './urban-buildings.mjs';
import {center} from './san-kai-service.mjs?v=rail-97';

const roofColors=['#54656b','#855f55','#667363','#666477'];
const awnings=['#3b817a','#ad704b','#688399','#a25248'];
const walls=['#d9ccb7','#dfd6bb','#b89f8c','#c3cbc2'];

export function addTripTown({T,group,index,box,stone,lit}){
  const start=index*100, mid=start+50;
  const downtown=mid<2100, castle=mid>=9000&&mid<11200;
  const city=downtown||castle;
  const farms=mid>=5000&&mid<9000;
  const coast=mid>=15800;
  if(!city&&!farms&&!coast&&mid>=4300)return;
  const lots=[];
  let seed=Math.imul(index+7,2654435761)>>>0;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function house(side,m,offset,shop){
    const x=center(m)+side*offset, w=6+random()*2,d=8+random()*3;
    const h=(random()>.45?6:3.6),color=Math.floor(random()*4);
    box(x,h/2-.42,m,w,h,d,walls[color]);
    for(const half of [-1,1])box(x+half*w*.25,h+.14,m,w*.55,.29,d+.9,roofColors[color],-half*.30);
    box(x,h+.73,m,.3,.22,d+1,roofColors[color]);
    const front=x-side*(w/2+.04);
    box(front,1.32,m,.12,2.58,d*.83,'#645c54');
    for(const dz of [-.29,0,.29]){
      box(front-side*.10,1.54,m+d*dz,.12,1.76,d*.23,shop?'#e6cb98':'#92aeb0',0,shop?lit:stone);
      box(front-side*.17,1.52,m+d*dz,.07,1.77,.08,'#655f58');
    }
    if(h>5)box(front,4.18,m,.14,1.17,d*.7,'#728994');
    if(shop){
      box(front-side*.59,2.97,m,1.45,.22,d*.92,awnings[color],side*.10);
      box(front-side*1.24,2.77,m,.16,.35,d*.92,awnings[color]);
      box(front-side*.65,.13,m+d*.35,1.1,.8,.85,'#a68b65');
    }
  }
  function road(side,offset,width){
    const roadX=(center(start)+center(start+100))/2;
    const yaw=-Math.atan2(center(start+100)-center(start),100);
    const len=Math.hypot(100,center(start+100)-center(start))+.04;
    box(roadX+side*offset,-.31,mid,width,.32,len,'#696b69',0,stone,yaw);
    box(roadX+side*(offset-width/2-.9),-.17,mid,1.75,.56,len,'#b3b1a6',0,stone,yaw);
    for(const n of [13,38,63,88]){
      const m=start+n;
      box(roadX+(n-50)*(-Math.tan(yaw))+side*offset,-.14,m,.12,.025,7,'#d4cfaf',0,stone,yaw);
    }
  }
  for(const side of [-1,1]){
    if(coast){
      if(side>0)continue;
      road(side,24,5.3);
      const inn=[166,172,175,178,180].includes(index);
      for(let n=0;n<3;n++){
        const m=start+17+33*n;
        if(!inn||n!==1)house(side,m,36+random()*5,true);
        const x=center(m)-28;
        box(x,1.18,m,.22,3.12,.22,'#70634e');
        box(x,2.85,m,.75,.86,.75,'#ffdda3',0,lit);
        box(x,3.35,m,.95,.12,.95,'#504c48');
      }
      continue;
    }
    if(city){
      road(side,24,7);
      for(let n=0;n<5;n++){
        const m=start+n*20+10,style=Math.floor(random()*6);
        // Leave a public garden in front of the keep, visible at passenger eye level.
        if(castle&&side<0&&Math.abs(m-9950)<52)continue;
        if(castle||n%3===0)house(side,m,33,true);
        else lots.push({x:center(m)+side*35,z:start-m,w:13+random()*3,d:10+random()*4,h:11+random()*18,
          kind:style,near:true,rotation:side*Math.PI/2,seed:seed>>>1,y:-.46});
        const back=m+4,depth=17+random()*10,height=downtown?22+random()*45:12+random()*16;
        lots.push({x:center(back)+side*(68+random()*17),z:start-back,w:16+random()*3,d:depth,h:height,
          kind:style,near:false,rotation:side*Math.PI/2,seed:seed>>>1,y:-.46});
      }
      if((index+side)%3===0){
        const m=start+56,x=center(m)+side*24;
        for(let stripe=-2;stripe<=2;stripe++)box(x+stripe*1.16,-.105,m,.64,.03,3.0,'#dbd6c0');
        const bus=index%4===0,w=bus?2.35:1.7,d=bus?8.8:3.8;
        const carX=center(m+13)+side*25.4;
        box(carX,.36,m+13,w,.78,d,bus?'#668f8c':'#9a735e');
        box(carX,bus?1.46:.97,m+13,w*.90,bus?1.44:.50,d*.78,'#526c78');
        box(carX,bus?2.25:1.27,m+13,w*.94,.15,d*.83,'#d2c8ae');
      }
      const m=start+32,x=center(m)+side*20;
      box(x,2.4,m,.14,5.5,.14,'#525b5b');
      box(x+side*.65,5.1,m,1.44,.16,.18,'#697376');
      box(x+side*1.13,4.99,m,.60,.12,.32,'#ffdf9d',0,lit);
    }else if(farms){
      for(let n=0;n<3;n++){
        const x=center(mid)+side*(36+n*44);
        box(x,-.31,mid,42,.33,96,'#a59467');
        box(x,-.12,mid,40,.09,93,['#92a35d','#b5ae64','#80958a'][(n+Math.abs(index))%3]);
        for(let r=-16;r<=16;r+=4)box(x+r,-.048,mid,.32,.08,90,'#7c8b51');
      }
      box(center(mid)+side*57.5,-.12,mid,1.3,.09,100,'#759da0');
      if(index%3===1){
        house(side,start+34,49,false);
        house(side,start+56,63,false);
        const m=start+69,x=center(m)+side*40;
        box(x,1.22,m,5.9,3.3,11,'#9c8c71');
        for(const half of [-1,1])box(x+half*1.55,3.15,m,3.35,.24,12,'#6f7778',-half*.25);
        box(x-side*3,1.4,m,.11,2.4,3.4,'#626861');
      }
      if(index%4===2){
        for(const offset of [27,38]){
          const m=mid+18,x=center(m)+side*offset;
          box(x,.76,m,7,2.22,20,'#b7c7bd');
          for(const half of [-1,1])box(x+half*1.81,2.29,m,4,.19,20.3,'#d2dcd0',-half*.26);
          for(let n=-8;n<=8;n+=4)box(x-side*3.53,.81,m+n,.11,2.18,.095,'#858e86');
        }
      }
    }else{
      road(side,21,5.5);
      for(let n=0;n<5;n++){
        const m=start+10+n*20;house(side,m,32+random()*3,n===2&&index%2===0);
        box(center(m)+side*27,.24,m-5,1.4,1.32,6.2,'#62794d');
        if(n%2===0)house(side,m+5,53,false);
      }
    }
  }
  if(castle&&index===99){
    const x=center(mid)-66;
    box(x,1.5,mid,31,4.0,34,'#797c73');
    for(let k=0;k<3;k++){
      const w=23-k*5,d=26-k*5,y=3.6+k*5;
      box(x,y+2.0,mid,w,4,d,'#e5dfcf');
      for(const side of [-1,1])box(x+side*w*.25,y+4.35,mid,w*.59,.60,d+3,'#4f6064',-side*.23);
      for(let j=-2;j<=2;j++){
        box(x+w/2+.04,y+2.55,mid+j*d*.15,.14,1.14,d*.082,'#725e46');
        box(x+w/2+.12,y+2.55,mid+j*d*.15,.06,.9,d*.065,'#dbbb83',0,lit);
        box(x+w/2+.16,y+2.55,mid+j*d*.15,.04,.97,.08,'#615747');
      }
      box(x+w/2+.12,y+.44,mid,.28,.68,d,'#6b6055');
      box(x,y+1.8,mid+d/2,w*.7,.77,.13,'#585e59');
    }
  }
  addUrbanBuildings(T,group,lots);
}
