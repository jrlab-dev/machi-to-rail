export function buildFloor({box,obstacle,sign},y,trim) {
  box(0,y+.01,-1,19,.028,14,'#c0a381');
  box(0,y+.025,-1,4,.022,17,'#bb7757');
  for(const x of [-7.7,-3.6,3.6,7.7])for(const z of [-7.4,-3.6,.6]){
    obstacle(x,y+.67,z,1.52,1.28,1.2,'#9d6548');
    box(x,y+1.34,z,1.71,.14,1.37,'#f4ddad');
    for(const dx of [-.94,.94]){
      obstacle(x+dx,y+.55,z,.48,1.1,.76,'#427777');
      box(x+dx,y+.61,z,.59,.16,.8,'#72978c');
    }
    box(x,y+1.5,z,.27,.2,.26,'#e5f0db');
    box(x,y+3.66,z,.86,.17,.86,'#e3a959');
    box(x,y+4.19,z,.035,.9,.035,trim);
  }
  obstacle(-5.8,y+.55,4.2,7,1.1,1.15,'#84533f');
  box(-5.8,y+1.18,4.2,7.1,.16,1.28,'#eacfa7');
  sign('オーシャン・テーブル',0,y+3.3,-7,'#fff2d1','#285b62',5.2);
}
