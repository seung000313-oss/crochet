'use strict'
// Completion rewards are local, non-monetary, and selected by the player.
window.GuineaShop=(()=>{
 const starter={id:'starter',name:'기니휘기',coat:'#fff',patch:'#fff'}
 // Keep inventory IDs from the first shop so existing unlocks carry over.
 const pets=[
  ['cream','버터 푸딩','#fff3bd','#e5a055'],
  ['choco','초코칩','#e4bda3','#734235'],
  ['dutch','딸기 크림','#fff6eb','#ee818d'],
  ['teddy','곰돌이 밤빵','#eeb883','#ad693e'],
  ['abyss','새싹 말차','#dfefb7','#669650'],
  ['peruvian','귤 한 알','#ffd282','#f38739'],
  ['silkie','구름 소다','#d2ecff','#76add9'],
  ['dalmatian','우유 얼룩','#fffefa','#494451'],
  ['himalaya','복숭아 찹쌀떡','#ffdfdf','#ec96a9'],
  ['silver','한밤의 별','#b7b4e6','#60589a']
 ].map(([id,name,coat,patch])=>({id,name,coat,patch}))
 const garments=[
 ['vest','조끼',['세이지 니트 조끼','#799a7d','#f1dcb7'],['딸기 우유 조끼','#d78590','#f6d9d4'],['블루베리 조끼','#667eac','#e3e7f2']],
 ['scarf','목도리',['버터 옐로 목도리','#dcbb63','#a77542'],['민트 체크 목도리','#81aa9c','#e5ddd0'],['코코아 목도리','#94694e','#ebc9a3']],
 ['bib','턱받이',['튤립 턱받이','#d9abaf','#c16574'],['데님 턱받이','#647a99','#f1d0a7'],['달빛 턱받이','#9793b2','#ece0f0']],
 ['cape','망토',['숲빛 망토','#657f59','#e2b87b'],['석양 망토','#b55f54','#ecc4a1'],['보랏빛 망토','#80729f','#dac9e8']],
 ['hood','후드',['곰돌이 후드','#c29870','#f2ddc5'],['눈꽃 후드','#a4bece','#f4f5ed'],['복숭아 후드','#df9d8a','#fbe3c9']],
 ['bonnet','보닛',['라벤더 보닛','#a99bbc','#e8dfef'],['체리 보닛','#b94f57','#f8d6cf'],['오트밀 보닛','#c6ac80','#faedcd']],
 ['sailor','세일러',['바다 세일러','#5e86a0','#f2eee4'],['크림 세일러','#e0cda7','#9d7558'],['연분홍 세일러','#d8a6ad','#f7f0e6']],
 ['cardigan','가디건',['머스터드 가디건','#d4a34d','#f6dfb0'],['피스타치오 가디건','#9baa77','#e5e8ca'],['체크 가디건','#926985','#dbb9b6']],
 ['overalls','멜빵',['데님 멜빵','#627b9e','#f5d8ad'],['밤색 멜빵','#96664b','#edcf9d'],['연두 멜빵','#8da874','#f3e3ba']],
 ['bow','리본',['홍차 리본','#b88a61','#f1d6a7'],['벚꽃 리본','#dc99ad','#f8deeb'],['별빛 리본','#6f749d','#e9c977']]
 ]
 const clothes=garments.flatMap(([style,_,...options])=>options.map(([name,color,accent],i)=>({id:style+'-'+i,name,color,accent,style})))
 const KEY='guinea-shop'
 function state(){
  const src=read(KEY,{})||{}
  return {version:1,completed:[...new Set(Array.isArray(src.completed)?src.completed.filter(x=>typeof x==='string'):[])],pets:[...new Set(Array.isArray(src.pets)?src.pets.filter(id=>pets.some(p=>p.id===id)):[])],clothes:[...new Set(Array.isArray(src.clothes)?src.clothes.filter(id=>clothes.some(p=>p.id===id)):[])],pet:src.pet||'starter',outfit:src.outfit||null}
 }
 function grants(s){return {pet:Math.max(0,Math.min(pets.length,s.completed.length)-s.pets.length),outfit:Math.max(0,Math.min(clothes.length,s.completed.length*3)-s.clothes.length)}}
 function sync(){
  const s=state(),ids=new Set(s.completed)
  // Historical exhibition records are durable evidence even after archive deletion.
  for(const e of read('exhibits',[])){if(typeof e.id==='string'&&e.rows>0&&e.completedAt)ids.add(e.id)}
  for(const p of read('projects',[])){if(typeof p.id==='string'){const t=Exhibition.status(p);if(t.total>0&&t.total===t.done)ids.add(p.id)}}
  if(ids.size!==s.completed.length){s.completed=[...ids];write(KEY,s)}
  return s
 }
 function complete(p){if(!p?.id)return false;const t=Exhibition.status(p);if(!t.total||t.done!==t.total)return false;const s=state();if(s.completed.includes(p.id))return false;s.completed.push(p.id);return write(KEY,s)}
 function currentPet(){const s=state();return s.pets.includes(s.pet)?pets.find(p=>p.id===s.pet)||starter:starter}
 function currentOutfit(){const s=state();return s.clothes.includes(s.outfit)?clothes.find(p=>p.id===s.outfit)||null:null}
 function change(){window.dispatchEvent(new Event('guinea-change'))}
 function equip(kind,id){
  const s=sync(),list=kind==='pet'?pets:clothes,owned=kind==='pet'?s.pets:s.clothes,
    free=kind==='pet'?id==='starter':id===null
  if(!free&&!list.some(p=>p.id===id))return false
  if(!free&&!owned.includes(id)){if(grants(s)[kind==='pet'?'pet':'outfit']<1)return false;owned.push(id)}
  if(kind==='pet')s.pet=id;else s.outfit=id
  if(!write(KEY,s))return false
  change();return true
 }
 function character(p=starter,o=null){
  const {coat,patch,id}=p,ink='#231e22',original=id==='starter'
  const path=(d,fill='none',stroke=ink,width=1.7)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
  const dot=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
  const detail=(d,fill=patch)=>path(d,fill,'none')
  const star=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+detail('M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z','#fff7b9')+'</g>'
  const body=original?'M31 59C15 56 12 43 19 31Q24 24 31 20C24 15 32 9 42 13Q47 14 49 18C55 10 69 10 71 18Q73 23 68 24C82 29 87 42 79 53Q74 60 66 62':'M32 58C20 56 18 44 23 35Q26 27 35 24C31 13 48 10 51 20C59 13 74 18 69 29C83 38 83 53 68 58'
  const spots={
   cream:detail('M23 30Q25 24 35 24C31 14 50 9 51 20C58 13 73 18 69 29Q62 35 54 29Q49 25 44 32Q38 37 35 30Q31 27 23 30'),
   choco:[[30,32],[41,21],[60,25],[69,50],[36,67],[64,70]].map(([x,y])=>dot(x,y,3.4,patch)).join(''),
   dutch:detail('M25 31Q27 25 35 24C31 14 50 9 51 20C58 13 73 18 69 29L63 32 56 27 48 31 41 28 36 33Z')+dot(33,43,5,patch)+dot(68,44,5,patch),
   teddy:dot(41,21,4,patch)+dot(61,24,4,patch)+'<ellipse cx="50" cy="53" rx="14" ry="10" fill="#ffeaca"/>',
   abyss:detail('M49 21Q34 20 35 8Q48 7 49 21M50 21Q49 4 66 6Q64 19 50 21')+path('M49 25Q48 18 42 14M49 21L58 12','none','#426638',1.3),
   peruvian:detail('M35 24C31 14 50 9 51 20C58 13 73 18 69 29Q52 24 35 24')+path('M51 20Q53 9 66 11Q62 20 51 20Z','#89b25c')+dot(33,39,1.5,patch)+dot(30,42,1.4,patch)+dot(33,44,1.5,patch),
   silkie:detail('M27 47Q26 36 33 40Q38 32 40 45Q47 45 46 50L28 51Z','#fff')+star(65,28,.85)+star(31,35,.6),
   dalmatian:detail('M26 30Q27 25 35 24C31 14 50 9 51 20Q48 30 39 28Q36 38 27 36Z')+dot(69,48,5,patch)+dot(36,67,6,patch),
   himalaya:dot(32,44,5,patch)+dot(68,43,5,patch)+path('M44 20Q36 13 42 10Q46 8 49 13Q54 6 58 11Q61 16 50 22Z',patch,'#ac596d',1.2),
   silver:detail('M22 38Q22 25 35 24C31 14 50 9 51 20C58 13 73 18 69 29Q57 25 50 29Q30 29 22 38')+star(43,22,.85)+star(63,25,.5)+star(33,48,.8)+star(65,56,.7)
  }
  const {color:c,accent:a,style:k}=o||{}
  const trim=d=>path(d,'none',a,2)
  const clothes={
   vest:path('M28 57L37 55 50 65 61 56 72 58 71 76Q51 79 31 77Z',c)+trim('M34 58L50 70 64 58M33 74Q50 76 69 73'),
   scarf:path('M59 63L79 69 75 81 53 66Z',c)+trim('M73 69L70 77M66 67L63 73')+path('M26 55Q45 64 72 55L73 65Q50 73 27 65Z',c)+trim('M30 61Q52 67 69 60'),
   bib:path('M31 55Q49 65 68 55Q66 77 50 77Q34 77 31 55Z',c)+detail('M50 73Q37 64 47 64L50 67Q59 60 56 68Z',a),
   cape:path('M29 55Q53 62 72 55L84 76Q67 83 51 66Q37 83 17 75Z',c)+trim('M23 74Q36 77 50 63Q65 77 78 74')+dot(50,62,3,a),
   hood:path('M23 48C12 35 19 8 40 9Q53 5 68 11Q88 17 78 48L73 51Q77 26 51 28Q25 24 27 51Z',c)+path('M23 17C14 6 30 1 34 12M65 10C72 0 86 9 77 19',c)+trim('M23 40Q28 20 51 24Q76 22 78 41'),
   bonnet:path('M24 49Q13 44 21 35Q12 26 25 22Q23 10 35 13Q41 3 49 10Q58 1 65 12Q79 9 76 21Q88 24 80 34Q88 42 76 48Q76 25 50 25Q26 23 24 49Z',c)+trim('M23 40Q22 20 49 21Q78 20 78 41')+path('M25 46Q27 62 43 62M76 45Q70 64 52 62','none',c,3),
   sailor:path('M28 54L49 63 72 55 66 68 52 66 57 77 47 73 45 65 33 68Z',c)+trim('M32 58L35 64 46 63M55 63L65 64 68 58')+dot(50,64,3,a),
   cardigan:path('M28 56L37 54 49 64 61 55 72 58 73 76Q54 81 28 76Z',c)+trim('M36 57L49 66 61 58M49 66V77M33 72H41M58 72H66')+dot(53,68,1.6,a)+dot(53,74,1.6,a),
   overalls:path('M31 55H37L42 64H58L63 55H69L66 66H72V76Q54 79 29 76V66H35Z',c)+dot(39,65,2,a)+dot(61,65,2,a)+trim('M44 68H56V73L50 75 44 73Z'),
   bow:path('M62 24Q45 8 49 28L62 27Q75 39 76 17Z',c)+dot(62,25,3.8,a)
  }
  const group=(name,art,hide=false)=>'<g class="g-'+name+'"'+(hide?' style="display:none"':'')+'>'+art+'</g>'
  const legs=group('footL',path(original?'M40 82Q39 90 42 93Q45 92 45 83':'M39 78Q38 84 42 89Q44 90 45 79',coat))+
   group('footR',path(original?'M54 83Q56 92 59 92Q61 88 60 81':'M53 79Q54 88 57 90Q60 90 60 78',coat))
  const torso=path(original?'M31 50C27 60 29 77 37 82Q48 89 63 82Q73 77 67 50':'M33 52C24 58 28 73 34 78C42 85 58 85 66 79Q77 68 68 52',coat)
  const arms=group('left',path(original?'M31 62Q24 64 19 57Q16 53 14 55Q13 64 29 69':'M32 58Q21 59 14 55Q9 37 5 38Q2 39 10 59Q22 64 32 63',coat))+
   group('right',path(original?'M67 63Q75 64 80 58Q84 56 85 59Q82 68 69 69':'M68 59Q86 54 90 59Q92 65 87 74Q85 75 85 62Q80 61 68 65',coat))
  const paws=group('pawL',path(original?'M32 64Q36 70 44 67L47 65Q44 64 41 64':'M30 60Q22 67 34 71Q44 73 33 64',coat))+
   group('pawR',path(original?'M67 64Q63 70 56 68L53 65Q56 64 60 64':'M71 60Q79 68 66 71Q56 72 68 64',coat))
  const gleam=(x,y,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+
   path('M-3 2C-4-6 2-7 3-3C6 6-2 7-3 2Z',ink,ink,1)+dot(1,-2,1.6,'white')+dot(-1,2,.8,'white')+'</g>'
  const bright=group('bright',original?path('M37 36Q34 30 38 30Q42 31 40 37Q38 40 37 36Z',ink,ink,.7)+path('M61 36Q59 30 63 31Q66 32 64 38Q61 39 61 36Z',ink,ink,.7)+dot(38,32,.8,'white')+dot(62,33,.8,'white'):gleam(41,33,21)+gleam(59,33,-15))
  const eyes=group('eyes',path(original?'M34 35Q39 32 43 35M57 35Q62 31 66 35':'M35 34C36 29 42 27 44 33M54 33Q58 26 64 34','none',ink,2),true)
  const sleepy=group('sleepy',path('M36 34L43 34M56 33L64 35','none',ink,2.6),true)
  const blush=original?'':path('M29 40l-2 4M32 40l-2 4M35 40l-2 4M66 41l-1 4M69 41l-1 4M72 40l-1 4','none','#cd7771',1.15)
  const mouth=group('mouth',path(original?'M44 45Q47 49 50 48Q53 49 57 45M50 48L50 53M47 54Q50 52 53 54':'M40 46Q45 54 51 50Q54 51 59 46M50 51L50 53M45 52Q50 56 55 52M49 54Q52 62 55 53','none',ink,1.65))
  const shout=group('shout',original?path('M34 30L43 35 35 37M65 30L57 35 64 37','none',ink,2.3)+path('M45 44Q49 47 55 43Q56 53 52 58Q47 59 45 44Z',ink)+path('M47 53Q51 50 54 53','none','#fff',1.2)+path('M29 29l-4-4M32 25l-2-5M67 25l4-4','none','#ca5757',1.4):path('M34 32L42 35 35 38M64 32L56 35 64 38','none',ink,2.2)+path('M39 45Q46 52 58 44Q57 55 51 57Q44 58 39 45Z',ink)+detail('M44 53Q49 49 55 52Q52 59 44 53','#f18e87'),true)
  const startled=group('startled',original?dot(37,34,2.1,ink)+dot(64,34,2.1,ink)+path('M46 45Q50 42 54 45L50 53Z','white',ink,1.5):dot(40,32,3.4,ink)+dot(60,32,3.4,ink)+dot(41,31,1,'white')+dot(61,31,1,'white')+path('M47 48Q50 44 53 48Q54 53 50 54Q46 53 47 48Z','#ef998d',ink,1.2),true)
  const grin=group('grin',original?path('M43 45Q48 49 52 46Q55 48 58 44Q54 55 50 56Q46 56 43 45Z',ink,ink,1.5)+path('M47 53Q50 50 54 52','none','#fff',1.4):path('M42 47Q50 52 58 47Q56 57 50 57Q44 57 42 47Z',ink,ink,1.4)+detail('M46 54Q50 51 55 54Q50 59 46 54','#ee928b'),true)
  const sniff=group('sniff',path('M46 46Q50 43 54 46M50 46L50 50M47 50Q50 52 53 50','none',ink,1.5),true)
  const face=group('face',eyes+bright+sleepy+mouth+shout+startled+grin+sniff+blush)
  const hat=['hood','bonnet','bow'].includes(k)
  const head=group('head',path(body,coat)+(spots[id]||'')+path(body,'none',ink,1.6)+face+(hat?clothes[k]:''))
  const outfit=!hat&&k?'<g transform="translate(5 8) scale(.9 .94)">'+clothes[k]+'</g>':''
  const notes=group('notes',path('M11 18L8 9 17 5 20 13 M88 31L85 21Q91 22 93 26','none',ink,1.6)+[dot(9,19,2.7,ink),dot(18,14,2.6,ink),dot(86,32,2.8,ink)].join(''),true)
  const upset=group('upset',path('M12 39Q7 47 9 54M6 43L4 48M82 16L90 8M86 21L96 18','none',ink,1.6)+path('M22 15Q12 22 19 24Q24 24 22 15Z','#9ee5ff',ink,1.2),true)
  const startledMark=group('startledMark',path('M13 29Q8 23 8 18M18 25L17 16','none',ink,1.4)+path('M82 24Q78 30 82 33Q87 31 82 24Z','#d9f1ff',ink,1.1),true)
  const angerMark=group('angerMark',path('M22 14q5 2 6 7m-9 3q5-1 8-4m3-8q-1 5 3 8m0 0q5-2 8 0','none','#c14644',1.6)+path('M80 16Q84 11 88 16M84 20Q90 19 92 24','none',ink,1.2),true)
  const dozeMark=group('dozeMark',path('M73 20l6-1-5 6 7-1M84 10l7-1-5 6 6-1','none',ink,1.3),true)
  const doll=legs+torso+head+outfit+group('dance',arms,true)+group('paws',paws)
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="50" cy="90" rx="24" ry="4" fill="#432e372a"/>'+group('body',doll)+notes+upset+startledMark+angerMark+dozeMark+'</svg>'
 }
 function sprite(p,o){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(character(p,o))}
 // [speech, rock, hop, arm swing, tempo, horizontal travel, expression]
 const motions={
  starter:['꾸이!',12,6,40,1.05,3,'yell'],
  cream:['푸딩이 흔들려!',7,9,12,.58,0,'squash'],
  choco:['발이 안 닿아!',5,2,18,1.2,2,'kick'],
  dutch:['딸기 떨어져!',22,3,32,.65,6,'sway'],
  teddy:['안아 줘…',4,2,8,.4,0,'hug'],
  abyss:['싹이 빙글빙글!',9,2,18,.72,1,'spin'],
  peruvian:['데굴데굴!',15,10,25,.7,7,'roll'],
  silkie:['둥실둥실~',8,6,22,.42,7,'float'],
  dalmatian:['여기 봐!',12,5,50,1,3,'wave'],
  himalaya:['부끄러워…',4,2,8,.76,3,'hide'],
  silver:['별까지 가자!',8,7,14,.8,4,'jump']
 }
 function animate(root,p,o){
  if(typeof GuineaPrivate!=='undefined'){root.classList.remove('guinea-private-art');if(p.id==='starter'&&!o&&GuineaPrivate.ready())return GuineaPrivate.animate(root)}
  root.innerHTML=character(p,o)
  const reaction=document.createElement('img')
  reaction.className='guinea-reaction';reaction.alt='';reaction.setAttribute('aria-hidden','true');reaction.draggable=false;reaction.hidden=true
  root.append(reaction)
  // Twemoji images are stored locally: no tracking URL, external request or font dependency.
  const symbols={heart:'1f495',shine:'2728',sleep:'1f4a4',music:'1f3b6',sweat:'1f4a6',annoyed:'1f4a2'}
  let lastSymbol=''
  function emote(symbol){if(symbol===lastSymbol)return;lastSymbol=symbol;reaction.hidden=!symbol;if(symbol)reaction.src='assets/reactions/'+symbols[symbol]+'.svg';else reaction.removeAttribute('src')}
  const [speech,rock,hop,swing,speed,travel,pose]=motions[p.id]
  const parts=Object.fromEntries([...root.querySelectorAll('g[class]')].map(el=>[el.getAttribute('class').slice(2),el]))
  const {body,left,right,footL,footR}=parts
  const rotate=(el,a,x,y)=>el.setAttribute('transform','rotate('+a+' '+x+' '+y+')')
  function frame(time,held=false,reduced=false,land=0,action="walk"){
   if(reduced)time=0
   const t=time/1000,step=reduced?0:Math.sin(t*12)
   let dx=0,dy=-Math.abs(step)*2,angle=step*4,sx=1,sy=1-land*.15,l=step*10,r=step*10,kick=step*20
   let shut=false,yell=false
   if(!held&&!reduced){
    const bounce=Math.sin(t*speed*6)
    if(pose==='squash'){sx=1+bounce*.06;sy=1-bounce*.06}
    if(pose==='kick')kick=step*43
    if(pose==='sway')angle=bounce*15
    if(pose==='hug'){l=-58;r=73;shut=bounce<-.7}
    if(pose==='spin'){angle=bounce*10;sx=1-.2*Math.abs(bounce)}
    if(pose==='roll'){angle=13*step;dy-=Math.abs(bounce)*4}
    if(pose==='float'){dy-=4+4*bounce;r=-20+18*bounce;l=-r}
    if(pose==='wave')l=38+step*26
    if(pose==='hide'){shut=bounce<0;angle=10*bounce;l=20;r=-35}
    if(pose==='jump'){dy-=8*Math.max(0,bounce);r=-50;l=28}
   }
   if(held){
    const phase=reduced ? .8 : t*16*speed,s=Math.sin(phase),c=Math.cos(phase)
    angle=rock*s;dx=travel*c;dy=-3-hop*Math.abs(s);l=29+swing*c;r=-38+swing*s;kick=s*36
    yell=['yell','kick','roll','jump'].includes(pose)
    if(pose==='squash'){sx=1+c*.16;sy=1-c*.18}
    if(pose==='kick'){kick=66*s;l=52;r=-64}
    if(pose==='sway'){l=14+26*s;r=-8+26*s}
    if(pose==='hug'){l=-94+s*6;r=103+c*6;kick=3;shut=true}
    if(pose==='spin')sx=Math.cos(phase*.68)
    if(pose==='roll')angle=reduced?20:phase*30
    if(pose==='float'){l=16+c*30;r=-16-c*30;dy=-4-s*6;kick=12*s;shut=true}
    if(pose==='wave'){r=10;l=60+32*s;kick=12}
    if(pose==='hide'){l=115+s*5;r=-122-c*5;shut=true;dy=3}
    if(pose==='jump'){l=74;r=-82;dy=-11*Math.max(0,s);sy=.89+.2*Math.max(0,s);kick=s*24}
   }
   const resting=!held&&action==='idle',idlePhase=time%12000
   const doze=resting&&idlePhase>7800,sniffing=resting&&idlePhase>2100&&idlePhase<5150
   if(resting){angle=0;dy=0;kick=0;l=0;r=0;sx=1;sy=1-land*.15
    if(doze){sy*=.95+(reduced?0:Math.sin(t*2)*.012);sx*=1.03;dy=2}
    else if(sniffing){angle=reduced?0:Math.sin(t*7)*2;dy=reduced?0:Math.sin(t*6)*.65}
   }
   const dancing=!held&&action==='dance'
   if(dancing){
    const beat=reduced?1:Math.sin(t*10)
    l=beat*24;r=beat*26;kick=beat*43;sx=1+.045*beat;sy=1-.06*beat
    angle=beat*12;dy=-5*Math.abs(beat)
   }
   const flash=held&&pose==='yell'&&!reduced&&t<.13
   if(flash){sx=.88;sy=1.14;yell=false}
   const long=held||dancing
   const blink=!reduced&&!long&&time%3310>3190
   const happy=dancing||shut||held&&!yell&&!flash||(!held&&['sway','wave','float'].includes(pose))
   const sleepy=blink||land>.16||(!held&&!dancing&&pose==='hide')
   const show=(key,value)=>parts[key].style.display=value?'inline':'none'
   const surprise=held&&t<.38,cheer=dancing&&!surprise,closed=doze||sleepy,shouting=yell&&!surprise
   show('paws',!long);show('dance',long);show('notes',p.id==='starter'&&cheer);show('upset',false);show('startledMark',p.id==='starter'&&held&&!(t>2.5&&yell));show('angerMark',p.id==='starter'&&held&&t>2.5&&yell);show('dozeMark',p.id==='starter'&&doze)
   show('sleepy',!shouting&&!surprise&&closed);show('shout',shouting)
   show('startled',surprise);show('grin',cheer);show('sniff',sniffing&&!closed)
   show('mouth',!shouting&&!surprise&&!cheer&&!sniffing)
   show('bright',!shouting&&!surprise&&!happy&&!closed);show('eyes',!shouting&&!surprise&&happy&&!closed)
   const symbol=held?(surprise?'sweat':t>2.5&&yell?'annoyed':yell?'sweat':'heart'):dancing?'music':doze?'sleep':sniffing?'shine':land>.2?'heart':''
   emote(p.id==='starter'?'':symbol)
   body.setAttribute('transform','translate('+(50+dx)+' '+(53+dy+land*4)+') rotate('+angle+') scale('+sx+' '+sy+') translate(-50 -53)')
   rotate(left,l,30,60);rotate(right,r,69,61)
   rotate(footL,kick,42,80);rotate(footR,-kick,57,80)
   rotate(parts.pawL,l,30,63);rotate(parts.pawR,r,70,63)
   rotate(parts.head,-angle*.26,50,53)
   parts.face.setAttribute('transform','translate('+(reduced?0:Math.sin(t*3)*1.3)+' '+(flash?-3:0)+')')
   parts.notes.setAttribute('transform','translate(0 '+(reduced?0:Math.sin(t*9)*3)+')')
  }
  frame(0)
  return {speech,frame}
 }
 function open(tab='pet',pet=currentPet(),outfit=currentOutfit()){
  const s=sync(),g=grants(s),isPet=tab==='pet',list=isPet?pets:clothes
  const owned=isPet?s.pets:s.clothes,active=isPet?s.pet:s.outfit,credits=isPet?g.pet:g.outfit
  const choice=isPet?pet:outfit,id=choice?.id||null,free=isPet?id==='starter':!id
  const needs=!free&&!owned.includes(id),wearing=active===id,unit=isPet?'스킨':'옷'
  const action=wearing?'착용 중':needs?credits?unit+' 선택권 1장 사용':unit+' 선택권이 필요해요':unit+' 적용하기'
  show('기니 상점',`<div class="guinea-shop-hero">
  <button id="guineaStage" aria-label="기니휘기 반응 보기"><span class="guinea-speech" hidden></span><span class="guinea-art"></span></button>
  <div><p class="subtle">미리 입어 보기</p><h2>${pet.name}</h2><p>${outfit?.name||'기본 모습'}</p>
  <button class="tiny" id="dance">춤추기</button> <button class="tiny" id="react">잡아 보기</button></div></div>
  <div class="guinea-vouchers"><div><span>스킨 선택권</span><strong>${g.pet}장</strong></div><div><span>옷 선택권</span><strong>${g.outfit}장</strong></div></div>
  <p class="subtle">작품 한 점을 완성하면 스킨 1개와 옷 3벌을 고를 수 있어요. 미리 보기는 자유예요.</p>
  <div class="guinea-tabs" role="group" aria-label="수집품 종류"><button id="guineaPets" aria-pressed="${isPet}">스킨 ${s.pets.length}/${pets.length}</button><button id="guineaClothes" aria-pressed="${!isPet}">옷 ${s.clothes.length}/${clothes.length}</button></div>
  <div class="guinea-catalog">${[isPet?starter:{name:'옷 벗기기',id:null},...list].map(item=>{
   const own=owned.includes(item.id)||!item.id||item===starter,chosen=item.id===active
   return `<button data-item="${item.id||''}" class="guinea-product" aria-pressed="${id===item.id}"><img loading="lazy" src="${isPet?sprite(item,outfit):sprite(pet,item.id?item:null)}" alt=""><strong>${item.name}</strong><small>${chosen?'착용 중':own?'보유':'선택권 1장'}</small></button>`
  }).join('')}</div>
  <div class="guinea-apply"><strong>${choice?.name||'옷 벗기기'}</strong><button class="btn primary" id="equipGuinea" ${wearing||needs&&!credits?'disabled':''}>${action}</button></div>`,null,true)
  const stage=$('#guineaStage'),avatar=animate(stage.querySelector('.guinea-art'),pet,outfit)
  const bubble=stage.querySelector('.guinea-speech'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  bubble.textContent=avatar.speech
  let end=0,start=0,animation=0,previewMode='walk'
  function preview(t){
   if(!stage.isConnected||!room.open)return
   const playing=t<end,held=playing&&previewMode==='hold'
   bubble.hidden=!held
   avatar.frame(t-start,held,reduced,0,playing?previewMode:'walk')
   if(playing)animation=requestAnimationFrame(preview)
  }
  function play(mode){
   cancelAnimationFrame(animation);previewMode=mode
   start=performance.now();end=start+2200;preview(start)
  }
  stage.onclick=$('#react').onclick=()=>play('hold')
  $('#dance').onclick=()=>play('dance')
  $('#guineaPets').onclick=()=>open('pet',pet,outfit)
  $('#guineaClothes').onclick=()=>open('outfit',pet,outfit)
  $$('[data-item]').forEach(button=>button.onclick=()=>{
   const item=list.find(x=>x.id===button.dataset.item)
   open(tab,isPet?item||starter:pet,isPet?outfit:item||null)
  })
  $('#equipGuinea').onclick=()=>{
   if(equip(tab,id)){open(tab,pet,outfit);toast(unit+' 변경을 마쳤어요.')}
  }
 }
 return {pets,clothes,currentPet,currentOutfit,sprite,animate,equip,open,sync,complete,grants,state}
})()
function guineaShop(){if(typeof GUINEA_SHOP_OPEN!=='undefined'&&GUINEA_SHOP_OPEN)GuineaShop.open()}
