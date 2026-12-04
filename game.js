(() => {
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  const W = 960, H = 540, statusEl = document.getElementById('status');
  const C = { ink:'#f3ead4', gold:'#f3c878', pale:'#ffe8ad', dim:'#a4a89e', red:'#e67563', green:'#a6c58e' };
  let scene = 'title', last = performance.now(), clock = 0, keys = {}, particles = [], toast = '', toastTime = 0;
  let player = {x:250,y:355,dir:1,walk:0}, battle = {}, buttons = [];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function text(s,x,y,size=12,color=C.ink,align='left',font='DM Mono'){ctx.fillStyle=color;ctx.font=`${size}px '${font}', monospace`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);}
  function line(x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  function box(x,y,w,h,fill='#17212a',stroke='rgba(255,232,181,.5)'){
    rect(x,y,w,h,fill); ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    rect(x+5,y+5,3,3,C.gold);rect(x+w-8,y+5,3,3,C.gold);rect(x+5,y+h-8,3,3,C.gold);rect(x+w-8,y+h-8,3,3,C.gold);
  }
  function label(s,x,y){text(s.toUpperCase(),x,y,9,'#b3b0a2','left');}
  function drawHero(x,y,scale=1,dir=1,step=0){
    ctx.save();ctx.translate(x,y);ctx.scale(scale*dir,scale);
    const bob=Math.sin(step*10)*1.5;
    rect(-7,-23+bob,14,14,'#bb7953'); rect(-8,-27+bob,15,7,'#423841');rect(-10,-23+bob,4,8,'#423841');
    rect(-4,-21+bob,2,2,'#26242a');rect(3,-21+bob,2,2,'#26242a');rect(-3,-16+bob,7,2,'#9b514c');
    rect(-10,-9+bob,20,19,'#537d81');rect(-10,-9+bob,5,16,'#3b5f67');rect(5,-9+bob,5,16,'#6b9b91');
    rect(-8,8+bob,7,10,'#4e4143');rect(2,8+bob,7,10,'#4e4143');
    rect(-9,17+bob,8,4,'#c39a68');rect(2,17+bob,9,4,'#c39a68');
    rect(8,-6+bob,4,17,'#d7c18d');rect(10,-10+bob,2,4,'#d7c18d');
    ctx.restore();
  }
  function drawBeast(x,y,scale=1,step=0){
    ctx.save();ctx.translate(x,y);ctx.scale(-scale,scale);const bob=Math.sin(step*5)*3;
    // shadow
    ctx.globalAlpha=.22;rect(-60,16,128,12,'#071016');ctx.globalAlpha=1;
    rect(-39,-42+bob,77,53,'#506c63');rect(-52,-34+bob,20,35,'#506c63');rect(29,-55+bob,31,37,'#627b68');
    rect(38,-70+bob,12,24,'#74876a');rect(53,-72+bob,11,24,'#74876a');rect(42,-48+bob,25,11,'#627b68');
    rect(58,-41+bob,16,5,'#71876b');rect(63,-36+bob,4,4,'#b77a5a');rect(49,-58+bob,4,4,'#f1cb80');
    rect(-37,7+bob,14,20,'#253d43');rect(-10,7+bob,14,20,'#253d43');rect(21,5+bob,14,22,'#253d43');
    rect(-47,24+bob,23,5,'#987454');rect(-18,24+bob,25,5,'#987454');rect(15,24+bob,24,5,'#987454');
    rect(-31,-39+bob,15,8,'#718173');rect(-1,-39+bob,14,8,'#718173');
    // rune scars
    rect(-8,-25+bob,3,3,'#e19c63');rect(-3,-20+bob,3,3,'#e19c63');rect(2,-16+bob,3,3,'#e19c63');
    ctx.restore();
  }
  function drawSky(){
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1c2a3a');g.addColorStop(.58,'#68705f');g.addColorStop(1,'#283d36');rect(0,0,W,H,'#172431');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // stars
    for(let i=0;i<32;i++){const x=(i*173+31)%W,y=(i*83+19)%210;rect(x,y,2,2,`rgba(249,220,165,${.22+((i%3)*.13)})`);}
    rect(704,64,57,57,'#e9c98d');rect(714,56,48,57,'#1c2a3a');
    // distant mountains
    ctx.fillStyle='#384954';ctx.beginPath();ctx.moveTo(0,292);for(let x=0;x<=W;x+=80)ctx.lineTo(x,215+Math.sin(x*.022)*35);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
    ctx.fillStyle='#2d403d';ctx.beginPath();ctx.moveTo(0,340);for(let x=0;x<=W;x+=70)ctx.lineTo(x,273+Math.sin(x*.018+2)*34);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
  }
  function drawTitle(){
    drawSky();rect(0,395,W,145,'#263b34');
    // grasses and old road
    for(let i=0;i<38;i++){const x=(i*97+21)%W,y=407+(i*41)%126;rect(x,y,2,5,'#64724d');rect(x+3,y+3,2,3,'#485c46');}
    ctx.fillStyle='#554c40';ctx.beginPath();ctx.moveTo(370,540);ctx.lineTo(590,540);ctx.lineTo(520,387);ctx.lineTo(448,387);ctx.fill();
    drawHero(478,420,1.3,1,clock);drawBeast(652,414,1.2,clock);
    // title shade and typography
    const shade=ctx.createLinearGradient(0,0,0,300);shade.addColorStop(0,'rgba(9,15,24,.66)');shade.addColorStop(1,'rgba(9,15,24,0)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,310);
    text('A S H E N',480,91,16,'#d8bd8e','center','Press Start 2P');
    text('OATH',480,147,50,'#f4e5c4','center','Press Start 2P');
    line(378,185,582,185,'rgba(243,200,120,.5)');
    text('A tale of one last promise',480,211,14,'#bdc1b4','center');
    box(351,268,258,54,'rgba(15,23,32,.88)');text('BEGIN YOUR JOURNEY',480,294,12,C.gold,'center','Press Start 2P');
    text('PRESS ENTER  /  TAP TO BEGIN',480,354,10,'#d6d1bc','center');
    text('A lone wanderer. A land that remembers.',480,505,11,'#b5b4a7','center');
  }
  function drawWorld(){
    drawSky();
    // lush ground
    rect(0,310,W,230,'#354d3b');
    // broken stone path to shrine
    ctx.fillStyle='#716c59';ctx.beginPath();ctx.moveTo(275,540);ctx.lineTo(672,540);ctx.lineTo(574,307);ctx.lineTo(424,307);ctx.closePath();ctx.fill();
    for(let i=0;i<22;i++){let y=322+i*11,x=480+Math.sin(i*.4)*24;rect(x-70-(i%3)*5,y,25+(i%4)*19,4,'#8b8067');rect(x+37,y+4,18+(i%3)*17,3,'#625f50');}
    // foreground plants
    for(let i=0;i<68;i++){const x=(i*137+37)%W,y=326+(i*61)%215;if(x>400&&x<575&&y<475)continue;rect(x,y,3,6,i%2?'#81905a':'#687f50');rect(x-3,y+3,3,5,'#4e6b49');}
    // ancient shrine
    rect(400,220,14,104,'#777765');rect(546,220,14,104,'#777765');rect(392,212,176,15,'#a49a7b');rect(410,197,140,13,'#877f67');
    rect(419,231,123,6,'#595d55');rect(431,240,96,75,'#344244');rect(455,252,48,63,'#1f2c32');
    rect(473,264,12,30,'#e2af62');rect(469,275,20,4,'#f0d18a');rect(478,256,4,47,'#f0d18a');
    // stones & way marker
    for(let i=0;i<7;i++){const x=90+i*118;rect(x,349+(i%2)*8,34,13,'#51584d');rect(x+4,345+(i%2)*8,26,5,'#777866');}
    // enemy guardian
    drawBeast(655,366,1.05,clock);
    // light motes
    for(let i=0;i<10;i++){let x=456+Math.sin(clock*.7+i*2)*24,y=260+((clock*13+i*29)%80);rect(x,y,2,2,'rgba(244,197,116,.55)');}
    drawHero(player.x,player.y,1.15,player.dir,player.walk);
    // objective HUD
    box(22,22,244,56,'rgba(14,22,30,.86)');label('The old shrine',40,42);text('Find the source of the singing.',40,61,11,'#e1ddc9');
    // minimap
    box(820,22,116,76,'rgba(14,22,30,.86)');label('The vale',836,41);rect(840,52,75,31,'#334738');rect(873,55,10,26,'#716c59');rect(881,62,7,6,C.gold);rect(892,66,5,5,C.red);rect(872+(player.x/960)*7,74+(player.y/540)*5,4,4,'#f6ead0');
    if(Math.hypot(player.x-655,player.y-360)<98){box(350,444,260,44,'rgba(14,22,30,.92)');text('E',376,466,14,C.gold,'center','Press Start 2P');text('The Guardian stirs...',395,466,12,C.ink);}
    text('WASD / ARROWS MOVE     E INTERACT',480,518,9,'#ddd7c3','center');
  }
  function drawBattleBack(){
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b2b3b');g.addColorStop(.68,'#525e59');g.addColorStop(1,'#253b38');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    rect(0,332,W,208,'#30443b');
    ctx.fillStyle='#394b50';ctx.beginPath();ctx.moveTo(0,334);ctx.lineTo(120,226);ctx.lineTo(236,319);ctx.lineTo(350,196);ctx.lineTo(494,336);ctx.lineTo(650,218);ctx.lineTo(784,324);ctx.lineTo(890,238);ctx.lineTo(960,298);ctx.lineTo(960,400);ctx.lineTo(0,400);ctx.fill();
    ctx.fillStyle='#253b3c';ctx.beginPath();ctx.moveTo(0,366);ctx.lineTo(160,295);ctx.lineTo(295,358);ctx.lineTo(476,281);ctx.lineTo(634,364);ctx.lineTo(814,285);ctx.lineTo(960,354);ctx.lineTo(960,420);ctx.lineTo(0,420);ctx.fill();
    // broken pillars
    rect(68,269,20,91,'#59615b');rect(58,261,40,12,'#858371');rect(75,238,7,23,'#666d63');
    rect(854,292,21,79,'#555f57');rect(844,284,42,12,'#898571');
    for(let i=0;i<50;i++){let x=(i*83+21)%W,y=344+(i*29)%164;rect(x,y,3,7,i%3?'#617448':'#819050');}
    rect(124,421,710,31,'rgba(15,24,27,.45)');rect(128,416,704,8,'#685d4b');rect(143,423,671,5,'#8a795a');
    // arcane glow
    ctx.globalAlpha=.13+Math.sin(clock*2)*.04;ctx.fillStyle='#e2b974';ctx.beginPath();ctx.ellipse(483,415,230,41,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  }
  function hpbar(x,y,w,h,cur,max,color){
    rect(x,y,w,h,'#10171d');rect(x+2,y+2,Math.max(0,(w-4)*cur/max),h-4,color);rect(x+2,y+2,(w-4),2,'rgba(255,255,255,.16)');
  }
  function drawBattle(){
    drawBattleBack();
    // status header
    box(28,22,294,68,'rgba(13,20,28,.91)');text('ELIANA  ·  WANDERER',48,43,12,C.ink,'left','Press Start 2P');
    label('HP',48,65);hpbar(78,59,160,12,battle.hp,48,'#bd755e');text(`${battle.hp} / 48`,251,65,10,'#ded8c4');
    box(638,22,294,68,'rgba(13,20,28,.91)');text('HOLLOW GUARDIAN',658,43,12,C.ink,'left','Press Start 2P');
    label('VIT',658,65);hpbar(688,59,160,12,battle.enemy,battle.enemyMax,'#bd9660');text(`${battle.enemy} / ${battle.enemyMax}`,861,65,10,'#ded8c4');
    drawHero(281,382,2.1,1,clock);drawBeast(662,382,1.92,clock);
    if(battle.hitAnim>0){ctx.globalAlpha=clamp(battle.hitAnim*1.3,0,1);rect(625+Math.random()*22,319+Math.random()*34,31,29,'#ffe2a0');ctx.globalAlpha=1;}
    if(battle.damagePop>0)text(battle.damageText,698,294-battle.damagePop*17,20,C.gold,'center','Press Start 2P');
    if(battle.heroPop>0)text(`-${battle.heroDamage}`,293,320-battle.heroPop*14,18,'#ffb28e','center','Press Start 2P');
    // the action panel
    box(26,452,908,70,'rgba(12,18,25,.96)');
    if(battle.state==='menu'){
      text('YOUR TURN',49,473,9,C.gold,'left','Press Start 2P');
      const opts=[['ATTACK','Chain a timed Addition'],['BRACE','Brace for the next blow'],['TONIC',`Restore 14 HP  ·  ${battle.potions} left`]];
      opts.forEach((o,i)=>{const x=190+i*241;const active=i===battle.choice; if(active){rect(x-12,463,222,51,'rgba(243,200,120,.12)');rect(x-12,463,2,51,C.gold);}
        text((active?'›  ':'')+o[0],x,477,12,active?C.gold:'#d9dece','left','Press Start 2P');text(o[1],x,499,10,'#aaaFA4');});
      text('↑↓ SELECT   ENTER CONFIRM',903,466,8,'#8f968d','right');
    } else if(battle.state==='addition'){
      text(`ADDITION   ${battle.combo+1} / 3`,51,472,10,C.gold,'left','Press Start 2P');
      text(battle.message||'Time the flash inside the gold mark',51,499,12,C.ink);
      drawTimingBar(410,477,420,18,battle.target,battle.phase);
      text('SPACE',878,490,10,C.gold,'center','Press Start 2P');
    } else if(battle.state==='enemy'){
      text(battle.braced?'BRACED  ·  INCOMING!':'INCOMING!',51,472,10,battle.braced?C.green:C.red,'left','Press Start 2P');
      text('Tap SPACE as the ember enters the gold ring',51,499,12,C.ink);
      drawTimingBar(410,477,420,18,battle.target,battle.phase);
      text('SPACE',878,490,10,C.gold,'center','Press Start 2P');
    } else if(battle.state==='result'){
      text(battle.resultTitle,51,474,13,battle.resultTitle==='VICTORY'?C.gold:C.red,'left','Press Start 2P');
      text(battle.resultText,51,500,12,C.ink);
      text('ENTER / TAP TO CONTINUE',900,490,9,C.gold,'right');
    }
    if(battle.noteTimer>0){box(374,112,212,37,'rgba(12,18,25,.92)');text(battle.note,480,131,12,C.gold,'center','Press Start 2P');}
  }
  function drawTimingBar(x,y,w,h,target,phase){
    rect(x,y,w,h,'#0c141b');rect(x+1,y+1,w-2,h-2,'#26343a');
    const zone= battle.state==='enemy'?.075:.065, zx=x+target*w;
    rect(zx-zone*w,y-4,zone*w*2,h+8,'rgba(231,187,111,.25)');rect(zx-zone*w,y-4,2,h+8,'#f1cb80');rect(zx+zone*w-2,y-4,2,h+8,'#f1cb80');
    for(let i=1;i<10;i++)rect(x+i*w/10,y+5,1,h-10,'rgba(237,229,206,.13)');
    const px=x+phase*w;rect(px-3,y-5,6,h+10,'#fff0c1');rect(px-1,y-7,2,2,'#fff0c1');
  }
  function setStatus(s){statusEl.innerHTML=s;}
  function beginBattle(){
    scene='battle';battle={hp:48,maxHp:48,enemy:56,enemyMax:56,potions:2,choice:0,state:'menu',combo:0,comboDamage:0,phase:0,dir:1,target:.5,braced:false,guardSuccess:false,note:'',noteTimer:0,hitAnim:0,damagePop:0,damageText:'',heroPop:0,heroDamage:0,enemyClock:0};
    setStatus('<strong>↑↓</strong> choose &nbsp;·&nbsp; <strong>ENTER</strong> confirm &nbsp;·&nbsp; <strong>SPACE</strong> Addition timing');
  }
  function toastMsg(s){toast=s;toastTime=2.2;}
  function action(){
    if(scene==='title'){scene='world';setStatus('<strong>WASD</strong> move &nbsp;·&nbsp; <strong>E</strong> inspect the shrine &nbsp;·&nbsp; Seek the Guardian');return;}
    if(scene==='world'){
      if(Math.hypot(player.x-655,player.y-360)<115){beginBattle();return;}
      if(Math.hypot(player.x-480,player.y-280)<115){toastMsg('The old stones whisper: “It remembers your name.”');return;}
      toastMsg('The wind carries a distant song.');return;
    }
    if(scene!=='battle')return;
    if(battle.state==='menu'){
      if(battle.choice===0){battle.state='addition';battle.combo=0;battle.comboDamage=0;battle.phase=.03;battle.dir=1;battle.target=.4; battle.message='Strike when the moving light meets the mark';}
      else if(battle.choice===1){battle.braced=true;battle.state='enemy';battle.phase=.03;battle.dir=1;battle.target=.83;battle.enemyClock=0;battle.message='';}
      else if(battle.potions>0){battle.potions--;battle.hp=Math.min(48,battle.hp+14);battle.note='A warm light restores your strength.';battle.noteTimer=1.6;battle.state='enemy';battle.phase=.03;battle.dir=1;battle.target=.82;battle.enemyClock=0;}
      else {battle.note='Your satchel is empty.';battle.noteTimer=1.2;}
    } else if(battle.state==='addition') resolveAddition();
    else if(battle.state==='enemy') resolveGuard();
    else if(battle.state==='result'){if(battle.resultTitle==='VICTORY'){scene='ending';setStatus('The oath remains. &nbsp;·&nbsp; <strong>ENTER</strong> to begin again');}else{scene='world';player.x=250;player.y=355;setStatus('<strong>WASD</strong> return to the shrine &nbsp;·&nbsp; You can try again');}}
  }
  function resolveAddition(){
    const delta=Math.abs(battle.phase-battle.target),zone=.065;
    const grade=delta<.022?'PERFECT':delta<zone?'GOOD':'MISS';
    const damage=grade==='PERFECT'?15:grade==='GOOD'?9:2;
    battle.comboDamage+=damage;battle.message=`${grade}  ·  ${damage} damage`;battle.note=grade;battle.noteTimer=.65;
    battle.hitAnim=grade==='MISS'?.12:.65;battle.combo++;
    if(battle.combo>=3){
      battle.enemy=Math.max(0,battle.enemy-battle.comboDamage);battle.damageText=`-${battle.comboDamage}`;battle.damagePop=1;
      if(battle.enemy<=0){battle.state='result';battle.resultTitle='VICTORY';battle.resultText='The Guardian bows. A light returns to the sleeping shrine.';return;}
      battle.state='enemy';battle.phase=.03;battle.dir=1;battle.target=.82;battle.enemyClock=0;battle.braced=false;
    } else {battle.phase=.02;battle.dir=1;battle.target=[.72,.38,.58][battle.combo];}
  }
  function resolveGuard(){
    const delta=Math.abs(battle.phase-battle.target),success=delta<.075;
    let damage=success?0:battle.braced?7:13;
    battle.hp=Math.max(0,battle.hp-damage);battle.heroDamage=damage;battle.heroPop=damage?1:.6;battle.note=success?(battle.braced?'PERFECT GUARD':'DODGED!'):(battle.braced?'GUARD SOFTENED':'TOO LATE');battle.noteTimer=1.1;
    if(battle.hp<=0){battle.state='result';battle.resultTitle='FALLEN';battle.resultText='The vale grows quiet. But old promises can be kept again.';return;}
    battle.state='menu';battle.choice=0;battle.braced=false;
  }
  function update(dt){
    clock+=dt;
    if(scene==='world'){
      let dx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);
      let dy=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);
      if(dx||dy){const m=Math.hypot(dx,dy);player.x=clamp(player.x+dx/m*150*dt,36,924);player.y=clamp(player.y+dy/m*150*dt,332,507);if(dx)player.dir=Math.sign(dx);player.walk+=dt;}
    }
    if(scene==='battle'&&(battle.state==='addition'||battle.state==='enemy')){
      battle.phase+=battle.dir*dt*(battle.state==='addition'?.77:.62);
      if(battle.phase>=.98){battle.phase=.98;battle.dir=-1;}if(battle.phase<=.02){battle.phase=.02;battle.dir=1;}
      if(battle.state==='enemy'){battle.enemyClock+=dt;if(battle.enemyClock>4)resolveGuard();}
    }
    if(scene==='battle'){
      if(battle.noteTimer>0)battle.noteTimer-=dt;if(battle.hitAnim>0)battle.hitAnim-=dt;
      if(battle.damagePop>0)battle.damagePop=Math.max(0,battle.damagePop-dt*1.1);
      if(battle.heroPop>0)battle.heroPop=Math.max(0,battle.heroPop-dt*1.3);
    }
    if(toastTime>0)toastTime-=dt;
  }
  function drawEnding(){
    drawSky();rect(0,395,W,145,'#263b34');
    for(let i=0;i<42;i++){let x=(i*89+14)%W,y=407+(i*37)%120;rect(x,y,2,4,'#89945e');}
    ctx.globalAlpha=.25+Math.sin(clock*2)*.08;ctx.fillStyle='#f0c77e';ctx.beginPath();ctx.ellipse(485,359,176,120,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    rect(404,250,14,100,'#777765');rect(548,250,14,100,'#777765');rect(395,240,177,15,'#a49a7b');rect(421,258,123,7,'#595d55');rect(450,269,64,80,'#293c3d');rect(477,274,13,66,'#f1ca7d');
    drawHero(480,428,1.35,1,clock);
    box(177,64,606,167,'rgba(12,19,27,.92)');text('CHAPTER I COMPLETE',480,97,11,C.gold,'center','Press Start 2P');
    text('THE OATH REMAINS',480,139,27,'#f5e8c9','center','Press Start 2P');line(310,169,650,169,'rgba(243,200,120,.5)');
    text('The old light stirs. Somewhere, a promise still waits.',480,194,12,'#c7c7b9','center');
    box(376,466,208,46,'rgba(12,19,27,.9)');text('PLAY AGAIN',480,489,11,C.gold,'center','Press Start 2P');
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    if(scene==='title')drawTitle();else if(scene==='world')drawWorld();else if(scene==='battle')drawBattle();else drawEnding();
    if(toastTime>0&&scene==='world'){box(260,451,440,48,'rgba(12,18,25,.93)');text(toast,480,475,12,C.ink,'center');}
  }
  function handleKey(e,down){
    const key=e.key.toLowerCase();
    if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault();
    if(down){if(keys[key])return;keys[key]=true;
      if(scene==='title'){if(key==='enter'||key===' '||key==='e')action();return;}
      if(scene==='world'){if(key==='e'||key==='enter'||key===' ')action();return;}
      if(scene==='battle'){
        if(battle.state==='menu'){
          if(key==='arrowup'||key==='w')battle.choice=(battle.choice+2)%3;
          else if(key==='arrowdown'||key==='s')battle.choice=(battle.choice+1)%3;
          else if(key==='enter'||key===' ')action();
        }else if(key===' '||key==='enter')action();
        return;
      }
      if(scene==='ending'&&(key==='enter'||key===' '||key==='e')){scene='title';player.x=250;player.y=355;setStatus('<strong>WASD</strong> move &nbsp;·&nbsp; <strong>E</strong> interact &nbsp;·&nbsp; <strong>SPACE</strong> time your strike');}
    } else keys[key]=false;
  }
  canvas.addEventListener('pointerdown',e=>{
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
    if(scene==='title'){action();return;}if(scene==='world'){if(Math.hypot(player.x-655,player.y-360)<115)action();else if(x>350&&x<610&&y>430)action();return;}
    if(scene==='ending'){scene='title';setStatus('<strong>WASD</strong> move &nbsp;·&nbsp; <strong>E</strong> interact &nbsp;·&nbsp; <strong>SPACE</strong> time your strike');return;}
    if(scene==='battle'){
      if(battle.state==='menu'&&y>452){battle.choice=clamp(Math.floor((x-170)/241),0,2);action();}
      else action();
    }
  });
  window.addEventListener('keydown',e=>handleKey(e,true));window.addEventListener('keyup',e=>handleKey(e,false));
  document.querySelectorAll('.pad button').forEach(button=>{
    const k=button.dataset.key;button.addEventListener('pointerdown',e=>{e.preventDefault();keys[k.toLowerCase()]=true;});
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>button.addEventListener(ev,()=>keys[k.toLowerCase()]=false));
  });
  document.getElementById('touchAction').addEventListener('pointerdown',e=>{e.preventDefault();action();});
  let previous=performance.now();
  function frame(now){const dt=Math.min(.04,(now-previous)/1000);previous=now;update(dt);draw();requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
})();

