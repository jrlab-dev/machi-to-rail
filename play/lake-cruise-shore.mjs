import * as T from 'three';
import {lakePoint,liftBerth,townBerth} from './lake-cruise-route.mjs';

const stone='#9b9b84',trim='#f6dfaf',roof='#294e55',red='#a05b44',road='#67736d';
function frame(parent,[x,y,z],direction=Math.PI*.75){
  const root=new T.Group();root.position.set(x,y,z);root.rotation.y=direction;parent.add(root);return root;
}
export function createShore(kit){
  const {box,cylinder,sign}=kit;
  const root=new T.Group();
  const town=frame(root,lakePoint(townBerth[0]+28,townBerth[1]-10,202.5));
  box(town,0,-3,32,145,6,120,stone);
  box(town,0,.3,36,145,.35,110,'#c6bc9e');
  box(town,0,.6,37,13,.12,96,road);
  box(town,-1,-.12,-24,11,1.1,27,'#786650');
  sign(town,'対岸の町',0,5,-2,10,2.8,Math.PI);
  for(let row=0;row<3;row++)for(const side of [-1,1])for(let i=0;i<3;i++){
    const x=side*(20+i*17),z=13+row*23,h=6+(i+row)%3*2;
    box(town,x,h/2,z,12,h,13,[trim,'#d8a678','#aabcaa'][(i+row)%3]);
    const cap=box(town,x,h+.7,z,13,1.6,14,(i+row)%2?red:roof);cap.rotation.z=.11*side;
    for(let j=0;j<3;j++)box(town,x+(j-1)*3,h-2,z-6.53,1.4,1.5,.12,roof);
    box(town,x,1.3,z-6.58,1.8,2.6,.15,'#734b3a');
  }
  for(const side of [-1,1])for(const z of [2,17,37,57,75]){
    cylinder(town,side*8,1.9,z,.22,3.8,red);
    cylinder(town,side*8,4.3,z,2.2,2.3,'#537a52',.8);
  }
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const buoy=lakePoint(870+i*30,16+side*22,200.6);
    cylinder(root,...buoy,.64,1.16,side===1?'#e99b59':'#edeee2',.45);
  }
  const lift=frame(root,lakePoint(...liftBerth));
  const gate=makeLiftTop(lift,kit);
  return {root,setGate(open){gate.position.y=5+11*open;}};
}
export function makeLiftTop(root,{box,sign}){
  const concrete='#506f72',beam='#1c525c';
  for(const x of [-13,13]){
    box(root,x,4,0,3,14,38,concrete);
    for(const z of [-16,16])box(root,x,17,z,2,35,2,beam);
  }
  box(root,0,33,0,30,2,36,beam);
  box(root,0,35,0,32,1,38,'#d6bb83');
  box(root,0,9,18,29,3,2,beam);
  sign(root,'水上エレベーター',0,9,-18,16,3,Math.PI);
  const gate=box(root,0,5,-17,22,10,.8,'#758d89');
  gate.position.y=16;
  return gate;
}
export function makeLowerShore(root,kit){
  const {box,cylinder}=kit;
  const rock='#53716a',dark='#365852';
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const height=215-i*16,x=side*(70+i*100),z=-55+Math.sin(i)*70;
      const mountain=cylinder(root,x,height*.1,z,115+i*10,height*1.45,i%2?rock:dark,27+i*5);
      mountain.rotation.y=i*.63;
      box(root,side*(24+i*24),3,35-i*17,15+i*4,8,105,stone);
    }
    box(root,side*13,100,0,2.1,211,2.1,'#748e87');
    for(const z of [-14,14])box(root,side*15,105,z,2.4,215,2.6,roof);
    for(let h=10;h<=200;h+=16)box(root,side*15,h,0,2.4,2.3,29,roof);
  }
  box(root,0,202,0,34,2.8,39,roof);
  box(root,0,201,-20,44,2.4,28,stone);
  box(root,0,12,18,32,3,2,roof);
  const gate=box(root,0,5,16,23,10,.8,'#758d89');
  const platform=new T.Group();root.add(platform);
  box(platform,0,-1.45,0,22,1.15,33,'#5d7775');
  box(platform,0,-.05,0,20.8,.13,31,'#428991');
  for(const x of [-10.8,10.8])box(platform,x,1.1,0,1.1,4,33,roof);
  box(root,0,103,-27,31,209,10,dark);
  return {platform,gate};
}
