// 旅の記念印。版画の空と地形、車体、建物を同じインクで刷る。
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,fill='currentColor')=>'<path fill="'+fill+'" d="'+d+'"/>';
const paper='#fffaf0';
const line=(d,w=1,c='currentColor')=>'<path stroke="'+c+'" stroke-width="'+w+'" fill="none" d="'+d+'"/>';
const circle=(x,y,r,c='currentColor')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const box=(x,y,w,h,c)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c);
const windows=(x,y,n,step,w,h)=>repeat(n,i=>box(x+i*step,y,w,h,paper));
const sky=()=>repeat(19,i=>line('M0 '+(i*3+2)+'h200',.25+i*.023))+circle(149,28,19,paper)+circle(149,28,16);
const rails=()=>path('M0 93H200V100H0Z')+line('M0 96H200',1,paper)+repeat(18,i=>line('M'+i*12+' 97l-5 4',2,paper));
const hills=()=>path('M0 60 38 29 54 39 83 11 133 53 171 38 200 55V90H0Z')+path('M83 12 62 45 75 36 72 45 92 30 104 38Z M38 30 12 60 32 46 30 52Z',paper)+repeat(13,i=>line('M'+(100+i*4)+' 60l-18 -14',.7,paper));
const city=()=>repeat(12,i=>{let h=12+i*13%29;return box(i*17,69-h,15,h)+repeat(3,j=>windows(i*17+2,71-h+j*4,3,4,2,2))});
const wheel=(x,y,r)=>circle(x,y,r)+circle(x,y,r-1.8,paper)+circle(x,y,r-3.2);
const train=()=>path('M-4 42H121L156 38Q170 38 173 49L175 83 158 90H0Z')+line('M0 45H120L153 41M0 68H120L174 65M0 79H120L174 75',2,paper)+windows(2,49,9,13,10,14)+path('M125 48 145 45V61L125 63ZM149 45 167 44 169 59 149 61Z',paper)+circle(131,73,3,paper)+circle(165,70,3,paper)+line('M120 44V86 M43 46V84 M50 46V84 M94 46V84 M101 46V84',1,paper)+[12,24,83,95,130,155].map(x=>wheel(x,88,6)).join('')+line('M50 42 34 31 58 18 77 31 62 42M0 18H200M36 16H75',2);
const sea=()=>repeat(6,i=>repeat(5,j=>box(j*44-(i*17%26),78+i*4,38-i%3*5,1.7)));
const ship=()=>sea()+path('M7 60 55 64 191 58 170 76H32Z')+path('M34 60V47H60V36H123L142 45H166V59Z')+box(72,26,17,12)+line('M117 41V13M105 23H128M117 19L151 50',1.7)+windows(42,51,19,6,4,4)+windows(67,40,10,6,4,3)+line('M23 66L180 64',2,paper);
const tower=x=>box(x,7,32,53)+path('M'+x+' 7l9 -6h31l-8 6Z')+repeat(10,i=>line('M'+(x+2)+' '+(10+i*4.5)+'h27',1.6,paper))+line('M'+(x+23)+' 7v47',1.6,paper);
const scenes={
 train:()=>city()+train()+rails(),
 station:()=>city()+path('M0 8H114L184 36H0Z M23 34H31V97H23Z M90 32H95V88H90Z')+line('M0 30H161M15 13L86 31 117 15 147 30',2,paper)+path('M0 83H144L65 100H0Z')+line('M114 100 154 83M176 100 162 83',3)+box(109,39,5,48)+box(95,45,66,24)+windows(100,49,1,1,56,15)+line('M106 57H150 M128 50V63',2)+circle(51,52,17)+circle(51,52,14,paper)+line('M51 41V52L59 57',2.5),
 crossing:()=>city()+box(46,13,7,81)+line('M24 6 76 34M24 34 76 6',10)+line('M26 7 73 33M26 33 73 7',3,paper)+box(26,35,46,15)+circle(36,42,6,paper)+circle(62,42,6,paper)+circle(62,42,4)+box(29,64,25,32)+line('M42 72 203 48',9)+repeat(9,i=>line('M'+(56+i*18)+' '+(65-i*2.68)+'l5 8',8,paper))+rails(),
 mountain:()=>hills()+repeat(13,i=>path('M'+(i*17)+' '+(51+i*11%23)+'l-12 29h24Z'))+'<g transform="translate(20 59) rotate(-8) scale(.69 .52)">'+train()+'</g>'+path('M0 100 200 67V100Z'),
 ship,deck:()=>ship()+tower(46)+tower(103)+box(70,27,43,4)+line('M80 30 94 38 109 30',2),
 make:()=>path('M0 100V14L28 1 56 14 84 1 112 14 140 1 168 14 196 1 200 100H0Z')+windows(7,17,7,28,19,15)+box(10,39,180,48,paper)+repeat(3,i=>wheel(50+i*41,68,22))+line('M36 73H150L175 57',5,paper)+line('M36 73H150L175 57',2)+rails(),
 hoshimi:()=>box(0,0,200,100)+repeat(50,i=>circle(i*31%200,i*47%92,.4+i%3*.4,paper))+circle(154,27,18,paper)+circle(148,23,17)+path('M83 77V39Q83 18 96 5Q109 18 109 39V77L96 67Z M70 81 80 48V76ZM112 48 122 81 112 76ZM88 76 96 100 104 76Z',paper)+circle(96,32,5)+line('M0 95Q100 77 200 95',2,paper)
};
const inks={train:'#174b63',station:'#80372c',crossing:'#a03d23',mountain:'#215e50',ship:'#21567a',make:'#58415f',deck:'#164959',hoshimi:'#303451'};
export function stampArt(id){
 return '<svg viewBox="0 0 200 100" aria-hidden="true" focusable="false" style="color:'+inks[id]+'">'+box(0,0,200,100,paper)+sky()+scenes[id]()+repeat(3,i=>line('M0 '+(i+1)+'H200',.4))+'</svg>';
}
export const stampMark='<svg class="adventure-mark" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="#fff9ed" stroke="#b03927" stroke-width="2"/><circle cx="22" cy="22" r="16.8" stroke="#b03927" fill="none"/><path fill="none" d="M12 21L19 28 32 15" stroke="#b03927" stroke-width="2.5"/></svg>';
