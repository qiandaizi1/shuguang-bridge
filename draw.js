const goldC='#e2bd74',cream='#ffebbb',ink='#071623',blue='#57d8ff',red='#ff7371',TAU=Math.PI*2;
let W,H,Z,U,real=0,mouse={x:0,y:0},hot=[],tooltip=null,scale,sw,sh,pointer='default',portrait=false;
function resize(){
 sw=innerWidth;sh=innerHeight;let dpr=Math.min(2,devicePixelRatio||1);
 canvas.width=Math.round(sw*dpr);canvas.height=Math.round(sh*dpr);
 portrait=sw<sh*.87;U=Math.min(sw/1420,sh/818);if(sw/sh>2)U=sh/780;
 W=sw/U;H=sh/U;scale=canvas.width/W;Z=Math.max(W/1560,Math.min(H/980,W/1450));camX=clamp(camX,-1440+W/2/Z,1440-W/2/Z);
}
const gy=(x,y)=>y*.8-x*.085,px=x=>W/2+(x-camX)*Z,py=(x,y)=>H*.508+(gy(x,y)-camY)*Z;
const world=(p=mouse)=>{let x=(p.x-W/2)/Z+camX;return {x,y:((p.y-H*.508)/Z+camY+x*.085)/.8}};
function path(points,fill,stroke,l=1){
 c.beginPath();for(let i=0;i<points.length;i+=2)i?c.lineTo(points[i],points[i+1]):c.moveTo(points[i],points[i+1]);c.closePath();paint(fill,stroke,l)
}
function paint(f,s,l=1){if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=l;c.strokeStyle=s;c.stroke()}}
function box(x,y,w,h,f,s,l=1,r=0){
 if(!r){if(f){c.fillStyle=f;c.fillRect(x,y,w,h)}if(s){c.strokeStyle=s;c.lineWidth=l;c.strokeRect(x,y,w,h)}return}
 c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,l)
}
function oval(x,y,rx,ry,f,s,l=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);paint(f,s,l)}
function circle(x,y,r,f,s,l=1){oval(x,y,r,r,f,s,l)}
function arc(x,y,r,a,b,s,l){c.beginPath();c.arc(x,y,r,a,b);paint(null,s,l)}
function line(x,y,X,Y,s,l=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,s,l)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,r,col,a=.6){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');let old=c.globalAlpha;c.globalAlpha*=a;box(x-r,y-r,r*2,r*2,g);c.globalAlpha=old}
function label(s,x,y,n,col='white',align='center',weight=600,font='Microsoft YaHei',outline=0){
 c.font=weight+' '+n+'px "'+font+'","Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle';
 if(outline){c.strokeStyle='#08111b';c.lineWidth=outline;c.lineJoin='round';c.strokeText(s,x,y)}
 c.fillStyle=col;c.fillText(s,x,y)
}
function icon(i,x,y,w,h=w){
 let l=icons.width/4;c.drawImage(icons,l*(i%4)+3,l*Math.floor(i/4)+3,l-6,l-6,x,y,w,h)
}
function unitIcon(i,x,y,w){if(i<10)icon(i+4,x,y,w);else sprite(i,x+w/2,y+w,w)}
function sprite(i,x,y,size){
 let l=sprites.width/4;let sx=l*(i%4),sy=Math.floor(i/4)*l;
 c.drawImage(sprites,sx+1,sy+1,l-2,l-2,x-size/2,y-size,size,size)
}
function cam(dt){
 if(camFree>0)camFree-=dt;
 else if(phase!=='ready'){
 let t=1-Math.exp(-dt*6);
 camX=clamp(camX,-1440+W/2/Z,1440-W/2/Z);camX=lerp(camX,clamp(me.x+100,-1440+W/2/Z,1440-W/2/Z),t);
 camY=lerp(camY,clamp(gy(me.x,me.y)*.65+23,-140,160),t)
 }
}
function getTarget(p){
 let best=null,v=Infinity;
 for(let a of units){
  if(a.hp<=0||!a.t)continue;
  let x=px(a.x),y=py(a.x,a.y),w=size(a)*Z;
  let d=hyp((p.x-x)/(.49*w),(p.y-y+w*.39)/(.61*w));
  if(d<1.2&&d<v){v=d;best=a}
 }return best
}
const size=a=>a.id>=14?189:a.building?154:a===me?98:a.hero?([1,4,5,8].includes(a.id)?91:84):51;
function terrain(){
 const x=px(-1440),y=py(0,0)-662*Z,w=2880*Z,h=1400*Z;
 c.drawImage(map,x,y,w,h);
 if(y>0){box(0,0,W,y,ink);c.save();c.translate(0,2*y);c.scale(1,-1);c.drawImage(map,x,y,w,h);c.restore()}
 if(y+h<H){box(0,y+h,W,H-y-h,ink);c.save();c.translate(0,2*(y+h));c.scale(1,-1);c.drawImage(map,x,y,w,h);c.restore()}
 box(0,0,W,H,'#1326291a');
 for(let i=0;i<84;i++){
  let xx=(i*15877%2890)-1440+17*Math.cos(real*.41+i),yy=(i%2?-1:1)*(281+(i*61%305))+Math.sin(real+i)*14;
  let X=px(xx),Y=py(xx,yy);
  if(X<0||X>W)continue;
  c.globalAlpha=.58+.4*Math.cos(real*2+i);glow(X,Y,10,'#fcda54',.65);circle(X,Y,1.6,'#fff8b2')
 }c.globalAlpha=1;
 for(let a of towers)if(a.hp<=0){
  let x=px(a.x),y=py(a.x,0);
  oval(x,y,59*Z,37*Z,'#27222155','#dfc593',2);
  c.save();c.translate(x,y);c.scale(Z,Z);
  for(let i=0;i<18;i++){
   let X=Math.sin(i*8)*i*3,Y=Math.cos(i*8)*i*1.7;
   c.save();c.translate(X,Y);c.rotate(Math.sin(i*2)*2);
   path([-13,-5,4,-10,14,0,7,9,-11,8],i%2?'#625047':'#7c7168','#403331',1.3);
   path([-13,-5,4,-10,12,-2,-3,2],i%3?'#b6a48d':'#928474');c.restore()
  }c.restore()
 }
}
function range(a,r,col,fill,l=2){
 oval(px(a.x),py(a.x,a.y),r*Z,r*.8*Z,fill,col,l)
}
function ground(){
 for(let a of [...towers,...cores])if(a.hp>0){
  if(a.t&&me.hp>0&&(dist(me,a)<a.range+130||hover===a)){
   c.setLineDash([12,6]);range(a,a.range+me.r,a.target===me?'#ff3d36':'#ffa16b',a.target===me?'#ff442933':'#ff793216');c.setLineDash([]);
   if(a.target===me)line(px(a.x),py(a.x,a.y)-101*Z,px(me.x),py(me.x,me.y)-30*Z,'#ff4020',2)
  }
  if(a.id===14&&dist(me,a)<380)range(a,238,'#7df8ff77','#54cfff22')
 }
 if(me.hp>0){
  range(me,47,'#15482caa',null,5);range(me,47,'#bcff9b','#70ffa91c',2.3);
  if(keys.Space||aim===-2)range(me,me.range,'#a8ffea','#35fbc020',1.5);
  if(aim===0||aim===2||aim===3){
   let d=[600,0,220,535][aim],p=toward(world(),d);
   range(me,d,'#a8ffffaf','#55cfff14');
   if(aim===3)range(p,170,'#ffdf78','#ffc56655');
   else {line(px(me.x),py(me.x,me.y),px(p.x),py(p.x,p.y),'#4bfbff77',32*Z);range(p,26,'#aeffff','#67faff55')}
  }
 }
 if(mark&&mark.until>time){
  let k=(mark.until-time)/.55;let x=px(mark.x),y=py(mark.x,mark.y);
  c.save();c.translate(x,y);c.scale(Z,.77*Z);c.globalAlpha=Math.min(1,k*2.5);
  for(let i=0;i<4;i++){c.rotate(Math.PI/2);let d=8+k*14;path([-8,d+8,0,d,8,d+8,0,d+4],'#7affad','#134433',1.4)}
  c.restore()
 }
 for(let a of units)if(a.hp>0){
  let x=px(a.x),y=py(a.x,a.y);
  c.save();c.translate(x,y-(a.building?11:1)*Z);c.scale(Z,.5*Z);glow(-5,0,a.r*1.76,'#1b0d0c',.84);oval(0,0,a.r*.9,a.r*.7,'#190e1744');c.restore();
  if(a===me.target||hover===a)range(a,a.r+10,'#ff543f','#ff2e2233',3)
 }
}
function actor(a){
 let x=px(a.x),y=py(a.x,a.y),w=size(a);
 if(x<-160||x>W+160)return;
 c.save();c.translate(x,y);c.scale(Z,Z);
 if(a.building){c.translate(0,12);glow(0,-w*.65,79,side(a.t),.42+Math.sin(real*3)*.15)}
 let bob=a.moving?Math.abs(Math.sin(a.walk))*4:Math.sin(real*2.6+a.id)*1.3;
 let punch=Math.sin(Math.max(0,a.swing)/.27*Math.PI);
 c.save();if(!a.building){
  c.scale(a.face,1);c.translate(punch*11,-bob+(a.minion?7:6));c.rotate(punch*.135+(a.moving?Math.sin(a.walk)*.045:0));
 }
 if(a.inv>0)c.globalAlpha=.7;
 sprite(a.id,0,0,w);
 if(a.flash>.05){c.globalAlpha=.32;c.globalCompositeOperation='lighter';sprite(a.id,0,0,w)}
 c.restore();
 if(a.shield>0||a.inv>0){oval(0,-37,49,56,'#43fff229','#aaffff',2);arc(0,-35,49,3.6,5.6,'#e5ffff',4)}
 if(a.recall){oval(0,0,55,30,'#33eaff40','#7befff',3);box(-43,-163,86,161,grad(-163,161,'#46eaff00','#57ecff68'))}
 c.restore()
}
function health(a){
 let x=px(a.x),y=py(a.x,a.y);if(x<-150||x>W+150)return;
 let main=a===me,w=a.building?128:main?94:a.hero?72:38,h=a.building?10:main?10:a.hero?8:5;
 let col=main?'#77fc6b':a.t?'#ff5451':'#38b7ff';
 c.save();c.translate(Math.round(x),Math.round(y-(size(a)+(a.hero?2:a.minion?-3:7))*Z));c.scale(Math.max(.88,Z),Math.max(.88,Z));let left=-w/2;
 box(left-2,-2,w+4,h+4,'#10121b',main?'#ffe1a6':'#050d18',1,1);
 box(left,0,w,h,'#422c2b');box(left,0,w*a.hp/a.max,h,grad(0,h,col,col,a.t?'#ad2821':main?'#28853d':'#1a5796'));
 if(!a.minion){
  for(let i=1;i<Math.ceil(w/10);i++)box(left+i*10,0,1,h,'#06141b66');
  line(left,.5,left+w*a.hp/a.max,.5,'#ffffff88');
  if(a.hero){
   box(left-17,-5,18,18,'#0d1722',main?cream:a.t?'#f9866a':'#68c3ec',1.3,2);
   label(a.lv,left-8,4.8,12,'#fff','center',700,'Arial')
  }
  if(a.shield)box(left,0,Math.min(w,w*a.shield/a.max),h,'#bcfaff');
  if(main){
   box(left-1,h+1,w+2,5,'#092234');box(left,h+2,w*me.mana/me.mp,3,'#49caff');
   let top=-16+Math.sin(real*3)*2;
   path([-12,top-11,0,top-7,12,top-11,0,top+3],'#ffdf69','#4a2c14',2);path([-8,top-10,0,top-7,8,top-10,0,top-4],'#fff4c4')
  }
  if(a.id>=14&&!available(a))label('护盾保护',0,-15,15,cream,'center',600,'Microsoft YaHei',3)
 }
 c.restore()
}
function effects(layer){
 for(let f of fx){
  if((f.kind==='blast'||f.kind==='ring')!==!layer)continue;
  let k=Math.max(0,f.ttl/f.life),p=1-k,r=f.r,col=f.color;
  c.save();c.translate(px(f.x),py(f.x,f.y));c.scale(Z,Z);
  if(f.kind==='blast'){
   c.scale(1,.8);circle(0,0,r,col+'41','#752919',4);circle(0,0,r,null,col,2);circle(0,0,p*r,col+'3c',col,3);
   for(let i=0;i<8;i++){c.rotate(Math.PI/4);path([-8,r,0,r-16,8,r],col)}
  }
  if(f.kind==='ring'){c.globalAlpha=k;c.scale(1,.8);circle(0,0,r*(1-k*k),col+'44',col,5*k)}
  if(f.kind==='spark'){c.globalAlpha=k;circle(f.vx*p,-25+f.vy*p+98*p*p,r,col)}
  if(f.kind==='float'){c.globalAlpha=Math.min(1,k*3);label(f.s,0,-f.off-13-48*p,f.big?25:18,col,'center',800,'Arial',3.5)}
  if(f.kind==='line'){c.globalAlpha=k;line(0,-30,f.end.x-f.x,gy(f.end.x,f.end.y)-gy(f.x,f.y)-30,col,28*k)}
  if(f.kind==='slash'){c.rotate(f.angle);c.globalAlpha=k;arc(-26,-22,r,-1.6+p*.85,.45+p,col,10*k);arc(-26,-22,r,-1.4+p*.85,.4+p,'#fff',3*k)}
  if(f.kind==='bolt'){
   c.globalAlpha=k;glow(0,0,r*1.2,col,.95);
   c.shadowBlur=20;c.shadowColor=col;
   for(let j=-1;j<=1;j++){
    let X=j*r*.55,Y=0;for(let i=1;i<=9;i++){let x=X+rand(-33,44),y=-i*64;line(X,Y,x,y,col,13*k);line(X,Y,x,y,'#fffefa',5*k);X=x;Y=y}
   }
  }
  c.restore()
 }
 if(layer)for(let s of shots){
  let x=px(s.x),y=py(s.x,s.y)-s.off*Z;
  c.save();c.translate(x,y);c.rotate(Math.atan2((s.dy||0)*.8-(s.dx||0)*.085,s.dx||1));c.scale(Z,Z);
  let r=s.hit?14:s.a.building?10:6;
  glow(0,0,r*2.6,s.color,.96);path([0,-r,-r*6,0,0,r,r,0],s.color);path([0,-r*.52,-r*4,0,0,r*.52,r*.83,0],'#fff');c.restore()
 }
}
function battle(){
 c.save();if(shake)c.translate(rand(-shake,shake),rand(-shake,shake));
 terrain();ground();effects(false);
 let visible=units.filter(a=>a.hp>0).sort((a,b)=>gy(a.x,a.y)-gy(b.x,b.y));
 for(let a of visible)if(a!==me)actor(a);if(me.hp>0)actor(me);
 for(let a of visible)if(a!==me){
  if(me.hp>0&&!a.building&&Math.abs(a.x-me.x)<79&&Math.abs(gy(a.x,a.y)-size(a)-gy(me.x,me.y)+53)<53)continue;
  health(a)
 }if(me.hp>0)health(me);
 effects(true);c.restore();
 box(0,0,W,150,grad(0,150,'#030d18aa','#04152200'));
 box(0,H-192,W,192,grad(H-192,192,'#02091400','#020e19b7'));
 if(me.hp>0&&me.hp<me.max*.28){let g=c.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.62);g.addColorStop(0,'#e1141400');g.addColorStop(1,'#a71214aa');box(0,0,W,H,g)}
}
