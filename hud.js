let muted=false,audio,keys={},last=0;
function audioOn(){
 try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()}catch{}
}
function sound(id){
 if(!audio||muted)return;
 let notes=({start:[294,440,587,880],kill:[587,784,1175],up:[392,494,587,784],hit:[480],q:[880,660],w:[554,830],e:[415,880],r:[220,330,440,660],coin:[988,1318],thunder:[98,65,48],death:[233,175,116],win:[392,523,659,784,1047],loss:[330,311,261,196],click:[700]})[id]||[440];
 notes.forEach((f,i)=>{
  let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*(id==='win'||id==='loss'?.21:.073);
  let d=id==='hit'?.115:id==='win'||id==='thunder'?.85:.32;o.type=id==='thunder'?'sawtooth':id==='q'?'triangle':'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(['hit','q','thunder'].includes(id)?.35:1.01),t+d);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(id==='hit'?.034:.082,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d+.03)
 })
}
const clock=t=>[Math.floor(t/60),Math.floor(t)%60].map(x=>String(x).padStart(2,'0')).join(':');
const inside=(x,y,w,h)=>mouse.x>=x&&mouse.x<=x+w&&mouse.y>=y&&mouse.y<=y+h;
function button(x,y,w,h,fn,tip){
 hot.push({x,y,w,h,fn});let over=inside(x,y,w,h);
 if(over&&tip&&!menu)tooltip={x:x+w/2,y,tip};
 return over
}
function panel(x,y,w,h,r=12,fill=grad(y,h,'#193241f8','#081625fc','#050e1afc'),stroke='#c8a260',l=1.7){
 path([x+r,y,x+w-r,y,x+w,y+r,x+w,y+h-r,x+w-r,y+h,x+r,y+h,x,y+h-r,x,y+r],fill,stroke,l)
}
function gem(x,y,r,col=goldC){path([x,y-r,x+r,y,x,y+r,x-r,y],col,'#684629',1)}
function symbol(kind,x,y,s,col=cream){
 c.save();c.translate(x,y);c.scale(s/24,s/24);c.lineJoin='round';c.lineCap='round';
 if(kind==='pause'){for(let x of [-7,3])box(x,-8,4.5,16,col)}
 if(kind==='sound'){
  path([-10,-4,-6,-4,0,-9,0,9,-6,4,-10,4],col);
  if(muted){line(4,-4,11,4,col,2);line(4,4,11,-4,col,2)}else{arc(-1,0,7,-.81,.81,col,2);arc(-1,0,11,-.83,.83,col,2)}
 }
 if(kind==='full')for(let j=0;j<4;j++){c.rotate(TAU/4);line(4,9,9,9,col,2);line(9,4,9,9,col,2)}
 if(kind==='cross')for(let k of [-1,1]){line(-6,6*k,6,-6*k,col,2)}
 if(kind==='swords')for(let k of [-1,1]){
  c.save();c.rotate(k*.8);path([-2,5,-2,-11,0,-15,2,-11,2,5],col);line(-5,5,5,5,col,2);line(0,6,0,11,col,2.6);c.restore()
 }
 if(kind==='sun'){
  for(let i=0;i<8;i++){c.rotate(Math.PI/4);path([-2.4,-5,0,i%2?-14:-10,2.4,-5],col)}
  circle(0,0,7,ink,col,1);gem(0,0,5,col)
 }
 if(kind==='coin'){for(let i=0;i<3;i++)oval(-2,6-i*4,8,3,'#ecab35','#805026',1);circle(5,0,6,'#ffdd68','#ad6f28',1);circle(5,0,4,null,'#ba792c',1)}
 c.restore()
}
function header(){
 let m=W/2;
 symbol('sun',47,43,56,'#ffda87');
 label('曙光之桥',86,32,28,'#ffebbf','left',800,'SimSun',2);
 label('5 V 5   ·   单 机 对 决',88,62,13,'#c5e5ed','left',500,'Arial',2);
 for(let t=0;t<2;t++){
  c.save();c.translate(m,0);c.scale(dir(t),1);
  path([-391,-3,-64,-3,-43,60,-108,60,-123,52,-348,52],grad(0,62,t?'#54232a':'#153e5b','#061421'),goldC,2);
  path([-376,0,-346,46,-128,46,-121,51,-348,51],t?'#d14c49':'#28ade6');
  path([-141,0,-48,0,-49,57,-113,57],grad(0,65,t?'#a5423933':'#1a8fdc40',t?'#a63337':'#0c6da7'),goldC,1);
  c.restore();
  for(let j=0;j<5;j++){
   let a=heroes[5*t+j],x=m-dir(t)*(159+42*(4-j)),y=24;
   box(x-19,y-19,38,38,ink,a===me?cream:t?'#bd665e':'#4e9cbd',1.4,2);
   icon(a.id+4,x-17,y-17,34);
   if(a.hp<=0){box(x-17,y-17,34,34,'#030813ca');label(Math.ceil(a.resp),x,y+1,18)}
   else box(x-17,39,34*a.hp/a.max,2.6,a===me?'#9bff85':side(t));
   if(inside(x-20,2,40,44))tooltip={x,y:55,tip:[names[a.id]+(a===me?'  ·  你':'  ·  电脑'),'等级 '+a.lv+'       '+a.k+' / '+a.d+' / '+a.a]}
  }
  label(score[t],m-dir(t)*94,28,31,t?'#ffbfac':'#a2eaff','center',800,'Arial',2)
 }
 path([m-70,-2,m+70,-2,m+55,56,m,76,m-55,56],grad(0,76,'#183345','#051222'),goldC,2);
 symbol('swords',m,16,22);label(clock(time),m,43,23,cream,'center',700,'Arial');gem(m,73,4);
 let controls=[['pause',()=>toggleMenu('pause'),'暂停  ·  Esc'],['full',full,'全屏  ·  F'],['sound',()=>{muted=!muted;sound('click')},muted?'打开音效':'关闭音效']];
 controls.forEach(([name,fn,txt],j)=>{
  let x=W-42-54*j,y=37,on=button(x-22,y-22,44,44,fn,[txt]);circle(x,y,21,on?'#435565':'#061622e3',on?cream:'#c8aa6f',1.5);symbol(name,x,y,22)
 })
}
function actionButton(x,y,w,h,text,fn,primary=true,sword=false){
 let on=button(x,y,w,h,fn);
 if(primary)glow(x+w/2,y+h/2,w*.69,'#f0be47',on?.48:.22);
 panel(x-4,y-4,w+8,h+8,15,'#061221',on?cream:'#b78d47',1.6);
 panel(x,y,w,h,13,primary?grad(y,h,on?'#fff8d4':'#fff1b1',on?'#ffdb75':'#edc471','#c28434'):on?'#284960':'#152b39','#fff0ba',1);
 let col=primary?'#251909':cream;
 label(text,x+w/2+(sword?16:0),y+h/2+1,primary?23:18,col,'center',800);
 if(sword)symbol('swords',x+w/2-63,y+h/2,25,col);
 if(primary)for(let k of [x-4,x+w+4])gem(k,y+h/2,6)
}
function skillTip(i){
 return [skills[i]+'  ·  '+'QWER'[i],['直线穿透，造成 '+power(194)+' 伤害并减速','获得 '+power(245)+' 护盾、加速并回复 '+power(95)+' 生命','朝鼠标方向闪现，短暂无敌','轰击目标区域，造成 '+power(380)+' 伤害并减速'][i],costs[i]+' 法力      '+waits[i]+' 秒冷却']
}
function hud(){
 let m=W/2,y=H-146;
 panel(m-335,y+18,670,141,23,'#07111de8','#886637',3);
 panel(m-329,y+23,658,135,21,grad(y,145,'#1b3847','#091a29','#050e18'),'#cab275',1.3);
 panel(m-202,y+4,407,153,19,grad(y,134,'#153246','#061322','#02101c'),goldC,2);
 let X=m-260,Y=y+77;
 circle(X,Y,60,'#09141d','#ac874a',3);
 circle(X,Y,55,null,'#304456',4);arc(X,Y,55,-Math.PI*.5,TAU*(me.lv===15?1:xp/(100+me.lv*38))-.5*Math.PI,'#83e6ff',4);
 c.save();circle(X,Y,50);c.clip();icon(4,X-50,Y-50,100);c.restore();circle(X,Y,50,null,'#efd18e',1.8);
 circle(X+36,Y+38,17,ink,goldC,2);label(me.lv,X+36,Y+39,19,cream,'center',800,'Arial');
 if(inside(X-56,Y-56,112,112))tooltip={x:X,y:Y-60,tip:['霆岚  ·  雷霆法师','普攻 '+me.atk+'    移速 '+me.speed+'    补刀 '+me.cs,me.lv===15?'已满级':'经验 '+Math.floor(xp)+' / '+(100+me.lv*38)]};
 for(let i=0;i<4;i++){
  let x=m-166+87*i,t=y+15;
  let on=button(x,t,70,68,()=>{begin();if(i===1)cast(1,me);else aim=aim===i?-1:i},skillTip(i));
  box(x-2,t-2,72,72,'#010b16',aim===i||on?'#a1ffff':i===3?'#ffdb86':'#ab905d',aim===i?3:1.6,4);icon(i,x,t,68);
  if(cd[i]>0||me.mana<costs[i]||!me.hp){
   box(x,t,68,68,'#031226b0');if(cd[i]>0){arc(x+34,t+33,28,-Math.PI/2,-Math.PI/2+TAU*cd[i]/waits[i],'#80dfff',2);label(cd[i]>1?Math.ceil(cd[i]):cd[i].toFixed(1),x+34,t+33,25,'white','center',700,'Arial',3)}
  }
  box(x-2,t+49,24,22,ink,goldC,1.4,3);label('QWER'[i],x+10,t+61,15,cream,'center',700,'Arial');
 }
 for(let j=0;j<2;j++){
  let t=y+95+j*23,val=j?me.mana:me.hp,max=j?me.mp:me.max;
  box(m-181,t-1,362,21,'#10191d','#79633a',1.3,3);
  box(m-179,t+1,358*val/max,17,j?grad(t,18,'#4fcaff','#1d73cb','#104285'):grad(t,18,'#77df7c','#249e55','#136143'));
  label(Math.ceil(val)+'  /  '+max,m,t+10,14,'#fff','center',700,'Arial',2)
 }
 X=m+267;
 label('击杀 / 死亡 / 助攻',X,y+43,12,'#b1c8d2');
 label(me.k+' / '+me.d+' / '+me.a,X,y+68,21,cream,'center',700,'Arial');
 let on=button(X-54,y+88,108,44,()=>toggleMenu('shop'),['装备商店  ·  P','随时购买，打开后对局暂停']);
 panel(X-53,y+88,106,42,6,on?'#574328':'#25231f','#bb965c');symbol('coin',X-33,y+109,21);label(Math.floor(gold),X,y+110,17,'#ffe087','center',700,'Arial');label('P',X+37,y+110,14,cream);
}
function hints(){
 let x=31,y=H-128;
 let rows=[['右键','移动 / 攻击'],['Q W E R','朝鼠标施法'],['B','回城'],['P','商店']];
 let g=c.createLinearGradient(0,0,312,0);g.addColorStop(0,'#0515239a');g.addColorStop(1,'#06131d00');box(0,y-24,312,150,g);
 rows.forEach(([k,v],i)=>{
  let a=x+(i===3?116:0),b=y+38*Math.min(i,2);
  box(a,b, i<2?76:35,26,'#06131de3','#b99b64',1.2,4);label(k,a+(i<2?38:17.5),b+14,14,cream,'center',700,'Arial');
  label(v,a+(i<2?90:46),b+14,16,'#eef6ee','left',500,'Microsoft YaHei',2)
 })
}
function minimap(){
 let x=W-266,y=H-150,w=244,h=128;
 panel(x-6,y-6,w+12,h+12,10,ink,goldC,2);
 c.drawImage(map,x,y,w,h);box(x,y,w,h,'#03132087');
 const mx=v=>x+w*(.5+v/2880),my=(v,t)=>y+h*(.47+gy(v,t)/1400);
 for(let a of units.filter(a=>a.hp>0).sort((a,b)=>Number(a.hero)-Number(b.hero))){
  let X=mx(a.x),Y=my(a.x,a.y),col=a===me?'#98ff79':side(a.t);
  if(a.building){gem(X,Y,a.id>=14?10:7,col);continue}
  if(a===me)circle(X,Y,8,null,'white',1);
  circle(X,Y,a.hero?5:2.5,col,'#141b20',1)
 }
 box(mx(camX)-W/Z/5760*w,y+(.47+(camY-H/Z*.508)/1400)*h,W/Z/2880*w,H/Z/1400*h,null,'#f9f2d6b0',1.3);
 button(x,y,w,h,()=>{camX=clamp(((mouse.x-x)/w-.5)*2880,-1440+W/2/Z,1440-W/2/Z);camFree=2.4;camY=-camX*.085},['点击查看战场  ·  空格返回'])
}
function status(){
 let m=W/2;
 if(phase==='ready'){
  actionButton(m-126,H-233,252,54,'开始对战',begin,true,true);return
 }
 for(let i=0;i<feed.length;i++){
  let a=feed[i],x=W-176,y=89+i*45;panel(x,y,154,41,6,'#06121bec',side(a.team),1);unitIcon(a.id,x+9,y+3,35);symbol('swords',x+76,y+20,18,cream);icon(4+a.dead,x+110,y+3,35)
 }
 let msg='';
 if(me.hp<=0)msg='阵亡   ·   '+Math.ceil(me.resp)+' 秒后复活    /    P  购买装备';
 else if(me.recall)msg='正在回城    '+me.recall.toFixed(1)+' 秒';
 else if(aim>=0)msg=skills[aim]+'    ·    点击目标施放，右键取消';
 else if(aim===-2)msg='点击地面进行攻击移动';
 else if(towers[1].target===me&&towers[1].hp>0)msg='敌方防御塔正在攻击你！';
 else if(note&&note.until>time)msg=note.s;
 if(msg){
  let w=Math.max(230,msg.length*18+36);panel(m-w/2,H-207,w,41,9,'#05121ae6','#d0a568',1);label(msg,m,H-186,17,cream)
 }
 if(notice&&notice.until>time){panel(m-207,95,414,47,13,'#041625e6');label(notice.s,m,119,20,cream)}
}
function hintBox(){
 if(!tooltip||menu||board)return;
 let {x,y,tip}=tooltip;let w=Math.max(170,Math.max(...tip.map(v=>v.length))*16+30),h=tip.length*26+18;
 x=clamp(x-w/2,10,W-w-10);y=y>H*.5?y-h-10:y+29;
 panel(x,y,w,h,9,'#06131bf7',goldC,1);tip.forEach((s,i)=>label(s,x+16,y+23+i*26,i?15:17,i?'#e4edf2':cream,'left',i?400:700))
}
