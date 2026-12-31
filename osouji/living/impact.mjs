// Original impact graphics. All layers sample the same animation clock.
const inks=[
 ['#102bad','#2288ff','#61ffff','#071346'],
 ['#bb092d','#ff4726','#ffda49','#43061d'],
 ['#300e4b','#e01142','#ff5350','#0b021e'],
 ['#185693','#39cdf4','#d8ffff','#07264d'],
 ['#bc5006','#ffa000','#fff977','#491237'],
 ['#da3433','#ff8423','#ffed84','#661235']
]
const tau=2*Math.PI
const clamp=x=>Math.max(0,Math.min(1,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
const noise=i=>((Math.sin(i*79.31+1)*7465)%1+1)%1
const rays=Array.from({length:82},(_,i)=>[noise(i)*tau,noise(i+150),noise(i+320)])
function poly(g,fill,...p){
 g.beginPath();g.moveTo(p[0],p[1])
 for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
 g.closePath();g.fillStyle=fill;g.fill()
}
function arc(g,r,a,span,width,color){
 g.beginPath();g.arc(0,0,r,a,a+span)
 g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
function spark(g,x,y,s,ink){
 poly(g,ink,x-s,y,x-s*.17,y-s*.18,x,y-s*1.55,x+s*.17,y-s*.18,x+s,y,x+s*.17,y+s*.18,x,y+s*1.55,x-s*.17,y+s*.18)
}
function signature(g,id,t,r,bright){
 g.save()
 g.rotate(t*(id===2?-4:3))
 if(id===0||id===4){
  // Filter shield / automatic scanner
  for(let j=0;j<3;j++){
   const n=id===0?6:24
   for(let k=0;k<n;k++){
    const a=k*tau/n+j*.25
    if(id===0){
     g.beginPath();g.moveTo(Math.cos(a)*r,Math.sin(a)*r)
     g.lineTo(Math.cos(a+.96)*r,Math.sin(a+.96)*r)
     g.lineWidth=r*(j===1?.038:.012);g.strokeStyle=bright;g.stroke()
    }else arc(g,r,a,.17,k%3===0?r*.061:r*.02,bright)
   }
   r*=1.13
  }
 }else if(id===1||id===2){
  // Cyclone / accretion disk
  if(id===2){g.scale(1.4,.59);arc(g,r,0,tau,.34*r,'#090114')}
  for(let j=0;j<7;j++){
   g.rotate(tau/7)
   g.beginPath();g.moveTo(0,-r*.54)
   g.bezierCurveTo(r*.83,-r*.52,r*1.15,-r*.21,r*1.38,r*.91)
   g.quadraticCurveTo(r*.93,-r*.36,0,-r*.54)
   g.fillStyle=j%2?bright:'#fff';g.fill()
  }
 }else if(id===3){
  for(let i=0;i<9;i++){
   g.rotate(tau/9)
   poly(g,bright,0,-r*.63,r*.04,-r,-r*.1,-r*.98,r*.14,-r*1.62,0,-r*1.09,r*.14,-r*1.12)
  }
 }else{
  for(let j=0;j<12;j++){
   g.rotate(tau/12)
   spark(g,r*(j%2?1.23:1),0,r*(j%2?.075:.14),j%2?'#fff':bright)
  }
 }
 g.restore()
}
export function effects(flash){
 const field=flash.querySelector('.field'),g=field.getContext('2d')
 const streak=flash.querySelector('.streak')
 const panel=flash.querySelector('.figure'),label=flash.querySelector('b'),call=flash.querySelector('em')
 let id,w,h,side,cx,cy,font,stack,ratio
 function setup(index){
  id=index;w=flash.clientWidth;h=flash.clientHeight
  const [,main,bright]=inks[id]
  flash.style.setProperty('--hue',main);flash.style.setProperty('--rim',bright)
  ratio=Math.min(2,devicePixelRatio,1080/Math.max(w,h))
  field.width=Math.round(w*ratio);field.height=Math.round(h*ratio)
  stack=w<h*1.04
  side=Math.min(w*(stack?1.04:.64),h*(stack?.76:1.09))
  cx=w*(stack?.5:.305);cy=h*(stack?.373:.50)
  Object.assign(panel.style,{width:side+'px',height:side+'px',left:cx-side/2+'px',top:cy-side/2+'px'})
  font=Math.min(w*(stack?.134:.073),h*(stack?.10:.179))
  const glyphs=6
  font=Math.min(font,w*(stack?.86:.424)/glyphs)
  Object.assign(label.style,{fontSize:font+'px',left:w*(stack?.50:.751)+'px',top:h*(stack?.784:.52)+'px'})
  Object.assign(call.style,{fontSize:Math.min(w*(stack?.153:.114),h*(stack?.132:.157))+'px',left:w*(stack?.62:.777)+'px',top:h*(stack?.664:.495)+'px'})
  Object.assign(flash.querySelector('.buddy').style,{width:side*.23+'px',top:cy+side*.12+'px',left:cx+side*.21+'px'})
 }
 function draw(time,reduced){
  if(w!==flash.clientWidth||h!==flash.clientHeight)setup(id)
  const t=reduced?.34:time
  const [deep,main,bright,night]=inks[id]
  const close=reduced?0:1-ease((t-.147)/.096)
  const hit=Math.max(0,1-Math.abs(t-.25)/.077,1-Math.abs(t-.757)/.092)
  const x=cx+(w*(stack?.48:.342)-cx)*close,y=cy+(h*(stack?.408:.447)-cy)*close
  const shake=reduced?0:hit*hit*Math.sin(t*262)*side*.014
  panel.classList.toggle('zoom',close>.12&&!stack)
  panel.classList.toggle('crop',close>.12&&stack)
  const slash=clamp((t-.142)/.112)
  streak.style.opacity=reduced?0:.75*Math.sin(slash*Math.PI)
  streak.style.transform='translateX('+(slash*190-95)+'%)'
  const shift=id<3&&!reduced?side*.036*ease((t-.42)/.17):0
  panel.style.transform='translate('+(x-cx+shake+shift)+'px,'+(y-cy+shake*.53)+'px)'
  const reveal=ease((t-.199)/.058)
  const scale=1+hit*.045
  label.style.opacity=reveal
  label.style.transform='translate(-50%,-50%) translateX('+((1-reveal)*w*.62)+'px) rotate(-7deg) skew(-12deg) scale('+scale+')'
  call.style.opacity=1-ease((t-.156)/.043)
  call.style.transform='translate(-50%,-50%) rotate(-11deg) skew(-14deg) scale('+(1+.2*close)+')'
  g.setTransform(ratio,0,0,ratio,0,0)
  g.clearRect(0,0,w,h)
  const radius=Math.hypot(w,h)
  const bg=g.createRadialGradient(x,y,0,x,y,radius*.7)
  bg.addColorStop(0,'#fff');bg.addColorStop(.12,bright);bg.addColorStop(.28,main);bg.addColorStop(.58,deep);bg.addColorStop(1,night)
  g.fillStyle=bg;g.fillRect(0,0,w,h)
  g.save();g.translate(x,y)
  for(const [i,[a,l,k]] of rays.entries()){
   const speed=(k+t*(1.6+l*1.9))%1
   const start=side*(.13+.57*speed),end=radius
   const half=radius*(i%4===0?.073:.002+l*l*.018)
   g.save();g.rotate(a+.06*t)
   g.globalAlpha=(.16+.64*l)*Math.sin(speed*Math.PI)
   poly(g,[night,bright,'#fff',night][i%4],start,0,end,-half,end,half*.32)
   g.restore()
  }
  g.globalAlpha=.56+hit*.38
  signature(g,id,t,side*(.383+hit*.035),bright)
  g.globalAlpha=1
  for(const start of [.205,.68]){
   const u=clamp((t-start)/.225)
   if(u<=0||u>=1)continue
   g.save();g.rotate(-.28);g.scale(1.45,.76)
   g.globalAlpha=1-u
   for(let j=0;j<3;j++)arc(g,side*(.09+.56*Math.sqrt(u)-j*.033),0,tau,side*(j===1?.035:.009)*(1-u),j===1?bright:'#fff')
   g.restore()
  }
  g.restore()
  // Ink slashes and torn edges enclose the action without hiding the controls.
  for(const s of [0,1]){
   g.save()
   if(s){g.translate(w,h);g.rotate(Math.PI)}
   for(let j=0;j<3;j++){
    const yy=h*(.145-j*.028+close*.15)
    poly(g,[bright,main,night][j],0,0,w,0,w,yy-h*.15,w*.69,yy-h*.095,w*.84,yy-h*.096,w*.32,yy-h*.037,w*.54,yy-h*.042,0,yy)
   }
   for(let i=0;i<16;i++){
    const pos=((noise(i)+t*(1.4+noise(i+4)))%1)*1.65-.32
    const py=h*(noise(i+25)*.16+.096+close*.12-pos*.15)
    const length=w*(.1+noise(i+31)*.33)
    poly(g,i%3===0?'#fff':i%2?night:bright,pos*w,py,pos*w-length,py+length*h/w*.15,pos*w-length*.6,py+length*h/w*.09+h*.007)
   }
   g.restore()
  }
  for(let i=0;i<24;i++){
   const a=rays[i][0],u=(rays[i][1]+t*1.73)%1
   const r=side*(.2+.58*u)
   const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r
   const size=side*(.007+.03*rays[i][2])*Math.sin(u*Math.PI)
   if(i%3===0||id===5)spark(g,px,py,size,'#fff')
   else poly(g,i%2?bright:night,px,py,px+size,py-size*.27,px+size*.34,py+size*1.44)
  }
  return close
 }
 return {setup,draw}
}
