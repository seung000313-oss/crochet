'use strict'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const room=$('#room'),view=$('#view')
function btn(id,title,cls=''){return '<button class="btn '+cls+'" id="'+id+'">'+title+'</button>'}
function number(id,title,v,min=1,max=100,step=1){return '<label>'+title+'<input required type="number" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>'}
function field(id,title,v){return '<label>'+title+'<input required maxlength="48" id="'+id+'" value="'+escapeHtml(v)+'"></label>'}
function show(title,html,back=null,compact=false){
 room.onpaste=view.onpaste=null
 window.onbeforeprint=window.onafterprint=null
 $('#roomtitle').textContent=title;room.classList.toggle('compact',compact)
 $('#back').hidden=!back;$('#back').onclick=back
 view.innerHTML=html;view.scrollTop=room.scrollTop=0
 if(!room.open)room.showModal()
 $('#close').focus({preventScroll:true})
}
let timer
function toast(s){
 const t=$('#notice');(room.open?room:document.body).append(t);t.textContent=s
 clearTimeout(timer);timer=setTimeout(()=>t.textContent='',2700)
}
function read(key,def){try{return JSON.parse(localStorage.getItem('hanko-'+key))??def}catch{return def}}
function write(key,v){try{localStorage.setItem('hanko-'+key,JSON.stringify(v));return true}catch{toast('브라우저 저장 공간을 확인해 주세요.');return false}}
function askName(title,commit,rename=false){
 const modal=$('#nameDialog'),input=$('#projectName'),error=$('#nameWarning')
 $('#nameHeading').textContent=rename?'도안 이름 변경':'보관소에 저장'
 $('#confirmName').textContent=rename?'변경':'저장'
 input.value=title;error.textContent=''
 $('#cancelName').onclick=()=>modal.close()
 $('#nameForm').onsubmit=e=>{
  e.preventDefault()
  const value=input.value.trim()
  if(!value){error.textContent='도안 이름을 입력해 주세요.';input.focus();return}
  if(!commit(value)){error.textContent='저장할 수 없어요. 브라우저 저장 공간을 확인해 주세요.';return}
  modal.close()
  if($('#notice').textContent!=='뜨개 전시실에 작품이 추가되었습니다')toast(rename?'이름을 변경했습니다.':'도안과 진도를 저장했습니다.')
 }
 modal.showModal();input.select()
}
function saveProject(project,item){
 const records=read('projects',[])
 const id=project.id??(crypto.randomUUID?.()||Date.now().toString(36)),date=new Date().toLocaleString('ko-KR')
 if(!write('projects',[{...item,id,date},...records.filter(r=>r.id!==id)]))return false
 Object.assign(project,{id,date,title:item.title})
 GuineaShop.complete({...item,id,date})
 Exhibition.sync({...item,id,date},{notify:true})
 return true
}
const defaults={stitches:25,rows:22,yarn:'',hook:''}
let draft=null,pic=null,sel=0
const GUINEA_SHOP_OPEN=true
const openPlace=[studio,gauge,checker,library,archive,exhibition,guineaShop]
places.forEach(([name,desc,x,y,color],i)=>{
 if([1,2,3].includes(i)){
  const tool=document.createElement('button')
  tool.textContent=name;tool.onclick=()=>{openPlace[i]()}
  $('#tools').append(tool);return
 }
 let a=document.createElement('button'),b=document.createElement('button')
 a.dataset.place=b.dataset.place=i
 a.className='spot';a.style.left=x/544*100+'%';a.style.top=y/392*100+'%';a.textContent=name
 b.className='menu';b.innerHTML='<canvas width="24" height="24" aria-hidden="true" id="icon'+i+'" style="background:'+color+'"></canvas><span><strong>'+name+'</strong><small>'+desc+'</small></span>'
 for(let el of [a,b]){
  el.onclick=openPlace[i]
  for(let ev of ['mouseenter','focus','mouseleave','blur'])el.addEventListener(ev,()=>[a,b].forEach(t=>t.classList.toggle('on',['mouseenter','focus'].includes(ev))))
 }
 $('#spots').append(a);$('#buildings').append(b)
})
drawTownIcons()
startGuineaStreet()
setTimeout(()=>{Exhibition.restore();GuineaShop.sync()},0)
$('#close').onclick=()=>room.close()
$('#help').onclick=help
function studio(){
 show('도안 공방',`${workTabs('photo')}<h2>완성품 사진으로 도안 만들기</h2>
 <p class="gap">한 작품을 정면에서 찍은 사진을 골라 주세요. 배경과 실 색의 차이가 클수록 윤곽이 잘 잡혀요.</p>
 <input id="file" type="file" accept="image/png,image/jpeg,image/webp,image/avif" hidden style="display:none">
 <button class="drop" id="drop"><b>＋</b>사진 선택 또는 끌어놓기<small>JPG · PNG · WebP · AVIF · 최대 25MB</small></button>
 <p id="error" role="alert"></p>
 <div class="note">사진은 이 브라우저에서만 처리해요. 사진 윤곽을 자동으로 읽고 기본 크기와 게이지로 짧은뜨기 입체 도안을 추정합니다.</div>
 <div class="actions">${draft?btn('resume','작업 이어가기','primary'):''}</div>`,null,true)
 bindTabs()
 const drop=$('#drop'),file=$('#file')
 drop.onclick=()=>file.click();file.onchange=()=>loadFile(file.files[0])
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('active')}
 drop.ondragleave=()=>drop.classList.remove('active')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('active');loadFile(e.dataTransfer.files[0])}
 if(draft)$('#resume').onclick=edit
}
async function loadFile(file,fromObject=false){
 const error=$('#error')
 if(!file)return
 if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)||file.size>25*1024**2){error.textContent='25MB 이하의 JPG, PNG, WebP, AVIF 사진을 골라 주세요.';return}
 error.textContent='사진 윤곽을 찾고 있어요…'
 try{
  let img=await createImageBitmap(file)
  if(!room.open||!error.isConnected){img.close();return}
  let scale=Math.min(1,480/Math.max(img.width,img.height))
  let canvas=document.createElement('canvas'),w=canvas.width=Math.round(img.width*scale),h=canvas.height=Math.round(img.height*scale)
  if(Math.min(w,h)<16){img.close();throw Error()}
  let ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,w,h);img.close()
  const data=ctx.getImageData(0,0,w,h)
  pic={canvas,data,fromObject};draft={...read('gauge',defaults),title:file.name.replace(/\.[^.]+$/,'').slice(0,48),height:12,parts:[],threshold:32,done:{}}
  analyze();edit()
 }catch{error.textContent='읽을 수 없는 사진입니다. 다른 사진을 선택해 주세요.'}
}
const round1=v=>Math.round(v*10)/10
function newPart(box,name){
 const {color,profile}=measure(pic.data,pic.seg,box)
 const ratio=draft.height/pic.seg.box.h
 return {name,box,width:limit(round1(box.w*ratio),.5,60),height:limit(round1(box.h*ratio),.5,60),depth:100,color,profile,shape:pic.seg.ok&&Math.max(...profile)>.4?'photo':'ball',qty:1,open:false}
}
function analyze(){
 pic.seg=segment(pic.data,draft.threshold)
 const boxes=detectParts(pic.data,pic.seg)
 draft.parts=boxes.map((box,i)=>newPart(box,i?'머리':'몸통'));sel=0
}
function renderPhoto(temp){
 const canvas=$('#photo'),ctx=canvas.getContext('2d')
 canvas.width=pic.data.width;canvas.height=pic.data.height;ctx.drawImage(pic.adjusted||pic.canvas,0,0)
 const s=Math.max(1,canvas.width/210)
 if(pic.seg.ok){
  ctx.fillStyle='#38ffff'
  for(let p=0;p<pic.seg.mask.length;p++){
   let m=pic.seg.mask,w=canvas.width
   if(m[p]&&(!m[p+1]||!m[p-1]||!m[p+w]||!m[p-w]))ctx.fillRect(p%w,Math.floor(p/w),1,1)
  }
 }
 const draw=(b,i)=>{
  ctx.strokeStyle='#142547';ctx.lineWidth=s*2.3;ctx.strokeRect(b.x,b.y,b.w,b.h)
  ctx.lineWidth=s;ctx.strokeStyle=i===sel?'#ffea41':'#fff';ctx.strokeRect(b.x,b.y,b.w,b.h)
  ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(b.x,b.y,13*s,13*s);ctx.fillStyle='#161838';ctx.font='bold '+10*s+'px sans-serif';ctx.fillText(i+1,b.x+3*s,b.y+10*s)
 }
 draft.parts.forEach((p,i)=>{if(i!==sel)draw(p.box,i)})
 draw(temp||draft.parts[sel].box,sel)
}
function bindPhoto(){
 renderPhoto()
 function choose(box){
  const old=draft.parts[sel],p=newPart(box,old.name)
  draft.parts[sel]={...p,open:old.open,qty:old.qty,depth:old.depth};changed();edit()
 }
 bindFrame($('#photo'),renderPhoto,choose)
 $('#wholePhoto').onclick=()=>choose({x:0,y:0,w:pic.data.width,h:pic.data.height})
 photoTools.bind(pic,()=>{
  const src=pic.adjusted||pic.canvas
  pic.data=src.getContext('2d').getImageData(0,0,src.width,src.height)
  pic.seg=segment(pic.data,draft.threshold)
  for(const part of draft.parts){
   const {profile}=measure(pic.data,pic.seg,part.box)
   if(part.shape==='photo'&&profile.some((v,i)=>v!==part.profile[i]))changed()
   part.profile=profile
  }
  $('#segWarning').hidden=pic.seg.ok
  renderPhoto()
  $('#editor').dispatchEvent(new Event('input'))
 },true)
 $('#threshold').oninput=e=>{
  const seg=segment(pic.data,+e.target.value);pic.seg=seg
  renderPhoto()
 }
 $('#threshold').onchange=e=>{
  draft.threshold=+e.target.value
  if(draft.parts.length===1&&draft.parts[0].name==='몸통')analyze()
  else draft.parts.forEach(p=>Object.assign(p,measure(pic.data,pic.seg,p.box)))
  changed();edit()
 }
 $('#recalc').onclick=()=>{if(confirm('선택한 부위를 지우고 사진 전체에서 다시 찾을까요?')){analyze();changed();edit()}}
}
function changed(){draft.done={};delete draft.id}
function presets(id,title,values,current,custom='직접 조정'){return '<label>'+title+'<select id="'+id+'">'+values.map(([v,t])=>'<option value="'+escapeHtml(v)+'" '+(String(v)===String(current)?'selected':'')+'>'+escapeHtml(t)+'</option>').join('')+'<option value="custom" '+(!values.some(([v])=>String(v)===String(current))?'selected':'')+'>'+custom+'</option></select></label>'}
function edit(){
 const a=draft,p=a.parts[sel]
 show('도안 공방',`<form id="editor"><div class="split">
 <section>${pic?`<div class="photoarea dragFrame"><canvas id="photo" aria-label="사진에서 현재 부위를 드래그해 선택"></canvas></div>
 <div class="pickHint"><span>여백부터 드래그해 부위를 고르세요.</span><button type="button" class="tiny" id="wholePhoto">전체 선택</button></div>
 ${photoTools.controls(true)}
 <div class="row"><label style="flex:1">배경 제거 강도<input type="range" id="threshold" min="4" max="100" value="${a.threshold}"></label><button type="button" class="tiny" id="recalc">부위 다시 찾기</button></div>
 <div class="warn" id="segWarning" ${pic.seg.ok?'hidden':''}>배경 구분이 어려워요. 사진 위에서 부위를 선택한 뒤 모양과 치수를 확인하세요.</div>`:'<div class="note">보관소에는 사진을 제외한 윤곽과 치수만 저장됩니다.</div>'}
 <div class="quick-fields">${presets('sizePreset','작품 크기',[['8','작은 소품 · 8cm'],['12','기본 · 12cm'],['18','인형 · 18cm'],['25','큰 인형 · 25cm']],a.height)}${presets('gaugePreset','게이지',[['current','현재 값 · '+a.stitches+'코 × '+a.rows+'단'],['sample','예시 · 25코 × 22단']],'current')}</div>
 <details class="advanced-inputs" id="sizeDetails"><summary>이름 · 실제 치수 · 게이지 수정</summary>
 ${field('title','도안 이름',a.title)}
 <div class="fields">${number('height','높이 (cm)',a.height,1,60,.1)}${number('stitches','10cm 코 수',a.stitches,5,60,.1)}${number('rows','10cm 단 수',a.rows,5,60,.1)}</div>
 <p class="subtle">완성 높이를 바꾸면 모든 부위가 비례해서 바뀝니다. 기본 게이지 25코 × 22단은 알파카 예시 값입니다.</p></details>
 </section><section>
 <div class="row"><h3>부위별 설정</h3><div class="space"></div><button type="button" class="tiny" id="add">＋ 부위 추가</button></div>
 <div class="chips">${a.parts.map((q,i)=>`<button type="button" data-index="${i}" class="${sel===i?'sel':''}">${i+1} ${escapeHtml(q.name)}</button>`).join('')}</div>
 <div class="quick-fields">${presets('partPreset','부위 선택',[['몸통','몸통'],['머리','머리'],['귀','귀 한 쌍'],['팔','팔 한 쌍'],['다리','다리 한 쌍'],['꼬리','꼬리']],p.name)}</div>
 <details class="advanced-inputs" id="partDetails"><summary>부위 치수 · 색 · 수량 수정</summary><div class="fields two">${field('name','부위 이름',p.name)}<label>모양<select id="shape">${Object.entries({photo:'사진 윤곽',ball:'둥근 타원',tube:'원통',cone:'뾰족한 원뿔'}).map(([v,s])=>`<option value="${v}" ${v===p.shape?'selected':''}>${s}</option>`).join('')}</select></label></div>
 <div class="fields">${number('width','가로 (cm)',p.width,.5,60,.1)}${number('length','세로 (cm)',p.height,.5,60,.1)}${number('depth','두께 (%)',p.depth,15,150)}</div>
 <div class="fields">${number('qty','수량',p.qty,1,20)}<label>실 색<input type="color" id="color" value="${p.color}"></label><label>끝처리<select id="open"><option value="0">조이기</option><option value="1" ${p.open?'selected':''}>열어두기</option></select></label></div></details>
 <div class="preview"><canvas id="model" width="240" height="210"></canvas><div><strong id="summary"></strong><p class="subtle">단별 둘레 예상도 · 두께 100%는 가로와 깊이가 같은 원형 단면입니다.</p></div></div>
 ${a.parts.length>1?'<button class="tiny danger" type="button" id="remove">현재 부위 삭제</button>':''}
 </section></div>
 <div class="warn">사진의 앞면만 보고 추정한 치수입니다. 겹친 팔다리와 귀는 각각 범위를 지정하고 수량을 맞춰 주세요.</div>
 <div class="actions sticky"><button type="button" class="btn" id="replace">다른 사진</button><button class="btn primary">입체 도안 만들기 →</button></div></form>`,pic?.fromObject?objectStudio:studio)
 if(pic)bindPhoto()
 const update=()=>{
  if(!$('#editor').checkValidity())return false
  const before=JSON.stringify([p,a.height,a.stitches,a.rows])
  const old=a.height
  for(const key of ['height','stitches','rows'])a[key]=+$('#'+key).value
  a.title=$('#title').value.trim()||'나의 도안'
  if(old!==a.height){
   for(let q of a.parts)for(let k of ['height','width'])q[k]=limit(round1(q[k]*a.height/old),.5,60)
   $('#length').value=p.height;$('#width').value=p.width
  }
  p.name=$('#name').value.trim()||'부위';p.color=$('#color').value;p.shape=$('#shape').value;p.open=$('#open').value==='1'
  for(let key of ['width','depth','qty'])p[key]=+$('#'+key).value
  p.height=+$('#length').value
  if(JSON.stringify([p,a.height,a.stitches,a.rows])!==before)changed()
  $('.chips .sel').textContent=(sel+1)+' '+p.name
  const rs=rounds(p,a);model($('#model'),p,rs,a)
  $('#summary').textContent=rs.length+'단 · 최대 '+Math.max(...rs.map(r=>r.total))+'코'
  return true
 }
 $('#editor').oninput=e=>{if(!['threshold','height'].includes(e.target.id))update()}
 $('#height').onchange=update;update()
 $('#sizePreset').onchange=e=>{if(e.target.value==='custom')$('#sizeDetails').open=true;else{$('#height').value=e.target.value;update()}}
 $('#gaugePreset').onchange=e=>{if(e.target.value==='custom')$('#sizeDetails').open=true;else if(e.target.value==='sample'){$('#stitches').value=25;$('#rows').value=22;update();e.target.options[0].textContent='현재 값 · 25코 × 22단'}}
 $('#partPreset').onchange=e=>{let name=e.target.value;if(name==='custom')return $('#partDetails').open=true;$('#name').value=name;$('#qty').value=['귀','팔','다리'].includes(name)?2:1;$('#open').value=['귀','팔','다리','꼬리'].includes(name)?'1':'0';if(['팔','다리','꼬리'].includes(name))$('#shape').value='tube';update()}
 $('#editor').addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true},true)
 $('#editor').onsubmit=e=>{e.preventDefault();if(update())result(a,edit)}
 $('#replace').onclick=pic?.fromObject?objectStudio:studio
 $$('[data-index]').forEach(b=>b.onclick=()=>{if($('#editor').reportValidity()&&update()){sel=+b.dataset.index;edit()}})
 $('#add').onclick=()=>{
  if(!$('#editor').reportValidity()||!update())return
  if(a.parts.length>=16)return toast('한 작품에 부위 16개까지 추가할 수 있어요.')
  let q=structuredClone(p);q.name='부위 '+(a.parts.length+1);q.qty=1
  a.parts.push(q);sel=a.parts.length-1;changed();edit()
  toast(pic?'사진에서 새 부위를 드래그해 주세요.':'새 부위의 치수를 입력해 주세요.')
 }
 if($('#remove'))$('#remove').onclick=()=>{a.parts.splice(sel,1);sel=0;changed();edit()}
}
function model(canvas,p,rs,a){
 const ctx=canvas.getContext('2d'),max=Math.max(...rs.map(r=>r.total)),h=rs.length
 ctx.clearRect(0,0,240,210)
 const unit=Math.min(195/max,170/h*a.rows/(Math.PI*a.stitches)),dy=Math.min(170/h,unit*Math.PI*a.stitches/a.rows)
 rs.forEach((r,i)=>{
  let y=102+(h/2-i)*dy,w=r.total*unit*.5
  let g=ctx.createLinearGradient(120-w,0,120+w,0)
  ctx.fillStyle=p.color;ctx.beginPath();ctx.ellipse(120,y,w,Math.min(11,w*.2)+dy*.48,0,0,Math.PI*2);ctx.fill()
  g.addColorStop(0,'#24193380');g.addColorStop(.33,'#ffffff42');g.addColorStop(.8,'#36263320');g.addColorStop(1,'#140c2877')
  ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#201a3555';ctx.stroke()
 })
}
function result(a,back){
 const all=a.parts.map(p=>rounds(p,a))
 let count=0,lines=[a.title,'완성 높이 목표 '+a.height+'cm · 10cm당 '+a.stitches+'코 '+a.rows+'단 · '+(a.yarn||'실 미지정')+' / '+(a.hook||'바늘 미지정'),'정면 윤곽 기반 추정 도안. 수치 검산만 완료. 실물 테스트 필요.',
 'X 짧은뜨기 · V 같은 코에 짧은뜨기 2개 · A 짧은뜨기 2코 모아뜨기. 숫자는 횟수.',
 '아래에서 위로 나선형으로 뜹니다. 기둥코와 빼뜨기 없이 첫 코에 표시링을 걸고 단마다 옮기세요.']
 let contents=a.parts.map((p,i)=>{
  let rs=all[i],head=(i+1)+'. '+p.name+' × '+p.qty+'개',size='가로 '+p.width+' × 세로 '+p.height+'cm · 두께 '+p.depth+'% · '+p.color
  let end=p.open?'마지막 코에서 실을 길게 남겨 빼고 열린 가장자리를 맞댄 뒤 꿰매세요.':'끝에서 2~3단 전에 솜을 채우세요. 마지막 6코의 앞고리에 실을 통과시켜 오므리고 실을 정리하세요.'
  count+=rs.reduce((s,r)=>s+r.total,0)*p.qty
  lines.push('',head,size,...rs.map(r=>r.i+'단   '+r.text+'   ['+r.total+'코]'),end)
  return `<section class="work"><div class="preview"><canvas id="mesh${i}" width="240" height="210"></canvas>
  <div><h3>${escapeHtml(head)}</h3><p><span class="swatch" style="background:${p.color}"></span>${size}</p><p>${rs.length}단 · 최대 ${Math.max(...rs.map(r=>r.total))}코</p></div></div>
  ${rs.length<5||rs.every(r=>r.total===6)?'<div class="warn">이 치수는 코 수가 적어 형태 표현이 제한됩니다. 크기나 게이지를 확인하세요.</div>':''}
  <details class="symbols" data-part="${i}"><summary>단별 기호표 펼치기</summary><p class="subtle">아래에서 위로, 각 단은 오른쪽부터 읽습니다. × 짧은뜨기 · ∨ 늘림 · ∧ 줄임 · 첫 단은 매직링</p><div class="scroll"></div></details>
  ${p.qty>1?'<div class="chips noprint">'+Array.from({length:p.qty},(_,j)=>'<button data-piece="'+j+'" class="'+(j===0?'sel':'')+'">'+(j+1)+'번째</button>').join('')+'</div>':''}
  <table class="chart"><thead><tr><th>단</th><th>뜨는 순서</th><th>증감</th><th>완성</th></tr></thead><tbody>${rs.map(r=>{
   const id=i+'-'+r.i,done=a.done[id]
   return `<tr class="${done?'done':''}"><td><label><input type="checkbox" data-row="${id}" ${done?'checked':''} aria-label="${i+1}번 부위 ${r.i}단 완료">${r.i}</label></td><td>${r.text}</td><td>${r.i===1?'시작':r.delta>0?'+'+r.delta:r.delta||'–'}</td><td>${r.total}코</td></tr>`
  }).join('')}</tbody></table><p class="note">${end}</p></section>`
 }).join('')
 const assembly=a.parts.length>1?'각 부위에 솜을 적당히 채우고 사진을 보며 몸통에 시침핀으로 고정하세요. 좌우 위치를 확인한 뒤 같은 색 실로 감침질하세요.':'실 끝은 편물 안으로 숨기세요. 사진의 무늬와 작은 장식은 별도로 수놓으세요.'
 lines.push('',assembly)
 show('완성품 사진 · 추정 도안',`<div class="row"><h2>${escapeHtml(a.title)}</h2><div class="space"></div>${btn('modify','치수 수정')}${btn('store','보관소에 저장','primary')}</div>
 <p class="gap">${escapeHtml(lines[1])}</p>
 <div class="good">단별 코 수 검산 완료 · 부위 ${a.parts.length}종 · 총 ${count.toLocaleString()}코 <div class="noprint progress-line" id="progress"><progress max="100"></progress><small></small></div></div>
 <div class="warn">사진에서 보이지 않는 뒷면은 앞면과 대칭으로 가정했습니다. 부위별 단색 도안이며, 실물 치수·배색·봉제 위치는 시험뜨기로 확인하세요.</div>
 <p>${lines[3]}<br>${lines[4]}</p>
 <div class="actions">${btn('export','텍스트 내려받기')}${printControls()}</div>
 ${contents}<h3>조립과 마무리</h3><p>${assembly}</p>
 <div class="actions">${btn('up','맨 위로')}${btn('saveBottom','진도 저장','primary')}</div>`,back)
 a.parts.forEach((p,i)=>model($('#mesh'+i),p,all[i],a))
 $$('.symbols').forEach(d=>d.ontoggle=()=>{
  const area=d.querySelector('.scroll,.gridArea')
  if(!d.open||area.hasChildNodes())return
  area.className='gridArea fit'
  area.innerHTML=stitchGrid(all[d.dataset.part])
  const toggle=document.createElement('button')
  toggle.className='tiny';toggle.textContent='격자 크게 보기'
  toggle.onclick=()=>{
   toggle.textContent=area.classList.toggle('fit')?'격자 크게 보기':'격자 한눈에 보기'
   ChartZoom.fit(area,!area.classList.contains('fit'))
  }
  area.before(toggle)
  ChartZoom.attach(area)
 })
 const totalRows=all.reduce((n,rs,i)=>n+rs.length*a.parts[i].qty,0)
 const keys=all.flatMap((rs,i)=>Array.from({length:a.parts[i].qty},(_,j)=>rs.map(r=>i+'-'+r.i+(j?':'+j:''))).flat());const progress=()=>{const t=Exhibition.status(a,{keys});$('#progress progress').value=t.percent;$('#progress small').textContent='완료 '+t.done+'/'+t.total+'단 · '+t.percent+'%'+(t.percent>=90?' · 전시 준비 대상':'')}
 $$('[data-piece]').forEach(el=>el.onclick=()=>{
  const work=el.closest('.work')
  work.querySelectorAll('[data-piece]').forEach(b=>b.classList.toggle('sel',el===b))
  work.querySelectorAll('[data-row]').forEach(box=>{
   const id=box.dataset.row.split(':')[0]
   box.dataset.row=id+(+el.dataset.piece?':'+el.dataset.piece:'')
   box.checked=!!a.done[box.dataset.row]
   box.closest('tr').classList.toggle('done',box.checked)
  })
 })
 progress()
 $$('[data-row]').forEach(el=>el.onchange=()=>{
  a.done[el.dataset.row]=el.checked;el.closest('tr').classList.toggle('done',el.checked);progress()
  save(a.title)
 })
 function save(title){
  if(!saveProject(a,{...a,title}))return false
  $('#view h2').textContent=lines[0]=title
  return true
 }
 $('#store').onclick=$('#saveBottom').onclick=()=>askName(a.title,save)
 $('#up').onclick=()=>view.scrollTop=0
 setupSheetPrinting(()=>a.title,all.map((rows,i)=>({rows,name:a.parts[i].name+' × '+a.parts[i].qty+'개',legend:'× 짧은뜨기　∨ 늘림　∧ 줄임　첫 단은 매직링'})))
 $('#export').onclick=()=>download(a.title+'.txt',lines.join('\r\n'))
 $('#modify').onclick=()=>{if(a!==draft){draft=a;pic=null;sel=0}edit()}
}
function download(name,text){
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}))
 link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
function archive(){
 const records=read('projects',[])
 show('도안 보관소',`<h2>내 도안 ${records.length}개</h2>
 <p class="gap">이 브라우저에 저장한 도안과 진도입니다. 원본 사진은 저장하지 않아요.</p>
 ${records.map((r,i)=>`<div class="saved row"><strong>${escapeHtml(r.title)}<br><span class="subtle">${escapeHtml(r.date)} · ${r.parts.length}종</span></strong>${btn('load'+i,'열기')}${btn('rename'+i,'이름 변경')}${btn('delete'+i,'삭제','danger')}</div>`).join('')}
 <div class="actions">${btn('new','도안 공방으로','primary')}</div>
 ${sharedPatterns.length?`<h3 class="gap">마을 도안 ${sharedPatterns.length}개</h3>
 <p class="subtle">열어서 내 보관소에 저장하면 개인 진도를 기록할 수 있어요.</p>
 ${sharedPatterns.map((r,i)=>`<div class="saved row"><strong>${escapeHtml(r.title)}</strong>${btn('shared'+i,'도안 열기')}</div>`).join('')}`:''}`,null,true)
 $('#new').onclick=studio
 sharedPatterns.forEach((pattern,i)=>$('#shared'+i).onclick=()=>{
  openConverted({...pattern,original:pattern.source,converted:true,done:{}})
 })
 records.forEach((r,i)=>{
  $('#load'+i).onclick=()=>r.converted?openConverted(r):result(r,archive)
  $('#rename'+i).onclick=()=>askName(r.title,title=>{
   const list=read('projects',[]),item=list.find(project=>project.id===r.id)
   if(!item)return false
   item.title=title
   if(!write('projects',list))return false
   Exhibition.rename(r.id,title)
   for(const current of [draft,...Object.values(drafts)])if(current?.id===r.id)current.title=title
   archive()
   return true
  },true)
  $('#delete'+i).onclick=()=>{if(confirm('이 도안을 보관소에서 삭제할까요?')){
   if(write('projects',records.filter(a=>a.id!==r.id))){if(draft?.id===r.id)delete draft.id;archive()}
  }}
 })
}
function gauge(){
 const g=read('gauge',defaults)
 show('실 가게',`<h2>게이지 계산기</h2><p class="gap">같은 실과 바늘로 짧은뜨기를 해 보세요. 편물 가운데에서 가로와 세로를 재고 코 수와 단 수를 세어 주세요.</p>
 <form id="gauge"><div class="quick-fields">${presets('yarnPreset','실 종류',[['','미지정'],['면사','면사'],['울','울'],['아크릴','아크릴'],['부클레','부클레'],['혼방','혼방']],g.yarn)}${presets('hookPreset','바늘',[['','미지정'],['2.0mm','2.0mm'],['2.5mm','2.5mm'],['3.0mm','3.0mm'],['3.5mm','3.5mm'],['4.0mm','4.0mm'],['5.0mm','5.0mm']],g.hook)}
 </div><details class="advanced-inputs" id="gaugeDetails"><summary>실 이름 / 바늘 직접 입력</summary><div class="fields two">${field('yarn','실 이름 (선택)',g.yarn)}${field('hook','바늘 호수 (선택)',g.hook)}</div></details>
 <div class="quick-fields">${presets('swatch','시험뜨기 측정 크기',[['10','10 × 10cm'],['5','5 × 5cm'],['15','15 × 15cm']],'10')}</div><details class="advanced-inputs" id="swatchDetails"><summary>측정 크기 직접 조정</summary><div class="fields two">
 ${number('sw','가로 (cm)',10,1,100,.1)}${number('sh','세로 (cm)',10,1,100,.1)}</div></details>
 <div class="fields two">${number('sx','가로 코 수',g.stitches,1,500,.1)}${number('sy','세로 단 수',g.rows,1,500,.1)}</div>
 <div id="answer" class="note"></div><button class="btn primary">새 도안의 기본값으로 저장</button></form>`,null,true)
 $('#yarn').required=$('#hook').required=false
 function calculate(){
  let stitches=round1(10*$('#sx').value/$('#sw').value),rows=round1(10*$('#sy').value/$('#sh').value)
  const ok=[stitches,rows].every(n=>n>=5&&n<=60)
  $('#answer').textContent=ok?'10 × 10cm 기준 '+stitches+'코 × '+rows+'단':'10cm당 5~60코, 5~60단 범위를 지원합니다.'
  return ok?{stitches,rows,yarn:$('#yarn').value,hook:$('#hook').value}:null
 }
 calculate();$('#gauge').oninput=calculate
 for(const key of ['yarn','hook'])$('#'+key+'Preset').onchange=e=>{if(e.target.value==='custom'){$('#gaugeDetails').open=true;$('#'+key).focus()}else{$('#'+key).value=e.target.value;calculate()}}
 $('#swatch').onchange=e=>{if(e.target.value==='custom')$('#swatchDetails').open=true;else{$('#sw').value=$('#sh').value=e.target.value;calculate()}}

 $('#gauge').onsubmit=e=>{e.preventDefault();let v=calculate();if(v&&write('gauge',v)){studio();toast('다음 사진부터 적용합니다.')}}
}
function checker(){
 show('자동 검산',`<h2>코 수 자동 확인</h2><p class="gap">도안 공방에서는 각 단을 자동으로 검산합니다. 여기서는 뜨는 중인 한 단을 빠르게 확인할 수 있어요.</p>
 <form id="check"><div class="quick-fields">${presets('formulaPreset','뜨는 방식',[['(2X V) × 6','늘림 · 18 → 24코'],['(2X A) × 6','줄임 · 24 → 18코'],['24X','그대로 · 24코']], '(2X V) × 6','기호 직접 입력')}</div>
 <details class="advanced-inputs" id="formulaDetails"><summary>기호와 비교할 코 수 직접 입력</summary>
 ${field('formula','이번 단 뜨는 순서','(2X V) × 6')}
 <label>이전 단 코 수 (선택)<input type="number" id="prev" min="1" max="4000" placeholder="자동 계산"></label><label>목표 코 수 (선택)<input type="number" id="target" min="1" max="4000" placeholder="자동 계산"></label>
 <p class="subtle">X 짧은뜨기 · V 늘림 · A 줄임. sc, inc, sc2tog도 가능합니다.</p></details>
 <div id="answer" aria-live="polite"></div><div class="actions">${btn('checkerStudio','도안 공방으로','primary')}</div></form>`,null,true)
 const check=e=>{
  e?.preventDefault();let box=$('#answer')
  try{const {used,made}=verify(parseOps($('#formula').value)),prev=$('#prev').value,target=$('#target').value,valid=(!prev||used===+prev)&&(!target||made===+target)
   box.className=valid?'good':'warn';box.textContent=(valid?'자동 계산: ':'입력한 코 수와 불일치: ')+used+'코 사용 → '+made+'코 완성 ('+(made-used>=0?'+':'')+(made-used)+')'+(prev||target?' · 입력값 비교':' · 이전 단과 목표를 넣으면 대조할 수 있습니다.')
  }catch(err){box.className='warn';box.textContent=err.message}
 }
 $('#formulaPreset').onchange=e=>{if(e.target.value==='custom')$('#formulaDetails').open=true;else{$('#formula').value=e.target.value;$('#prev').value=$('#target').value='';check()}}
 $('#check').onsubmit=check;$('#check').oninput=()=>check();$('#checkerStudio').onclick=e=>{e.preventDefault();studio()};check()
}
const terms=[
 ['○','ch','사슬뜨기','鎖編み','시작 사슬과 기둥코는 구분'],
 ['●','sl st','빼뜨기','引き抜き編み','연결용이면 단 코 수에서 제외'],
 ['× / ＋','sc','짧은뜨기','細編み','1코에서 1코'],
 ['∨','inc','짧은뜨기 늘림','細編み2目編み入れる','한 코에 2번, +1'],
 ['∧','sc2tog','짧은뜨기 줄임','細編み2目一度','두 코 모아 1코, −1'],
 ['わ','MR','매직링','わの作り目','고리 안에 지정 수만큼 뜨기'],
 ['T','hdc','긴뜨기','中長編み','실을 한 번 감고 세 고리 함께 빼기'],
 ['T╱','dc','한길긴뜨기','長編み','기둥에 빗금 하나'],
 ['T╱╱','tr','두길긴뜨기','長々編み','기둥에 빗금 둘'],
 ['','BLO','뒤쪽 반코만','向こう半目','바늘에서 먼 쪽'],
 ['','FLO','앞쪽 반코만','手前半目','바늘에서 가까운 쪽'],
 ['','st(s)','코','目','단은 row, 원형 단은 rnd'],
 ['','rep','반복','繰り返す','괄호 안 묶음을 반복'],
 ['▲','FO','실 끊고 마무리','糸を切る','이 예시의 삼각 표시는 실 끊기'],
 ['','CO','코 잡기','作り目','대바늘 시작'],
 ['','k','겉뜨기','表目','대바늘'],
 ['','p','안뜨기','裏目','대바늘'],
 ['','yo','바늘비우기','掛け目','대바늘 +1'],
 ['','k2tog','겉뜨기로 두 코 모아뜨기','左上2目一度','대바늘 −1 · 오른쪽으로 기움'],
 ['','BO','코막음','伏せ止め','대바늘 마무리']
]
function library(){
 show('기호 도서관',`<label>약칭 · 한글 · 일본어 검색<input type="search" id="query" placeholder="예) sc2tog, 줄임, 細編み"></label>
 <div class="note">미국식 약칭을 사용합니다. 영국식 dc는 미국식 sc와 같아요. 기호는 간략히 그렸으며 작품마다 원문 범례를 우선하세요. 공방에서는 X, V, A를 사용합니다.</div>
 <table><thead><tr><th>기호</th><th>약칭</th><th>한국어 / 일본어</th><th>읽는 법</th></tr></thead><tbody id="terms"></tbody></table>
 <p class="gap subtle">참고　<a href="https://www.craftyarncouncil.com/standards/crochet-abbreviations" target="_blank" rel="noopener">미국식 코바늘 약칭</a> · <a href="https://www.craftyarncouncil.com/standards/crochet-chart-symbols" target="_blank" rel="noopener">표준 기호</a> · <a href="https://www.craftyarncouncil.com/standards/knitting-abbreviations" target="_blank" rel="noopener">대바늘 약칭</a> · <a href="https://clover.co.jp/knitting/crochet_basic" target="_blank" rel="noopener">일본어 기초</a></p>`)
 function filter(){
  let s=$('#query').value.toLowerCase().trim()
  $('#terms').innerHTML=terms.filter((row,i)=>[...row,i===2?'x':i===3?'v':i===4?'a dec':''].join(' ').toLowerCase().includes(s)).map(([sign,ab,ko,jp,desc])=>`<tr><td>${sign||'–'}</td><td>${ab}</td><td>${ko}<br><small>${jp}</small></td><td>${desc}</td></tr>`).join('')||'<tr><td colspan="4">일치하는 기호가 없습니다.</td></tr>'
 }
 $('#query').oninput=filter;filter()
}
function sample(back){
 show('도안 예시',`<h2>알파카 참 · 몸통 13단</h2>
 <p class="subtle">하마나카 H310-904-401~405 · 첨부 도안 2장 대조</p>
 <div class="note">약 9 × 6.5cm (귀와 꼬리 제외) · 몸통 6/0호, 소품 5/0호 · 짧은뜨기 10cm에 25코 × 22단</div>
 <p>알파카 부클레 실 한 가닥으로 시작합니다. 편물의 안쪽을 겉으로 쓰며 각 단의 기둥코와 연결용 빼뜨기는 표의 코 수에서 제외합니다.</p>
 <table class="gap"><thead><tr><th>단</th><th>원문에서 확인한 작업</th><th>완성</th></tr></thead><tbody>
 ${[['1','사슬 7코의 양면을 따라 짧은뜨기 16코를 줍니다.',16],['2','총 4코 늘립니다. (짧은뜨기 12회, 늘림 4회)',20],['3~6','증감 없이 짧은뜨기',20],['7','편물을 뒤집고 목 부분 8코만 이어 뜹니다. 등 쪽 12코는 따로 잇습니다.',8],['8~9','증감 없이 짧은뜨기',8],['10','총 2코 늘립니다. (짧은뜨기 6회, 늘림 2회)',10],['11~12','증감 없이 짧은뜨기',10],['13','짧은뜨기 2코 모아뜨기 5회 후 실을 통과시켜 조입니다.',5]].map(([r,t,n])=>'<tr><td>'+r+'</td><td>'+t+'</td><td>'+n+'코</td></tr>').join('')}
 </tbody></table>
 <h3>별도 부위와 조립</h3><p>귀 2장과 다리 4장은 각각 사슬 4코로 시작합니다. 입 주위는 매직링 5코에서 6코로 늘립니다. 등 장식은 사슬 7코로 시작해 16 → 26 → 26코, 끈은 사슬 14코입니다. 등 쪽 별표끼리 감쳐 잇고 귀는 몸통 12단 밑동에, 다리는 1단에 꿰맵니다.</p>
 <div class="warn">원문 코 수를 대조한 요약입니다. 늘림 위치, 7단의 연결점과 꼬리, 자수는 첨부 기호도를 함께 보세요. 자동 추정 도안과 시작법이 다릅니다.</div>
 <div class="actions">${btn('print','인쇄 / PDF')}${btn('go','사진으로 새 도안 만들기','primary')}</div>`,typeof back==='function'?back:null)
 $('#print').onclick=()=>window.print();$('#go').onclick=studio
 $('#go').insertAdjacentHTML('beforebegin',btn('sampleChart','기호 도안 보기'))
 $('#sampleChart').onclick=()=>loadAlpaca()
}
function help(){
 show('이용 안내',`<h2>도안 공방 이용하기</h2>
 <h3>기존 도안과 방안뜨기</h3><p>공방 위쪽에서 기존 도안 변환 또는 방안뜨기를 누르세요. 사진·PDF에서 글자나 격자를 읽거나 원문을 붙여 넣으면 됩니다. 방안뜨기는 위 2줄, 아래·양옆 각 1줄을 더합니다.</p>
 <h3>1. 실 가게에서 게이지 맞추기</h3><p>사용할 실로 시험뜨기를 한 다음 코와 단 수를 재세요. 생략하면 예시의 25코 × 22단으로 시작합니다.</p>
 <h3>2. 도안 공방에서 사진 고르기</h3><p>뜨개 작품은 완성품 사진으로, 일반 사진과 그림은 사물 사진으로 시작하세요. 필요한 부분만 드래그하면 배색과 방안뜨기 무늬를 미리 볼 수 있어요. 입체로 만들 때는 단색 배경에 물체 하나가 정면으로 보이는 사진이 좋아요.</p>
 <h3>3. 부위와 크기 조정하기</h3><p>먼저 전체 높이를 입력하세요. 몸통, 머리, 귀 등을 추가한 뒤 각 부위를 위아래로 곧게 감싸도록 드래그하세요. 팔처럼 겹친 부분은 원통을 골라 실제 치수를 입력하고 한 쌍은 수량을 2로 바꾸세요.</p>
 <h3>4. 코 수와 모양 확인하기</h3><p>각 단의 코 수 계산과 실제 모양은 다를 수 있어요. 작은 부위부터 떠 보고 치수를 조정하세요. 첫 단을 체크하면 도안과 진도가 자동 저장됩니다. 90%부터 이 기기에서 전시용 조형물을 준비하고 모든 단을 마치면 전시실에 올립니다.</p>
 <div class="actions"><a href="guide.txt" download class="btn">추천 지시문 받기</a>${btn('go','도안 공방으로','primary')}</div>`,null,true)
 $('#go').onclick=studio
}

