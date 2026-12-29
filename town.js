// 544×392 logical pixels; keep room indices stable for the app and stored projects.
const places=[
 ['도안 공방','사진과 외국어 도안을 읽기 쉬운 기호도로 바꿔요.',102,101,'#ffdad5'],
 ['실 가게','내 실과 바늘에 맞게 게이지를 계산해요.',273,101,'#d1ebfc'],
 ['자동 검산','단별 코 수와 늘림·줄임을 확인해요.',441,101,'#ffebbe'],
 ['기호 도서관','한글·영문·일본어 뜨개 기호를 찾아봐요.',102,306,'#d7efd9'],
 ['도안 보관소','저장한 도안을 다시 열고 이어서 떠요.',273,306,'#e9defb'],
 ['뜨개 전시실','완성한 작품을 한곳에서 둘러봐요.',441,306,'#f7d5be'],
 ['기니 상점','기니휘기와 옷을 고르세요.',53,174,'#e8dcad']
]
function drawTown(){
 const ink='#44323a', cream='#fff1d6', shade='#6b4843', green='#647c58'
 let ctx=document.querySelector('#town').getContext('2d'),seed=211
 const rnd=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function ln(x,y,u,v,c,t=1){let n=Math.ceil(Math.max(1,Math.abs(u-x),Math.abs(v-y)));for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,t,t,c)}
 function poly(p,c){ctx.fillStyle=c;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
 function box(x,y,w,h,c,edge=ink){r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,c)}
 function oval(x,y,a,b,c){for(let i=-b;i<=b;i++){const m=Math.floor(a*Math.sqrt(1-(i/(b+.35))**2));r(x-m,y+i,2*m+1,1,c)}}
 function yarn(x,y,c='#d17c72',s=1){oval(x,y,5*s,4*s,ink);oval(x,y,4*s,3*s,c);ln(x-3*s,y+2*s,x+2*s,y-2*s,cream,s);ln(x-1*s,y+3*s,x+3*s,y-s,shade,s);ln(x,y-2*s,x+4*s,y+s,cream,s)}
 function tree(x,y,h){
  oval(x,y+2,12,4,'#a19b78');r(x-2,y-h+8,5,h-7,'#755444');r(x,y-h+9,2,h-7,'#b18055')
  for(let [dx,dy,w,k] of [[0,-h,12,11],[-8,-h+4,9,10],[9,-h+2,10,11],[-3,-h-7,9,9]])oval(x+dx,y+dy,w,k,'#465b4b')
  for(let [dx,dy,w,k] of [[0,-h-2,11,9],[-8,-h+2,7,8],[8,-h,8,8]])oval(x+dx,y+dy,w,k,'#7c9365')
  for(let i=0;i<14;i++)r(x-11+rnd(22),y-h-7+rnd(12),2,2,i%2?'#acc17f':'#dad89d')
 }
 function pot(x,y,c='#ad6051'){oval(x,y,7,2,'#b5a28a');box(x-4,y-8,9,8,c);r(x-6,y-10,13,3,shade);for(let i=-1;i<=1;i++){ln(x,y-10,x+i*4,y-18-Math.abs(i)*2,green,2);oval(x+i*4,y-19-Math.abs(i)*2,3,2,['#f5bd78','#e68a85','#e2dcb5'][i+1])}}
 function window(x,y,w,h){box(x,y,w,h,'#463c40');r(x+2,y+2,w-4,h-4,'#ccbba1');r(x+3,y+3,w-6,h-6,'#829a9b');ln(x+3,y+h-5,x+w-5,y+2,'#b9ccc0');r(x+Math.floor(w/2),y+1,2,h-2,'#443936');r(x+1,y+Math.floor(h/2),w-2,1,'#443936');r(x-1,y+h,w+2,2,'#665246')}
 function brick(x,y,w,h,b){r(x,y,w,h,b);for(let i=0;i<h;i+=6){r(x,y+i,w,1,'#8d5443');for(let j=(i%12?0:7);j<w;j+=14)r(x+j,y+i,1,6,'#8d5443')}}
 // Low-rise residential alley, original artwork: cream awnings, brick and timber shopfronts,
 // large sample-and-yarn show windows, gardens and small side alleys inspired by Yeonhui.
 r(0,0,544,392,'#d8cfb7')
 r(0,0,544,35,'#aeccb9');r(0,32,544,7,'#829b78')
 for(let i=0;i<17;i++){let x=i*35-12,y=15+rnd(10);poly([[x-6,y+9],[x+12,y-12],[x+32,y+9]],i%2?'#ac745d':'#8c826a');r(x,y+9,28,21,i%3?'#cabca1':'#b4ada0');}
 for(let i=0;i<19;i++)tree(i*30+5,49,17+rnd(10))
 // Ground, curb, pavement and road, no floating island.
 r(0,148,544,238,'#d8cbb1')
 for(let y=153;y<392;y+=10)for(let x=(y%20?0:11);x<544;x+=23){r(x,y,22,1,'#bbae99');r(x,y,1,10,'#bbae99');if(rnd(5)===0)r(x+4,y+2,12,3,'#e4d8c3')}
 r(0,182,544,3,'#856e60');r(0,185,544,42,'#a69d92');r(0,227,544,3,'#806f62')
 r(0,186,544,2,'#e9deca');r(0,225,544,2,'#ded1bb')
 for(let i=0;i<400;i++)r(rnd(544),190+rnd(33),1+rnd(3),1,i%3?'#b2a99c':'#958b7f')
 for(let x=39;x<544;x+=70)r(x,207,25,1,'#e5d3b1')
 for(let x=177;x<198;x+=5)r(x,190,3,32,'#eee4cd')
 for(let x=346;x<368;x+=5)r(x,190,3,32,'#eee4cd')
 // Narrow passages; drain and tactile paving.
 for(let x of [17,188,356,527]){r(x-6,228,13,159,'#b8aa96');ln(x-5,232,x-5,390,'#988c7d');ln(x+6,232,x+6,390,'#e9dcc2');for(let i=0;i<7;i++)r(x-3,243+i*22,8,2,'#928475')}
 for(let x=3;x<544;x+=13){r(x,171,5,2,'#c9ad73');r(x,235,5,2,'#c9ad73')}
 const shops=[
 {x:35,y:31,w:132,h:134,base:'#b77a60',roof:'#78544c',awning:'#a96652',kind:0},
 {x:204,y:17,w:138,h:148,base:'#c19878',roof:'#62574c',awning:'#647c58',kind:1},
 {x:376,y:41,w:130,h:124,base:'#d3ba9b',roof:'#786451',awning:'#b58c5a',kind:2},
 {x:35,y:240,w:132,h:130,base:'#bb9a79',roof:'#756c56',awning:'#62765d',kind:3},
 {x:204,y:247,w:138,h:123,base:'#ba8068',roof:'#7c5651',awning:'#95756e',kind:4},
 {x:376,y:234,w:130,h:136,base:'#c9b198',roof:'#796653',awning:'#b77d5a',kind:5}];
 function shop({x,y,w,h,base,roof,awning,kind}){
  const z=y+h, floor=z-53;
  oval(x+w/2,z+3,w/2+5,5,'#a08c78')
  // Brick facade and visible narrow return wall.
  poly([[x+w,y+9],[x+w+13,y],[x+w+13,z-13],[x+w,z]],'#806d59');
  poly([[x-4,y+10],[x+w,y+10],[x+w+13,y],[x+10,y]],roof);ln(x+10,y,x+w+13,y,'#493e3a');ln(x-4,y+10,x+w,y+10,ink,2)
  box(x,y+10,w,h-10,base);
  brick(x+2,y+12,w-4,h-14,base);r(x+1,y+12,3,h-13,'#e2c4a0')
  r(x+3,y+16,w-5,2,'#f0d8b5');r(x+2,z-8,w-2,7,'#ab8872')
  // Upper-storey sash windows; roof garden and yarn-workshop balcony.
  const top=y+25,wino=Math.min(30,Math.floor((w-16)/3));
  for(let i=0;i<3;i++)window(x+9+i*(wino+8),top,wino,Math.min(31,floor-top-6))
  if(kind===1 || kind===5){r(x+5,top+29,w-10,3,shade);for(let i=0;i<8;i++)r(x+8+i*15,top+22,1,9,shade);for(let i=0;i<3;i++)pot(x+13+i*44,top+29,'#b59673')}
  // Cream stripe on a projecting canvas awning.
  box(x+2,floor-15,w-4,11,cream,ink);r(x+7,floor-12,w-14,4,awning)
  poly([[x+1,floor-4],[x+w-1,floor-4],[x+w+3,floor+8],[x-3,floor+8]],awning)
  for(let i=0;i<Math.floor(w/12);i++)poly([[x+2+i*12,floor-3],[x+7+i*12,floor-3],[x+7+i*12,floor+8],[x+i*12,floor+8]],cream)
  r(x-3,floor+8,w+6,2,ink);for(let i=0;i<Math.floor(w/12)+1;i++)r(x-2+i*12,floor+10,8,2,awning)
  // Show windows with display rows and sample pieces, right-side wooden door.
  box(x+8,floor+13,w-45,31,'#4d3b35');r(x+10,floor+15,w-49,27,'#ebd3ae')
  for(let j=0;j<2;j++){r(x+10,floor+26+j*12,w-49,2,'#8e684f');
   for(let i=0;i<6;i++){let u=x+16+i*13,v=floor+21+j*12;const color=['#c5756e','#e5bb66','#819f82','#859fa9','#ba96af','#e3d3ac'][(i+j+kind)%6]
    if(kind===3){r(u-3,v-5,4,9,color);r(u+1,v-3,3,7,'#7f7b65')}
    else if(kind===4){box(u-4,v-6,10,9,color,shade);r(u-3,v-1,8,1,cream)}
    else if(kind===5){oval(u,v,4,4,color);r(u-2,v-6,5,3,color);r(u-5,v+3,10,1,shade)}
    else yarn(u,v,color)
   }}
  r(x+Math.floor(w/2)-16,floor+14,2,29,'#c4a981');ln(x+13,floor+33,x+37,floor+15,'#fff8db');
  box(x+w-31,floor+12,22,z-floor-12,'#705344');r(x+w-28,floor+15,16,23,'#9db0a3');ln(x+w-26,floor+33,x+w-14,floor+17,'#e8e6cc');r(x+w-17,z-15,2,3,'#dfbd77');
  r(x+w-34,z-2,27,3,'#675348');r(x+w-35,z+1,29,2,'#dfc6a4')
  pot(x+3,z+2);pot(x+w+6,z+1,'#b89068')
 }
 shops.forEach(shop)
 // Street furniture in side lanes; keeps the walking surface clear.
 for(let x of [188,356]){r(x-1,151,2,29,'#625748');box(x-4,146,8,7,'#f5daa3');r(x-5,144,10,2,'#5d5947');r(x-4,178,8,2,'#837062')}
 for(let x of [18,527])tree(x,372,22);
 for(let x of [185,357]){r(x-9,239,17,4,'#72564a');r(x-8,240,15,2,'#b28a61');r(x-7,243,2,5,'#6b5142');r(x+5,243,2,5,'#6b5142')}
 // Small guinea pig outfitter kiosk, separated from the main walking lane.
 box(11,186,80,35,'#d4ab79');box(16,191,70,26,'#f7e7c9');
 for(let j=0;j<4;j++){let x=24+j*15;oval(x,203,5,5,['#d3a77c','#d9cbb9','#b88e65','#8e6956'][j]);oval(x+3,200,3,3,'#f4dfbd');r(x+4,199,1,1,ink)}
 r(12,184,78,4,'#6f5840');poly([[10,184],[92,184],[96,191],[6,191]],'#789875');for(let i=0;i<7;i++)r(10+i*12,187,5,4,cream);r(6,191,90,2,ink)
 r(8,219,86,3,'#826849')
 // Local block number tiles, warm pavement inset stripes.
 for(let x of [8,536])for(let i=0;i<9;i++)r(x-2,191+i*4,4,2,'#ddd2b9')
 function icon(id,x,y){
  if(id===0)yarn(x,y,'#d17c72',1.7)
  if(id===1){yarn(x-5,y+2,'#e6ae62');yarn(x+5,y-2,'#759d94')}
  if(id===2){box(x-8,y-7,16,14,'#eab865');for(let j=0;j<5;j++)r(x-6+j*3,y-5,1,5-j%2*2,ink);r(x-4,y+3,8,1,ink)}
  if(id===3){for(let j=-1;j<=1;j++){box(x+5*j-2,y-6,5,13,['#b68a74','#f6ebcc','#819e86'][j+1]);r(x+5*j-1,y+3,2,1,ink)}}
  if(id===4){box(x-9,y-6,18,12,'#bf9cbd');r(x-8,y-9,16,3,'#ece0c9');r(x-3,y+1,6,2,ink)}
  if(id===6){oval(x,y,9,7,ink);oval(x,y,8,6,'#d8b087');oval(x+4,y-2,4,4,'#f0ddbb');r(x+5,y-4,1,2,ink);r(x+8,y,1,1,'#97645e')}
  if(id===5){box(x-9,y+4,18,6,'#b08a5c');oval(x,y-1,6,6,'#d18b6f');oval(x-2,y-5,3,3,'#f0c39c');r(x+1,y-2,1,2,ink)}
 }
 for(let i=0;i<places.length;i++){let c=document.querySelector('#icon'+i);if(c){ctx=c.getContext('2d');ctx.clearRect(0,0,24,24);icon(i,12,12)}}
 const logo=document.querySelector('#logo');if(logo){ctx=logo.getContext('2d');ctx.clearRect(0,0,24,24);icon(0,12,12)}
 startGuineaStreet()
}

// A small original guinea-pig NPC. Dragging captures only this button; all room and page
// controls remain ordinary touch targets. Position and path are in map-native pixels.
function startGuineaStreet(){
 const island=document.querySelector('#island');if(!island||island.querySelector('#guinea-npc'))return
 const npc=document.createElement('button');npc.type='button';npc.id='guinea-npc';npc.className='guinea-npc'
 npc.setAttribute('aria-label','기니휘기: 누르고 끌어서 옮기기. 키보드 Enter로 들기, 방향키로 옮기기, Enter로 놓기, Escape로 취소.')
 npc.innerHTML='<canvas aria-hidden="true" width="44" height="42"></canvas>'
 island.append(npc)
 const hint=document.createElement('span');hint.className='guinea-hint';hint.textContent='기니휘기를 꾹 눌러 옮겨보세요'
 island.append(hint)
 const status=document.createElement('span');status.className='guinea-sr';status.setAttribute('role','status');island.append(status)
 const canvas=npc.querySelector('canvas'),c=canvas.getContext('2d')
 let x=273,y=213,vx=1,target=405,ty=210,held=false,pointer=null,origin=null,last=0,elapsed=0,touchDx=0,touchDy=0
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let pet=window.GuineaShop?.currentPet?.()||{},outfit=window.GuineaShop?.currentOutfit?.()||null
 function draw(){
  const fur=pet.coat||'#b9774e',patch=pet.patch||'#e4b47e',face=pet.face||((pet.pattern==='band'||pet.pattern==='points'||pet.pattern==='tricolor')?pet.patch:pet.coat)||'#f3d9b4',ear=pet.ear||'#b47967',nose=pet.nose||'#7b4c50'
  c.clearRect(0,0,44,42)
  function r(a,b,w,h,co){c.fillStyle=co;c.fillRect(a,b,w,h)}
  function oval(a,b,w,h,co){for(let i=-h;i<=h;i++){const m=Math.floor(w*Math.sqrt(1-(i/(h+.35))**2));r(a-m,b+i,2*m+1,1,co)}}
  oval(23,36,15,3,held?'rgba(76,55,48,.18)':'rgba(76,55,48,.35)')
  c.save();c.translate(vx<0?44:0,held?-6:0);c.scale(vx<0?-1:1,1)
  if(!held&&!reduce.matches)c.translate(0,Math.floor(elapsed/180)%2===0?0:1)
  const step=!held&&!reduce.matches?Math.floor(elapsed/160)%2:0
  r(10,31-step,5,4,'#684636');r(29,30+step,5,4,'#684636')
  oval(19,23,15,11,'#563c35');oval(19,22,14,10,fur)
  const pattern=pet.pattern||'tricolor'
  if(['tricolor','band'].includes(pattern))oval(12,20,7,7,patch)
  if(pattern==='spots')for(const [i,j,k] of [[9,18,2],[16,24,3],[23,29,2],[18,15,2],[10,27,2]])oval(i,j,k,k-1,patch)
  if(['fuzzy','rosette','agouti'].includes(pattern))for(const [i,j] of [[9,18],[16,24],[23,28],[18,15],[10,27]]){r(i,j,3,1,patch);r(i+1,j-2,1,3,patch);if(pattern!=='agouti')r(i+2,j+1,1,2,patch)}
  if(['long','flow'].includes(pattern)){for(let i=0;i<4;i++){r(6+i*4,20,4,14-(i%2)*2,i%2?fur:patch);r(7+i*4,22,1,9,patch)}}
  if(pattern==='points'){r(10,29,5,4,patch);r(29,29,5,4,patch)}
  if(outfit&&['vest','cape','cardigan','overalls'].includes(outfit.style)){oval(17,24,11,7,outfit.color);r(8,28,18,2,outfit.accent);if(outfit.style==='overalls'){r(13,18,2,8,outfit.accent);r(20,18,2,8,outfit.accent);r(15,23,6,4,outfit.accent)}else if(outfit.style==='cape'){r(7,21,3,7,outfit.accent)}else{r(17,20,1,7,outfit.accent);r(19,23,2,1,outfit.accent)}}
  oval(27,23,10,10,face)
  oval(30,17,10,10,'#563c35');oval(30,17,9,9,face)
  oval(25,9,4,4,'#563c35');oval(25,9,3,3,ear);oval(26,10,1,2,'#efb5a1')
  oval(34,9,3,3,'#563c35');oval(34,9,2,2,'#d39b89')
  oval(35,18,5,5,'#f6e5cb');r(32,13,2,4,'#493a31');r(32,13,1,1,'#fffef3');r(38,19,3,2,nose);r(36,21,3,1,nose);r(33,22,4,2,'#e5a79d')
  if(outfit?.style==='scarf'){r(24,25,7,2,outfit.color);r(26,27,3,4,outfit.accent)}
  else if(['hood','bonnet'].includes(outfit?.style)){r(23,5,13,5,outfit.color);r(21,9,17,2,outfit.accent);r(23,10,2,7,outfit.color);if(outfit.style==='hood'){r(22,3,4,4,outfit.color);r(34,3,4,4,outfit.color)}}
  else if(outfit?.style==='bow'){r(23,5,5,5,outfit.color);r(29,5,5,5,outfit.color);r(28,7,2,2,outfit.accent)}
  else if(outfit?.style==='bib'){r(29,26,7,5,outfit.color);r(31,29,3,1,outfit.accent)}
  else if(outfit?.style==='sailor'){r(22,25,11,3,outfit.color);r(25,27,5,2,outfit.accent)}
  c.restore()
 }
 function paint(){npc.style.left=x/544*100+'%';npc.style.top=y/392*100+'%';npc.classList.toggle('held',held);npc.setAttribute('aria-pressed',String(held));draw()}
 function lane(){return document.querySelector('#map')?.dataset.theme==='isometric'?{left:155,right:389,top:200,bottom:218}:{left:103,right:510,top:199,bottom:218}}
 function clip(a,b,lift=false){const m=lane();x=Math.min(lift?519:m.right,Math.max(lift?25:m.left,a));y=Math.min(lift?356:m.bottom,Math.max(lift?40:m.top,b))}
 function opposite(){const m=lane();target=x>272?m.left+Math.random()*30:m.right-Math.random()*30;ty=m.top+Math.random()*(m.bottom-m.top)}
 function map(e){const rect=island.getBoundingClientRect();return {x:(e.clientX-rect.left)*544/rect.width,y:(e.clientY-rect.top)*392/rect.height}}
 function begin(){if(held)return;origin=[x,y];held=true;status.textContent='기니휘기를 들었어요.';paint()}
 function end(cancel=false){if(!held)return;if(cancel&&origin){[x,y]=origin}else clip(x,y);held=false;pointer=null;origin=null;opposite();status.textContent=cancel?'기니휘기를 원래 위치에 내려놓았어요.':'기니휘기가 거리 구경을 다시 시작했어요.';paint()}
 npc.addEventListener('pointerdown',e=>{if(e.button!==0||pointer!==null)return;e.preventDefault();npc.focus({preventScroll:true});begin();pointer=e.pointerId;const p=map(e);touchDx=x-p.x;touchDy=y-p.y;npc.setPointerCapture(pointer)})
 npc.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!held)return;const p=map(e);clip(p.x+touchDx,p.y+touchDy,true);paint()})
 npc.addEventListener('pointerup',e=>{if(e.pointerId===pointer){end();if(npc.hasPointerCapture(e.pointerId))npc.releasePointerCapture(e.pointerId)}})
 npc.addEventListener('pointercancel',e=>{if(e.pointerId===pointer)end(true)})
 npc.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer)end(true)})
 npc.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(e.repeat)return;held?end():begin();return}
  if(e.key==='Escape'&&held){e.preventDefault();end(true);return}
  const shifts={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};if(held&&shifts[e.key]){e.preventDefault();const [a,b]=shifts[e.key];clip(x+a,y+b,true);paint()}
 })
 npc.addEventListener('blur',()=>{if(held&&pointer===null)end(true)})
 function tick(t){const dt=Math.min(50,last?t-last:0);last=t;if(!held&&!reduce.matches&&!document.hidden){
  elapsed+=dt;const dx=target-x,dy=ty-y,d=Math.hypot(dx,dy);if(d<2){opposite()}else{vx=dx>=0?1:-1;const n=Math.min(d,dt*.022);x+=dx/d*n;y+=dy/d*n}paint()
 }requestAnimationFrame(tick)}
 window.addEventListener('guinea-change',()=>{pet=window.GuineaShop?.currentPet?.()||{};outfit=window.GuineaShop?.currentOutfit?.()||null;paint()})
 window.addEventListener('crochet-theme-change',()=>{if(held)end(true);clip(x,y);opposite();paint()})
 paint();requestAnimationFrame(tick)
}
