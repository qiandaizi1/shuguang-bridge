function toggleMenu(which){
 if(['win','loss'].includes(phase))return;
 menu=menu===which?'':which;aim=-1;board=false;keys={};sound('click')
}
function buy(i){
 if(gold<price(i)||gear[i]>=5)return;
 gold-=price(i);gear[i]++;if(!i)me.atk+=13;
 if(i===1){me.max+=185;if(me.hp>0)me.hp+=185}
 if(i===2){me.speed+=15;me.interval*=.92}
 sound('coin')
}
function price(i){return [400,320,350][i]+gear[i]*160}
function overlay(){
 let m=W/2,y=H/2;
 let end=phase==='win'||phase==='loss';
 if(!menu&&!board&&!end)return;
 hot=[];box(0,0,W,H,'#010812ab');
 let w=board?966:menu==='shop'?784:675,h=board?498:menu==='shop'?530:menu==='pause'?568:425;
 let x=m-w/2,t=y-h/2;
 panel(x-5,t-5,w+10,h+10,25,ink,'#634828',2);panel(x,t,w,h,21);
 for(let k of [-1,1]){line(m+95*k,t+55,m+(w/2-82)*k,t+55,'#957945');gem(m+101*k,t+55,4)}
 label(end?(phase==='win'?'胜 利':'战 败'):board?'战场数据':menu==='pause'?'对局暂停':menu==='shop'?'装备商店':'重新开始',m,t+54,32,end&&phase==='loss'?red:cream,'center',700,'SimSun');
 if(!end&&!board){
  let on=button(x+w-60,t+18,44,44,()=>{menu=''});circle(x+w-38,t+40,17,on?'#36546a':ink,goldC);symbol('cross',x+w-38,t+40,21)
 }
 if(end){
  label(score[0]+'     :     '+score[1],m,t+122,40,phase==='win'?blue:red,'center',700,'Georgia');
  label('对局时长   '+clock(time),m,t+170,17,'#aec0ce');
  ['击杀 / 死亡 / 助攻','补刀','英雄伤害'].forEach((s,i)=>{let X=m+(i-1)*184;label(s,X,t+222,16,'#aec0ce');label([me.k+' / '+me.d+' / '+me.a,me.cs,Math.floor(damageTotal)][i],X,t+255,23,cream)});
  actionButton(m-113,t+324,226,51,'再来一局',()=>{setup();begin()});return
 }
 if(board){
  for(let j=0;j<2;j++){
   let X=x+36+j*460;label(j?'赤焰军团':'苍蓝军团',X,t+105,19,side(j),'left');label('击杀 / 死亡 / 助攻',X+276,t+105,14,cream);label('补刀',X+386,t+105,14,cream);
   for(let i=0;i<5;i++){
    let a=heroes[j*5+i],Y=t+149+i*60;
    box(X-5,Y-24,425,52,a===me?'#2b4b51':'#172c3a');icon(a.id+4,X,Y-19,42);label(names[a.id]+(a===me?'  ·  你':''),X+54,Y-7,16,'white','left');label(a.hp>0?'等级 '+a.lv:'复活 '+Math.ceil(a.resp)+' 秒',X+54,Y+13,13,a.hp>0?'#94bcd1':red,'left');
    label(a.k+' / '+a.d+' / '+a.a,X+276,Y+1,17,cream);label(a.cs,X+386,Y+1,17)
   }
  }label('松开 Tab 返回对局',m,t+h-37,15,'#b0c6cd')
 }else if(menu==='shop'){
  symbol('coin',m-53,t+106,23);label(Math.floor(gold)+'  金币',m+14,t+106,21,'#ffdb75');
  ['雷纹秘典','碧光护符','逐风之靴'].forEach((s,i)=>{
   let X=m+(i-1)*235,Y=t+150;
   panel(X-109,Y,218,279,12,'#0b1d29','#465968',1);
   box(X-40,Y+19,80,80,ink,goldC,2);icon([15,1,14][i],X-38,Y+21,76);label(s,X,Y+129,21,cream);
   label(['普攻 +13，技能效果 +17%','最大生命 +185','移速 +15，普攻间隔 −8%'][i],X,Y+161,14,'#ade2e7');label('已购  '+gear[i]+' / 5',X,Y+190,14,'#a3afba');
   let ok=gear[i]<5&&gold>=price(i);
   let on=button(X-84,Y+211,168,45,()=>buy(i));
   panel(X-84,Y+211,168,45,9,ok?on?'#ffe5a1':'#dbb770':'#172932',ok?cream:'#476074');label(gear[i]===5?'已满级':price(i)+'  金币',X,Y+234,17,ok?ink:'#8298a6')
  });label('购买后立即生效    ·    按 P 或 Esc 返回战场',m,t+478,17,'#c7dfec')
 }else if(menu==='pause'){
  label('带领小兵推倒敌方防御塔，再摧毁红色水晶。',m,t+109,20,cream);
  label('小兵靠近建筑时可解除减伤。返回蓝色水晶附近可回血。',m,t+144,16,'#c4dbe7');
  let rows=[['鼠标右键','移动或锁定攻击，也可用方向键移动'],['Q  /  W','穿透电矢  /  护盾、加速和回血'],['E  /  R','闪电位移  /  范围雷暴'],['A  /  B','攻击移动  /  回城（受伤会打断）'],['P  /  Tab','商店  /  按住查看战绩'],['空格  /  F','回到英雄并显示射程  /  全屏']];
  rows.forEach(([a,b],i)=>{let Y=t+198+i*38;label(a,m-213,Y,17,cream,'left');label(b,m-74,Y,16,'#c8e2ec','left',400)});
  actionButton(m-242,t+466,208,49,'重新开始',()=>menu='reset',false);actionButton(m+24,t+466,218,49,phase==='ready'?'开始对战':'继续对战',()=>{menu='';begin()})
 }else{
  label('本局进度会清空。确定重新开始吗？',m,y-18,21,'#dbe8ef');actionButton(m-239,y+71,208,49,'取消',()=>menu='pause',false);actionButton(m+30,y+71,208,49,'重新开始',()=>{setup();begin()})
 }
}
function begin(){if(phase==='ready'){phase='play';sound('start');notice={s:'跟随兵线，摧毁敌方防御塔与水晶',until:2.7}}}
function full(){try{let r=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();r?.catch(()=>tell('可按 F11 切换全屏'))}catch{tell('可按 F11 切换全屏')}}
function command(p,enemy=null){
 if(me.hp<=0)return;
 let to=bound({...p});
 if(!enemy)for(let g of [...towers,...cores]){
  if(g.hp>0&&dist(g,to)<g.r+me.r){
   let u=Math.atan2(me.y-g.y,me.x-g.x);
   to=bound({x:g.x+(g.r+me.r+2)*Math.cos(u),y:g.y+(g.r+me.r+2)*Math.sin(u)})
  }
 }
 me.recall=0;me.target=null;me.dest=null;
 if(enemy){
  if(!available(enemy)){tell('请先摧毁敌方防御塔');return}
  me.target=enemy
 }else{me.dest=to;mark={...to,until:time+.55}}
 attackMove=aim===-2;aim=-1;
}
function coords(e){mouse.x=e.clientX/U;mouse.y=e.clientY/U}
function down(e){
 e.preventDefault();coords(e);audioOn();
 let b=[...hot].reverse().find(v=>inside(v.x,v.y,v.w,v.h));
 if(b){if(e.button===0)b.fn();return}
 if(menu||board||['win','loss'].includes(phase))return;
 begin();if(aim!==-1&&e.button===2){aim=-1;return}
 let a=getTarget(mouse),p=world();
 if(aim>=0){cast(aim,a||p);return}
 command(p,a)
}
function pressed(e){
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 let k=e.code;
 if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();
 if(e.repeat)return;
 audioOn();keys[k]=true;
 if(board)return;
 if(k==='KeyF'){full();return}
 if(k==='Escape'){
  if(aim!==-1)aim=-1;else if(menu)menu='';else toggleMenu('pause');return
 }
 if(k==='KeyP'){toggleMenu('shop');return}
 if(menu||['win','loss'].includes(phase))return;
 if(k==='Tab'){board=true;return}
 if(k==='Enter'){begin();return}
 if(k==='Space'){camFree=0;return}
 if(k.startsWith('Arrow')){begin();me.recall=0}
 if(me.hp<=0)return;
 if(k==='KeyA'){begin();aim=-2}
 if(k==='KeyS'){me.target=me.dest=null;me.recall=0;aim=-1}
 if(k==='KeyB'&&me.hp>0){begin();me.target=me.dest=null;me.recall=3;aim=-1}
 let i=['KeyQ','KeyW','KeyE','KeyR'].indexOf(k);
 if(i>=0){begin();cast(i,getTarget(mouse)||world())}
}
function frame(now){
 let dt=last?Math.max(0,Math.min(.1,(now-last)/1000)):0;last=now;
 if(!menu&&!board){
  real+=dt;
  if(phase==='play'){let n=Math.ceil(dt*60);for(let i=0;i<n&&phase==='play';i++)tick(dt/n)}
  cam(dt)
 }
 hot=[];tooltip=null;
 c.setTransform(scale,0,0,scale,0,0);
 c.imageSmoothingEnabled=true;
 hover=getTarget(mouse);
 battle();header();hints();minimap();hud();status();hintBox();overlay();
 if(portrait){
  panel(W/2-308,118,616,76,12,'#061525e6');label('横屏游玩体验更佳',W/2,156,32,cream)
 }
 canvas.style.cursor=hot.some(b=>inside(b.x,b.y,b.w,b.h))?'pointer':menu?'default':hover||aim!==-1?'crosshair':'default';
 requestAnimationFrame(frame)
}
function boot(){
 resize();setup();mouse={x:W/2,y:H/2};
 addEventListener('resize',resize);canvas.addEventListener('pointermove',coords);canvas.addEventListener('pointerdown',down);canvas.oncontextmenu=e=>e.preventDefault();
 addEventListener('keydown',pressed);addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Tab')board=false});
 addEventListener('blur',()=>{keys={};board=false;if(phase==='play'&&!menu)toggleMenu('pause')});
 requestAnimationFrame(frame)
}
