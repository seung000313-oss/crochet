// Keep the existing action IDs for keyboard shortcuts, saves and themes.
const places=[
 ['도안 공방','도안 만들기 · 화질 보정',0,0,'#ffdbca'],
 ['실 가게'],['자동 검산'],['기호 도서관'],
 ['도안 보관소','저장한 도안 이어 뜨기',0,0,'#cee4cf'],
 ['뜨개 전시실','완성한 작품 모아 보기',0,0,'#d3e3f4'],
 ['기니 상점','스킨과 뜨개옷 입히기',0,0,'#ffe4a5']
]
function drawTownIcons(){
 const ink='#44323a', cream='#fff1d6', shade='#6b4843', green='#647c58'
 let ctx
 function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function ln(x,y,u,v,c,t=1){let n=Math.ceil(Math.max(1,Math.abs(u-x),Math.abs(v-y)));for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,t,t,c)}
 function poly(p,c){ctx.fillStyle=c;ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
 function box(x,y,w,h,c,edge=ink){r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,c)}
 function oval(x,y,a,b,c){for(let i=-b;i<=b;i++){const m=Math.floor(a*Math.sqrt(1-(i/(b+.35))**2));r(x-m,y+i,2*m+1,1,c)}}
 function yarn(x,y,c='#d17c72',s=1){oval(x,y,5*s,4*s,ink);oval(x,y,4*s,3*s,c);ln(x-3*s,y+2*s,x+2*s,y-2*s,cream,s);ln(x-1*s,y+3*s,x+3*s,y-s,shade,s);ln(x,y-2*s,x+4*s,y+s,cream,s)}
 function guineaIcon(x,y,color){
  for(const side of [-1,1]){
   const top=y-5+side
   oval(x+side*3,top,4,4,ink);oval(x+side*3,top,3,3,color)
   r(x+side*4-1,y+5,3,5,ink);r(x+side*4,y+6,1,3,color)
   ln(x+side*5,y+1,x+side*10,y+1,ink,2)
   ln(x+side*10,y+1,x+side*11,y+side*4,ink,2)
  }
  oval(x,y,7,7,ink);oval(x,y,6,6,color);r(x-5,y-5,10,3,color)
  for(const a of [-3,2]){r(x+a,y-3,2,1,ink);r(x+a-1,y-2,1,1,ink)}
  ln(x-2,y,x,y+2,ink);ln(x,y+2,x+2,y,ink);r(x,y+3,1,1,ink)
 }
 function icon(id,x,y){
  if(id===0)yarn(x,y,'#d17c72',1.7)
  if(id===1){yarn(x-5,y+2,'#e6ae62');yarn(x+5,y-2,'#759d94')}
  if(id===2){box(x-8,y-7,16,14,'#eab865');for(let j=0;j<5;j++)r(x-6+j*3,y-5,1,5-j%2*2,ink);r(x-4,y+3,8,1,ink)}
  if(id===3){for(let j=-1;j<=1;j++){box(x+5*j-2,y-6,5,13,['#b68a74','#f6ebcc','#819e86'][j+1]);r(x+5*j-1,y+3,2,1,ink)}}
  if(id===4){box(x-9,y-6,18,12,'#bf9cbd');r(x-8,y-9,16,3,'#ece0c9');r(x-3,y+1,6,2,ink)}
  if(id===6)guineaIcon(x-1,y,'#fff')
  if(id===5){box(x-9,y+4,18,6,'#b08a5c');oval(x,y-1,6,6,'#d18b6f');oval(x-2,y-5,3,3,'#f0c39c');r(x+1,y-2,1,2,ink)}
 }
 for(let i=0;i<places.length;i++){let c=document.querySelector('#icon'+i);if(c){ctx=c.getContext('2d');ctx.clearRect(0,0,24,24);icon(i,12,12)}}
 const logo=document.querySelector('#logo');if(logo){ctx=logo.getContext('2d');ctx.clearRect(0,0,24,24);icon(0,12,12)}
}

// Draggable village companion. Dragging captures only this button; all room and page
// controls remain ordinary touch targets. Position and path are in map-native pixels.
function startGuineaStreet(){
 const island=document.querySelector('#island');if(!island||island.querySelector('#guinea-npc'))return
 const npc=document.createElement('button');npc.type='button';npc.id='guinea-npc';npc.className='guinea-npc'
 npc.setAttribute('aria-label','기니휘기: 누르고 끌어서 옮기기. 키보드 Enter로 들기, 방향키로 옮기기, Enter로 놓기, Escape로 취소.')
 npc.innerHTML='<span class="guinea-speech" hidden></span><span class="guinea-art"></span>'
 island.append(npc)
 const status=document.createElement('span');status.className='guinea-sr';status.setAttribute('role','status');island.append(status)
 const art=npc.querySelector('.guinea-art'),bubble=npc.querySelector('.guinea-speech')
 let x=273,y=213,vx=1,route=[],rest=0,danceUntil=0,held=false,pointer=null,origin=null,last=0,elapsed=0,touchDx=0,touchDy=0
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const costume=()=>GuineaShop.animate(art,GuineaShop.currentPet(),GuineaShop.currentOutfit())
 let avatar=costume(),grabbedAt=0,landedAt=-1000,idleSince=0
 function draw(){
  const now=performance.now(),land=reduce.matches||held?0:Math.max(0,1-(now-landedAt)/240)
  art.style.transform=vx<0&&!art.classList.contains('guinea-private-art')?'scaleX(-1)':''
  bubble.hidden=!held||art.classList.contains('guinea-private-art')
  if(held){
   if(bubble.textContent!==avatar.speech)bubble.textContent=avatar.speech
   bubble.style.left=x<104?'110%':x>440?'-10%':'50%'
   bubble.classList.toggle('below',y<90)
  }
  const action=now<danceUntil?'dance':route.length?'walk':'idle'
  avatar.frame(held?now-grabbedAt:action==='idle'?elapsed-idleSince:elapsed,held,reduce.matches,land,action)
 }
 function paint(){npc.style.left=x/544*100+'%';npc.style.top=y/392*100+'%';npc.classList.toggle('held',held);npc.setAttribute('aria-pressed',String(held));draw()}
 // Sample passable ground every eight pixels. Adjacent tiles guarantee that the
 // companion can reach a tapped point without cutting through shops or water.
 let floor=[]
 const theme=()=>document.querySelector('#map').dataset.theme||'street'
 function buildFloor(){
  const mode=theme(),sites=Object.values(villages[mode].sites)
  floor=[]
  for(let b=53;b<=373;b+=8)for(let a=25;a<=519;a+=8){
   if(mode==='street'&&b>325&&innerWidth>700)continue
   if(b<123||b>335&&Math.abs(a-272)>19)continue
   if(sites.some(([u,v])=>Math.abs(a-u)<(mode==='snow'?78:81)&&b>=v-91&&b<v+31))continue
   floor.push({x:a,y:b})
  }
  const byKey=new Map(floor.map(p=>[p.y*544+p.x,p]))
  for(const p of floor)p.links=[1,-1,544,-544].map(d=>byKey.get(p.y*544+p.x+d*8)).filter(Boolean)
 }
 const distance=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2
 const nearest=(x,y)=>floor.reduce((a,b)=>distance(a,{x,y})<=distance(b,{x,y})?a:b)
 function go(a,b){
  const start=nearest(x,y),queue=[start],parents=new Map([[start,null]])
  for(const point of queue)for(const q of point.links)if(!parents.has(q)){queue.push(q);parents.set(q,point)}
  let best=a==null?queue[Math.floor(Math.random()*queue.length)]:queue.reduce((p,q)=>distance(p,{x:a,y:b})<distance(q,{x:a,y:b})?p:q)
  route=[]
  while(best&&best!==start){route.push(best);best=parents.get(best)}
  rest=0
 }
 function clip(a,b,lift=false){
  if(lift){x=limit(a,25,519);y=limit(b,40,356)}
  else{const pt=nearest(a,b);x=pt.x;y=pt.y}
 }
 buildFloor()
 island.addEventListener('click',e=>{
  if(held||e.target.closest('button'))return
  const p=map(e)
  danceUntil=0
  if(reduce.matches){clip(p.x,p.y);paint()}else go(p.x,p.y)
 })
 function map(e){const rect=island.getBoundingClientRect();return {x:(e.clientX-rect.left)*544/rect.width,y:(e.clientY-rect.top)*392/rect.height}}
 function begin(){if(held)return;origin=[x,y];held=true;grabbedAt=performance.now();status.textContent='기니휘기를 들었어요. '+avatar.speech;paint()}
 function end(cancel=false){if(!held)return;if(cancel&&origin){[x,y]=origin}else clip(x,y);if(!cancel&&performance.now()-grabbedAt<320&&Math.hypot(x-origin[0],y-origin[1])<14)danceUntil=performance.now()+2300
 held=false;landedAt=performance.now();pointer=null;origin=null;route=[];rest=380;idleSince=elapsed;status.textContent=cancel?'기니휘기를 원래 위치에 내려놓았어요.':'기니휘기가 거리 구경을 다시 시작했어요.';paint()}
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
 function tick(t){
  if(!npc.isConnected)return
  const dt=Math.min(50,last?t-last:0);last=t
  if(!reduce.matches&&!document.hidden&&!document.querySelector('#room').open){
   elapsed+=dt
   if(held)draw()
   else{
    if(t>=danceUntil){
     rest-=dt
     if(!route.length&&rest<=0)go()
     if(route.length){
      const q=route.at(-1),dx=q.x-x,dy=q.y-y,d=Math.hypot(dx,dy),step=dt*.035
      if(dx)vx=Math.sign(dx)
      if(d<=step){x=q.x;y=q.y;route.pop();if(!route.length){idleSince=elapsed;rest=2600+Math.random()*(Math.random()<.28?11000:2800)}}
      else{x+=dx*step/d;y+=dy*step/d}
     }
    }
    paint()
   }
  }
  requestAnimationFrame(tick)
 }
 window.addEventListener('guinea-change',()=>{avatar=costume();paint()})
 window.addEventListener('crochet-theme-change',()=>{if(held)end(true);buildFloor();clip(272,205);route=[];rest=1200;idleSince=elapsed;paint()})
 paint();requestAnimationFrame(tick)
}
