'use strict'
// Completion rewards are local, non-monetary, and selected by the player.
window.GuineaShop=(()=>{
 const starter={id:'starter',name:'기니휘기',coat:'#c1845d',patch:'#f0d6ae',ear:'#b47b70',nose:'#80535d',pattern:'tricolor'}
 const pets=[
 ['cream','크림 숏헤어','#ead8b5','#fff0d6','#d39b91','#a36c70','solid'],
 ['choco','초코 셀프','#79513d','#a87553','#876056','#59403c','solid'],
 ['dutch','더치','#b47d45','#f8eed8','#c49085','#83585b','band'],
 ['teddy','테디','#a68e71','#d8c09b','#ad8984','#694d49','fuzzy'],
 ['abyss','아비시니안','#925b3d','#e2b78c','#ad7967','#71463f','rosette'],
 ['peruvian','페루비안','#d3b278','#836443','#bf9182','#8f625d','long'],
 ['silkie','실키','#c5ab99','#f5e5cf','#c28e8e','#98706d','flow'],
 ['dalmatian','달마시안','#f0e5d8','#574b42','#cea39b','#885d60','spots'],
 ['himalaya','히말라얀','#e9d8c4','#78584b','#8a6863','#5b4848','points'],
 ['silver','실버 아구티','#9c9b95','#646765','#97877e','#74646a','agouti']
 ].map(([id,name,coat,patch,ear,nose,pattern])=>({id,name,coat,patch,ear,nose,pattern}))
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
 function sprite(p=starter,o=null){
  const {coat:c,patch:h,ear:e,nose:n,pattern:k}=p
  const svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 86" width="200" height="172">','<ellipse cx="51" cy="78" rx="39" ry="5" fill="#4f3d3021"/>','<g stroke="#5d493b" stroke-width="2.4" stroke-linejoin="round">','<path d="M22 66v9h11l4-10M64 65l-1 10h12l2-10" fill="'+h+'"/>','<path d="M13 54Q8 32 26 26Q43 18 60 31Q75 33 79 52Q81 70 60 72L29 72Q15 70 13 54Z" fill="'+c+'"/>']
  if(k==='tricolor'||k==='band')svg.push('<path d="M21 28Q39 18 52 31L48 70L29 71Q17 68 14 56Z" fill="'+h+'" stroke="none"/>')
  if(k==='spots')for(const [x,y,r] of [[26,36,5],[40,45,6],[31,59,4],[51,64,6],[20,52,3]])svg.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+h+'" stroke="none"/>')
  if(k==='fuzzy'||k==='rosette'||k==='agouti')for(const [x,y] of [[19,44],[29,34],[37,53],[49,37],[55,60],[26,62]])svg.push('<path d="M'+x+' '+y+'l5-4 4 4-3 5" fill="none" stroke="'+h+'" stroke-width="'+(k==='agouti'?1.5:3)+'" stroke-linecap="round"/>')
  if(k==='long'||k==='flow')svg.push('<path d="M14 42Q14 23 25 26L31 70 17 76 9 70 13 62 8 55Z" fill="'+h+'"/><path d="M28 26Q39 20 44 28L45 72 34 77 24 73Z" fill="'+c+'"/><path d="M24 35L21 65M35 33L35 69" stroke="'+h+'" opacity=".6"/>')
  const bodyOutfit=o&&['vest','cape','cardigan','overalls'].includes(o.style)
  if(bodyOutfit){const {color,accent,style}=o;svg.push('<path d="M19 40Q37 30 65 39L66 63Q53 71 24 67L18 58Z" fill="'+color+'"/><path d="M23 62Q44 67 62 61" stroke="'+accent+'" fill="none" stroke-width="3"/>')
   if(style==='vest'||style==='cardigan')svg.push('<path d="M45 39v24" stroke="'+accent+'" fill="none"/><circle cx="47" cy="47" r="1.7" fill="'+accent+'"/><circle cx="47" cy="55" r="1.7" fill="'+accent+'"/>')
   if(style==='overalls')svg.push('<path d="M29 38L37 51 48 51 58 38M31 52H55V64H31Z" stroke="'+accent+'" fill="none"/>')
   if(style==='cape')svg.push('<path d="M26 41l-4 19m8-14-2 17" stroke="'+accent+'" fill="none"/>')
  }
  svg.push('<path d="M56 27Q69 10 85 26Q96 33 94 48Q89 65 75 66Q58 65 55 51 51 38 56 27Z" fill="'+(k==='band'||k==='points'?h:c)+'"/>','<circle cx="60" cy="22" r="8" fill="'+e+'"/><circle cx="60" cy="22" r="4" fill="#e8b5ad" stroke="none"/>','<circle cx="83" cy="20" r="6" fill="'+e+'"/><ellipse cx="84" cy="48" rx="9" ry="9" fill="'+(k==='points'?h:'#f8e0c3')+'" stroke="none"/>','<ellipse cx="77" cy="34" rx="3.1" ry="4.6" fill="#362e2c" stroke="none"/><circle cx="78" cy="32" r="1.15" fill="#fff" stroke="none"/>','<path d="M91 44l6 3-6 4-3-4Z" fill="'+n+'" stroke="none"/><path d="M90 52l-3 3-3-1" stroke="'+n+'" fill="none"/>')
  if(o&&!bodyOutfit){const {color,accent,style}=o
   if(style==='scarf')svg.push('<path d="M54 51l17 5-8 7-12-3Z" fill="'+color+'"/><path d="M64 57L58 77l-7-4 5-15" fill="'+color+'"/><path d="M52 71l8 3" stroke="'+accent+'"/>')
   if(style==='bib')svg.push('<path d="M63 58l18 1-4 12H65Z" fill="'+color+'"/><path d="M65 61l4 6 5-6" stroke="'+accent+'" fill="none"/>')
   if(style==='hood'||style==='bonnet')svg.push('<path d="M54 39Q49 20 63 13Q85 3 94 25L93 33Q78 19 65 28L59 41Z" fill="'+color+'"/><path d="M55 34Q66 23 94 31" stroke="'+accent+'" fill="none" stroke-width="3"/>',style==='hood'?'<circle cx="59" cy="13" r="5" fill="'+color+'"/><circle cx="82" cy="10" r="5" fill="'+color+'"/>':'<path d="M60 38l5 15" stroke="'+accent+'"/>')
   if(style==='sailor')svg.push('<path d="M54 50l12 7-8 10-9-13 2-4 13 10 11-4-6 12-7-1" fill="'+color+'"/><path d="M52 53l6 10m8 2 6-6" stroke="'+accent+'" fill="none"/>')
   if(style==='bow')svg.push('<path d="M66 20l-8-8-3 10 11 2 8-7 4 10-10-3Z" fill="'+color+'"/><circle cx="66" cy="22" r="3" fill="'+accent+'"/>')
  }
  svg.push('</g></svg>');return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.join(''))
 }
 let tab='pet'
 function open(selected=tab){
  tab=selected;const s=sync(),g=grants(s),pet=currentPet(),outfit=currentOutfit(),isPet=tab==='pet',
  list=isPet?pets:clothes,owned=isPet?s.pets:s.clothes,active=isPet?s.pet:s.outfit,credits=isPet?g.pet:g.outfit
  show('기니 상점',`<div class="guinea-shop-hero"><div><p class="subtle">나의 친구</p><h2>${escapeHtml(pet.name)}</h2><p>${escapeHtml(outfit?.name||'기본 모습')}</p><div class="guinea-count">완성 작품 ${s.completed.length}점</div></div><img src="${sprite(pet,outfit)}" alt="${escapeHtml(pet.name)}의 현재 옷"></div>
  <div class="guinea-vouchers"><div><span>기니 선택권</span><strong>${g.pet}장</strong></div><div><span>옷 선택권</span><strong>${g.outfit}장</strong></div></div>
  <p class="subtle">작품 한 점을 완성할 때마다 기니 1종과 옷 3벌을 고를 수 있어요. 이미 얻은 것은 자유롭게 골라 입힐 수 있습니다.</p>
  <div class="guinea-tabs" role="group" aria-label="수집품 종류"><button id="guineaPets" aria-pressed="${isPet}">기니 ${s.pets.length}/10</button><button id="guineaClothes" aria-pressed="${!isPet}">옷 ${s.clothes.length}/30</button></div>
  <button class="btn guinea-default" id="guineaReset">${isPet?'기본 기니휘기':'옷 벗기기'}</button>
  <div class="guinea-catalog">${list.map(o=>{const own=owned.includes(o.id),chosen=o.id===active;return `<button data-item="${o.id}" class="guinea-product ${chosen?'equipped':''}" ${!own&&!credits?'disabled':''}><img loading="lazy" src="${isPet?sprite(o,null):sprite(pet,o)}" alt=""><strong>${escapeHtml(o.name)}</strong><small>${chosen?'착용 중':own?'보유 · 선택':credits?'선택권 1장':'잠김'}</small></button>`}).join('')}</div>`,null,true)
  $('#guineaPets').onclick=()=>open('pet');$('#guineaClothes').onclick=()=>open('outfit')
  $('#guineaReset').onclick=()=>{if(equip(tab,isPet?'starter':null))open(tab)}
  $$('[data-item]').forEach(b=>b.onclick=()=>{if(equip(tab,b.dataset.item))open(tab)})
 }
 return {pets,clothes,currentPet,currentOutfit,sprite,equip,open,sync,complete,grants,state}
})()
function guineaShop(){if(typeof GUINEA_SHOP_OPEN!=='undefined'&&GUINEA_SHOP_OPEN)GuineaShop.open()}
