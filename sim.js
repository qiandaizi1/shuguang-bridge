const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),hyp=Math.hypot, dist=(a,b)=>hyp(a.x-b.x,a.y-b.y),dir=t=>1-2*t, side=t=>t?'#ff5857':'#49c8ff', lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a);
const names=['霆岚','铁卫','青翎','紫星','霜牙','烬魔','赤焰','绯刃','狮心','夜鸦'];
const skills=['穿云电矢','风息屏障','闪电跃迁','天陨雷暴'],costs=[30,40,25,80],waits=[2.8,10,5.5,19];
let units,heroes,towers,cores,me,time,score,phase,menu,shots,fx,feed,note,gold,xp,gear,cd,wave,aim,mark,shake,notice,uid,attackMove,board,hover,damageTotal,lastWarning,camX,camY,camFree;
function entity(t,id,x,y,hp,atk,range,speed,interval,r){
 let a={uid:++uid,t,id,x,y,hp,max:hp,atk,range,speed,interval,r,hero:id<10,building:id>=12,minion:id===10||id===11,face:dir(t),fire:0,flash:0,swing:0,walk:0,moving:false,lv:1,k:0,d:0,a:0,cs:0,shield:0,ward:0,slow:0,stun:0,inv:0,resp:0,last:-10,assists:{},spell:rand(1,4),home:false,lane:y,target:null,dest:null,recall:0,haste:0};
 units.push(a);return a
}
function setup(){
 units=[];heroes=[];towers=[];cores=[];uid=0;time=0;score=[0,0];phase='ready';menu='';shots=[];fx=[];feed=[];camX=camY=camFree=0;note=null;notice=null;gold=250;gear=[0,0,0];xp=0;cd=[0,0,0,0];wave=10;aim=-1;mark=null;shake=0;board=false;attackMove=false;hover=null;damageTotal=0;lastWarning=-9;
 const stats=[[1080,79,305,220,.72],[1390,64,54,140,.96],[800,62,292,146,.87],[850,67,255,135,1.06],[1240,74,60,150,1.08],[1450,73,64,145,.99],[920,70,266,141,1],[920,64,68,181,.75],[1320,75,57,146,.98],[860,66,286,146,.9]];
 const pos=[[316,8],[205,-92],[396,-169],[405,165],[205,136],[203,108],[390,-158],[255,-146],[180,-33],[391,173]];
 for(let t=0;t<2;t++){
  for(let i=t*5;i<t*5+5;i++){let [x,y]=pos[i],a=entity(t,i,-dir(t)*x,y,...stats[i],29);heroes.push(a)}
  towers.push(entity(t,12+t,-dir(t)*634,0,3300,140,342,0,.91,49));
  cores.push(entity(t,14+t,-dir(t)*1190,0,3550,80,237,0,1.2,75));
 }
 me=heroes[0];me.mana=me.mp=360;spawn(true)
}
function spawn(first=false){
 for(let t=0;t<2;t++)for(let i=0;i<4;i++){
  let y=(i-1.5)*73, x=first?(i===1||i===2?65:105):1040+Math.abs(y)*.75;
  let n=Math.floor(time/42)+(towers[1-t].hp<=0?2:0);
  entity(t,t+10,-dir(t)*x,y,275+n*80,28+n*8,31,106,1.07,16)
 }
}
function bound(a){a.x=clamp(a.x,-1340,1340);a.y=clamp(a.y,-255,255);return a}
function tell(s,col='#ffdf8c'){note={s,col,until:time+1.7}}
function addfx(kind,a,color,r=0,life=.44,opt={}){
 fx.push({kind,x:a.x,y:a.y,color,r,life,ttl:life,...opt})
}
function ring(a,col,r){addfx('ring',a,col,r)}
function spark(a,col,n=7){for(let i=0;i<n;i++)addfx('spark',a,col,rand(1,4),rand(.23,.55),{vx:rand(-90,90),vy:rand(-180,35)})}
function floating(a,s,col,big=false){
 addfx('float',a,col,0,.81,{x:a.x+rand(-15,15),s,big,off:a.building?127:a.hero?99:55})
}
function level(a){
 if(a.lv>=15)return;
 a.lv++;a.max+=86;if(a.hp>0)a.hp+=86;a.atk+=6;
 if(a===me){me.mp+=24;me.mana+=24;tell('等级提升  ·  '+a.lv+' 级');ring(me,'#ffe079',100);sound('up')}
}
function reward(g,e){gold+=g;xp+=e;while(xp>=100+me.lv*38&&me.lv<15){xp-=100+me.lv*38;level(me)}}
function heal(a,n){a.hp=Math.min(a.max,a.hp+n)}
function available(a){return a.hp>0&&(a.id<14||towers[a.t].hp<=0)}
function hurt(a,n,b,special=false){
 if(!available(a)||a.inv>0||phase!=='play')return;
 if(a.building&&!units.some(u=>u.t!==a.t&&u.minion&&u.hp>0&&dist(a,u)<370))n*=.33;
 if(a.building)n*=1+clamp((time-165)/110,0,2);
 if(a.building&&special)n*=.55;
 if(a.recall){a.recall=0;tell('回城已被打断')}
 if(a.shield>0){let h=Math.min(a.shield,n);a.shield-=h;n-=h}
 if(n<=0)return;
 if(b.hero)a.assists[b.id]=time;
 a.last=time;a.flash=.12;
 if(b===me){if(a.hero)damageTotal+=Math.min(a.hp,n);floating(a,Math.round(n),special?'#9efaff':'#fff0b8',special)}
 else if(a===me)floating(me,'−'+Math.round(n),'#ff7962');
 a.hp=Math.max(0,a.hp-n);
 if(a.hp>0)return;
 ring(a,side(a.t),a.r*2.5);spark(a,side(a.t),a.hero?18:6);
 if(a.minion){
  if(b.hero)b.cs++;
  if(b===me){reward(42,32);floating(a,'+42','#ffd34d');sound('coin')}
  else if(a.t&&me.hp>0&&dist(me,a)<540)reward(13,21);
 }else if(a.hero){
  a.d++;a.resp=8+Math.min(15,Math.floor(time/17));a.recall=0;a.target=null;a.dest=null;
  let killer=b.hero?b:heroes.filter(h=>h.t===b.t&&time-a.assists[h.id]<6).sort((v,w)=>a.assists[w.id]-a.assists[v.id])[0]||b;
  if(killer.hero)killer.k++;
  for(let h of heroes)if(h!==killer&&time-a.assists[h.id]<8)h.a++;
  score[b.t]++;
  if(a.t){
   if(killer===me){reward(230,100);floating(a,'+230','#ffdc64',true);tell('击败了 '+names[a.id]+'  ·  +230 金币');sound('kill')}
   else if(time-a.assists[0]<8){reward(110,65);tell('助攻  ·  +110 金币')}
   else reward(34,20)
  }else if(a===me){sound('death');aim=-1;attackMove=false;note=null}
  feed.unshift({id:killer.id,team:b.t,dead:a.id,until:time+4.5});feed.length=Math.min(4,feed.length);
 }else{
  if(a.id>=14){phase=a.t?'win':'loss';sound(phase);menu='';board=false;aim=-1;return}
  if(a.t)reward(350,110);
  notice={s:a.t?'敌方防御塔已摧毁，进攻水晶！':'我方防御塔已失守，保护水晶！',until:time+3};
  sound(a.t?'kill':'death');shake=6;
 }
}
function stepToward(a,p,dt){
 if(a===me&&p===me.dest&&dist(a,p)<9)return true;
 for(let g of [...towers,...cores]){
  if(g===p||!g.hp||Math.abs(g.x-a.x)>190)continue;
  let gap=g.r+a.r, s=Math.sign(p.x-a.x);
  if((g.x-a.x)*s<=0||(p.x-g.x)*s<0)continue;
  let v=a.y+(p.y-a.y)*(g.x-a.x)/(p.x-a.x);
  if(Math.abs(v)<gap&&Math.abs(a.y)<gap+6){
   p={x:g.x+s*18,y:(v>=0?1:-1)*(gap+24)};
   break
  }
 }
 const d=dist(a,p);if(d<2)return true;
 let m=Math.min(d,dt*(a.speed+(a.haste>0?85:0))*(a.slow>0?.55:1));
 if(Math.abs(p.x-a.x)>4)a.face=Math.sign(p.x-a.x);
 a.x+=m*(p.x-a.x)/d;a.y+=m*(p.y-a.y)/d;bound(a);a.walk+=m*.105;a.moving=true;return m>=d-.01
}
function closest(a,range,prefer=0){
 let best=null,score=Infinity;
 for(let b of units){
  if(a.t===b.t||!available(b)||b.inv>0)continue;
  let d=dist(a,b)-b.r;if(d>range)continue;
  let v=d+(prefer===1&&!b.minion?500:prefer===2&&b.hero?-500:0);
  if(a.hero&&b.hero&&b.hp<b.max*.25)v-=65;
  if(v<score){score=v;best=b}
 }return best
}
function fire(a,b){
 if(a.fire>0||a.recall)return;
 a.fire=a.interval;a.swing=.27;a.face=b.x>a.x?1:-1;
 let color=a===me?'#66efff':a.id===3||a.id===9?'#e69aff':a.t?'#ff7047':'#5cbeff';
 if(a.range>100){
  shots.push({a,b,x:a.x,y:a.y,off:a.building?99:37,color,n:a.atk,speed:a.building?580:650,life:1.6});
  if(a===me)sound('hit')
 }else{
  if(a.hero)addfx('slash',b,color,41,.22,{angle:Math.atan2(b.y-a.y,b.x-a.x)});
  hurt(b,a.atk,a)
 }
}
function bot(a,dt){
 let s=dir(a.t),enemy=1-a.t;
 if(a.building){
  if(!a.target||!available(a.target)||dist(a,a.target)>a.range+a.target.r||a.target.inv>0)a.target=closest(a,a.range,1);
  if(a.target)fire(a,a.target);
  return
 }
 if(a.hero){
  if(a.hp<a.max*.18)a.home=true;
  if(a.home&&a.hp>a.max*.85)a.home=false;
  if(a.home){stepToward(a,{x:-s*1090,y:a.lane},dt);return}
 }
 let b=closest(a,a.minion?250:395,a.minion?1:0);
 let keep=towers[enemy].hp>0?towers[enemy]:cores[enemy];
 if(a.hero){
  const safe=units.some(u=>u.minion&&u.t===a.t&&u.hp>0&&dist(keep,u)<keep.range+10);
  if(!safe&&dist(a,keep)<keep.range+68&&time<240){
   stepToward(a,{x:keep.x-s*(keep.range+102),y:a.lane},dt);
   if(b&&dist(a,b)<=a.range+b.r)fire(a,b);
   return
  }
  if(b&&!b.building&&a.spell<=0&&dist(a,b)<a.range+64){
   a.spell=rand(6.2,9.8);const col=side(a.t);
   if([1,4,5,8].includes(a.id)){a.shield=130;a.ward=2.4;ring(a,col,88);for(let u of units)if(u.t!==a.t&&!u.building&&dist(a,u)<106)hurt(u,68+a.lv*5,a,true)}
   else {addfx('blast',b,col,80,.48,{caster:a,n:87+a.lv*5})}
  }
 }
 if(b&&b.hp>0){
  if(dist(a,b)<=a.range+b.r)fire(a,b);else stepToward(a,b,dt)
 }else stepToward(a,{x:keep.x,y:Math.abs(keep.x-a.x)<285?0:a.lane*.79},dt)
}
function player(dt){
 let a=me;if(a.recall>0){
  a.recall-=dt;
  if(a.recall<=0){a.recall=0;a.x=-1050;a.y=10;ring(a,'#70efff',100);sound('up')}
  return
 }
 let x=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),y=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
 if(x||y){a.dest=null;a.target=null;stepToward(a,{x:a.x+x*200,y:a.y+y*200},dt);return}
 if(a.target&&!available(a.target))a.target=null;
 let b=a.target||((!a.dest||attackMove)&&closest(a,a.range,2));
 if(b){
  if(dist(a,b)>a.range+b.r)stepToward(a,b,dt);else fire(a,b)
 }else if(a.dest&&stepToward(a,a.dest,dt)){a.dest=null;attackMove=false}
}
function power(v){return Math.round(v*(1+(me.lv-1)*.072+gear[0]*.17))}
function toward(p,lim,from=me){
 let d=dist(p,from)||1;return bound({x:from.x+(p.x-from.x)*Math.min(1,lim/d),y:from.y+(p.y-from.y)*Math.min(1,lim/d)})
}
function cast(i,p){
 if(me.hp<=0||phase!=='play'||menu)return;
 aim=-1;
 if(cd[i]>0){tell('技能冷却中');return}
 if(me.mana<costs[i]){tell('法力不足');return}
 me.recall=0;me.mana-=costs[i];cd[i]=waits[i];me.swing=.29;
 let d=dist(p,me);if(d<8)p={x:me.x+me.face*300,y:me.y},d=300;
 if(i!==1)me.face=p.x>me.x?1:-1;
 if(!i){
  shots.push({a:me,x:me.x,y:me.y,off:32,dx:(p.x-me.x)/d,dy:(p.y-me.y)/d,color:'#3cdcff',n:power(194),speed:895,life:600/895,hit:new Set()})
 }else if(i===1){
  me.shield=power(245);me.ward=3;me.haste=2;heal(me,power(95));ring(me,'#6dffc5',116)
 }else if(i===2){
  let end=toward(p,220);addfx('line',me,'#91f6ff',0,.29,{end});
  me.x=end.x;me.y=end.y;me.dest=null;me.target=null;me.inv=.26;ring(me,'#66dfff',66);spark(me,'#7ceeff',10)
 }else{
  let end=toward(p,535);addfx('blast',end,'#ffd35a',170,.65,{caster:me,n:power(380),ult:true})
 }
 sound('qwer'[i])
}
function tick(dt){
 time+=dt;wave-=dt;shake=Math.max(0,shake-30*dt);
 if(wave<=0){spawn();wave=11}
 if(me.hp>0)reward(5*dt,5*dt);
 for(let i=0;i<4;i++)cd[i]=Math.max(0,cd[i]-dt);
 for(let a of units){
  if(a.hp<=0){
   if(a.hero&&(a.resp-=dt)<=0){a.hp=a.max;a.x=-1050*dir(a.t);a.y=a.lane;a.home=false;a.inv=2;a.assists={};a.shield=a.ward=a.slow=0;if(a===me){me.mana=me.mp;camFree=0;camX=-660;camY=90}ring(a,side(a.t),90)}
   continue
  }
  a.moving=false;
  for(let f of ['fire','flash','swing','slow','inv','ward','spell','haste'])if(a[f]>0)a[f]-=dt;
  if(a.ward<=0)a.shield=0;
  if(a.hero){
   let base=dist(a,cores[a.t])<238;
   if(base||time-a.last>4)heal(a,dt*a.max*(base?.26:.011));
   if(a===me)a.mana=Math.min(a.mp,a.mana+dt*(base?105:10));
   else if(a.lv<Math.min(15,1+Math.floor(time/17+a.k*.51+a.a*.2+a.cs*.07)))level(a)
  }
  if(a===me)player(dt);else bot(a,dt)
 }
 for(let i=0;i<units.length;i++){
  let a=units[i];if(a.hp<=0)continue;
  for(let j=i+1;j<units.length;j++){
   let b=units[j];if(b.hp<=0||a.building&&b.building)continue;
   let min=(a.r+b.r)*(a.hero&&b.hero?1.12:.96);if(Math.abs(a.x-b.x)>min)continue;
   let d=dist(a,b);if(d>=min)continue;
   let f=Math.min(1,dt*12)*(min-d),dx=(a.x-b.x)/(d||1)||.01,dy=(a.y-b.y)/(d||1);
   let w=a.building?0:b.building?1:a===me?.14:b===me?.86:.5;
   a.x+=dx*f*w;a.y+=dy*f*w;b.x-=dx*f*(1-w);b.y-=dy*f*(1-w);bound(a);bound(b)
  }
 }
 for(let s of shots){
  let step=s.speed*dt;s.life-=dt;
  if(s.b){
   let d=dist(s,s.b);
   if(s.b.hp<=0)s.life=0;
   else if(d<=step+5){hurt(s.b,s.n,s.a);spark(s.b,s.color,4);s.life=0}
   else {s.dx=(s.b.x-s.x)/d;s.dy=(s.b.y-s.y)/d;s.off=lerp(s.off,s.b.building?60:s.b.hero?32:15,step/d);s.x+=s.dx*step;s.y+=s.dy*step}
  }else{
   s.x+=step*s.dx;s.y+=step*s.dy;
   for(let a of units)if(a.t&&available(a)&&!s.hit.has(a.uid)&&dist(s,a)<a.r+35){s.hit.add(a.uid);hurt(a,s.n,me,true);a.slow=1.4;spark(a,s.color)}
  }
 }
 shots=shots.filter(s=>s.life>0);
 for(let f of fx.slice()){
  f.ttl-=dt;
  if(f.ttl<=0&&f.kind==='blast'){
   for(let a of units)if(a.t!==f.caster.t&&a.hp>0&&dist(a,f)<f.r+a.r*.55){hurt(a,f.n,f.caster,true);a.slow=f.ult?2:.6}
   ring(f,f.color,f.r);spark(f,f.color,f.ult?32:8);addfx('bolt',f,f.color,f.r,.32);
   if(f.ult){sound('thunder');shake=8}
  }
 }
 fx=fx.filter(f=>f.ttl>0);units=units.filter(a=>!a.minion||a.hp>0);feed=feed.filter(f=>f.until>time)
}
