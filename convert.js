'use strict'
const alpacaBody=`# 몸통
1단: 16X [16] ; 사슬 7코 양쪽에서 16코를 줍니다. 시작 위치는 원도 참조.
2단: ~(V 5X V X) x 2 [20] ; 늘림 4곳의 배치는 예시입니다.
3~6단: 20X [20]
7단: @8 8X [8] ; 뒤집고 목 8코만 이어 뜹니다. 등 쪽 12코는 별표끼리 감쳐 잇습니다.
8~9단: 8X [8]
10단: (3X V) x 2 [10]
11~12단: 10X [10]
13단: 5A [5] ; 남은 5코에 실을 통과시켜 조입니다.
# 입 주위
1단: MR 5X [5]
2단: ~4X V [6] ; 늘림 위치는 원도 참조.`
const alpacaTrim=`# 등 장식
1단: 16X [16] ; 사슬 7코 양쪽에서 16코를 줍니다.
2단: ? [26] ; 10코 늘림. 한길긴뜨기 무늬의 배치와 실 교체는 원도 확인.
3단: ? [26] ; 26코 유지. 빼뜨기와 사슬 위치를 원도에서 확인.
# 끈
1단: 14ch [14] ; 장식 2단에서 이어 사슬 14코.`
const exampleText=`# 머리
R1: 6 sc in MR (6)
R2: 6 inc (12)
R3: (sc, inc) x 6 (18)
R4: (2 sc, inc) x 5 (24)
R5-7: 24 sc (24)
R8: (2 sc, dec) x 6 (18)
R9: (sc, dec) x 6 (12)
R10: 6 dec (6)`
const filetExample=`...........
..###.###..
.#########.
.#########.
..#######..
...#####...
....###....
.....#.....
...........`
function workTabs(active){
 return '<div class="workTabs">'+[['photo','완성품 사진'],['object','사물 사진'],['text','기존 도안 변환'],['filet','방안뜨기']].map(([id,title])=>'<button data-mode="'+id+'" aria-pressed="'+(active===id)+'">'+title+'</button>').join('')+'</div>'
}
function bindTabs(){
 $$('[data-mode]').forEach(t=>t.onclick=()=>t.dataset.mode==='photo'?studio():t.dataset.mode==='object'?objectStudio():convertStudio(t.dataset.mode))
}
function blankBook(mode){
 return {mode,title:mode==='filet'?'방안뜨기 도일리':'나의 기호 도안',source:'',original:'',lang:'eng',uk:false,filled:false,page:0,pages:[],done:{},doneRuns:{}}
}
const drafts={text:blankBook('text'),filet:blankBook('filet')}
function loadAlpaca(){
 const b=drafts.text=blankBook('text')
 b.title='알파카 참';b.source=b.original=alpacaBody+'\n'+alpacaTrim;b.reference=true
 showChart(b)
}
function openConverted(r){
 const b=drafts[r.mode]={...blankBook(r.mode),...r,pages:[],page:0}
 showChart(b,archive)
}
function changeBook(b){b.done={};b.doneRuns={};delete b.id}
function setSource(b,s){
 changeBook(b);b.original=b.source=s;$('#source').value=s
}
function convertStudio(mode){
 let b=drafts[mode],mesh=mode==='filet',pg=b.pages[b.page]
 show('도안 공방',`${workTabs(mode)}
 <div class="split convert"><section>
 <h2>${mesh?'방안뜨기 · 도일리':'도안 사진 또는 문서'}</h2>
 <p class="subtle">${mesh?'사각 격자가 반듯하게 보이도록 촬영해 주세요.':'단별 설명을 읽어 한국어와 코바늘 기호로 정리해요.'}</p>
 <input type="file" id="document" accept="image/jpeg,image/png,image/webp,.pdf,.txt" multiple style="display:none">
 <button id="addPage" class="drop ${pg?'short':''}">${pg?'파일 다시 선택':'＋ 사진 · PDF · TXT 넣기'}<small>여러 장 선택 또는 끌어놓기 · 최대 8쪽</small></button>
 <div id="readArea">${pg?`<div class="row"><label class="pageList">원본<select id="page">${b.pages.map((page,i)=>'<option value="'+i+'" '+(i===b.page?'selected':'')+'>'+(i+1)+'쪽</option>').join('')}</select></label>${pg.canvas?btn('uncrop','전체 선택'):''}</div>
 ${pg.canvas?`<div class="sourcePage dragFrame"><canvas id="pageCanvas" aria-label="도안 원본에서 읽을 영역 선택"></canvas></div>
 <div class="pickHint"><span>여백에서 드래그해도 돼요.</span><strong id="areaSize"></strong></div>
 ${photoTools.controls()}`:'<p>텍스트 문서</p>'}`:''}</div>
 ${mesh?`<div class="fields two">${number('cols','원본 가로 칸',b.cols||10,1,150)}${number('rowSize','원본 세로 단',b.rowSize||10,1,150)}</div>
 <label><input type="checkbox" id="detect" ${b.manual?'':'checked'}> 격자 크기 자동 감지</label>`:`<div class="fields two"><label>사진의 언어<select id="lang"><option value="eng">영어 · 약칭</option><option value="jpn">일본어</option><option value="kor">한국어</option><option value="chi_sim">중국어 간체</option></select></label><label>영문 약칭 기준<select id="region"><option value="us">미국식 US</option><option value="uk">영국식 UK</option></select></label></div>`}
 ${pg?'<div class="actions">'+(!mesh&&pg.canvas?btn('symbolScan','× ∨ ∧ 기호 줄 읽기'):'')+btn('rescan',mesh?'격자 다시 읽기':'선택 부분 다시 읽기')+'</div>':''}
 <p id="readState" role="status" class="subtle"></p>
 <div class="note">${mesh?'네 면에 한 줄씩 두르고 위쪽에 한 줄을 더해요. 최종 가로 +2칸, 세로 +3단입니다.':'사진은 기기 안에서 읽습니다. 원형 그림이나 복잡한 기호만 있는 페이지는 문자가 잘못 읽힐 수 있어요. 원본과 대조해 주세요.'}</div>
 </section><section>
 ${field('docTitle','도안 이름',b.title)}
 <div class="row gap"><h3>${mesh?'원본 격자':'원문 붙여넣기 · 수정'}</h3><span class="space"></span><button id="exampleSource" class="tiny">예시 넣기</button></div>
 <textarea id="source" aria-label="변환할 도안" maxlength="40000" spellcheck="false" placeholder="${escapeHtml(mesh?filetExample:exampleText)}">${escapeHtml(b.source)}</textarea>
 <div class="row"><span class="subtle">${mesh?'빈칸 .　채움 #　위에서 아래 순서':'한 줄에 한 단 · [ ] 안은 목표 코 수'}</span><span class="space"></span>${mesh?'':'<button class="tiny" id="tidy">단 번호 줄만 남기기</button>'}<button class="tiny" id="restore">원문 복원</button></div>
 ${mesh?`<label class="gap">추가할 테두리<select id="border"><option value="open">빈칸 □</option><option value="full">채운 칸 ■</option></select></label><p class="subtle">모든 줄의 칸 수를 맞춰 주세요. 결과에서 칸을 눌러 원본 무늬를 고칠 수 있어요.</p>`:`<div class="keypad">${['MR','X','V','A','ch','sl st','hdc','dc','( ) x 6'].map(t=>'<button data-put="'+t+'">'+t+'</button>').join('')}</div>
 <details><summary>기호와 입력 방법</summary><p class="subtle">MR 매직링 · X 짧은뜨기 · V 늘림 · A 줄임 · ch 사슬 · sl st 빼뜨기 · hdc 긴뜨기 · dc 한길긴뜨기(미국식). 작품의 범례를 먼저 확인하세요.</p>
 <p class="subtle">예) 3단: (X V) x 6 [18]<br>부위는 # 머리, 반복 단은 4~6단: 18X, 일부만 이어 뜰 때는 7단: @8 8X처럼 적으세요. 세미콜론 뒤에는 메모를 남길 수 있습니다. ~ 표시는 추정 순서입니다.</p></details>`}
 <p role="alert" id="docError"></p>
 </section></div>
 <div class="actions sticky">${mesh?'':btn('manualRef','알파카 참 예시')}${btn('convertNow',mesh?'테두리 추가하고 변환 →':'기호 도안으로 변환 →','primary')}</div>`,null,false)
 bindTabs()
 const box=$('#source'),msg=$('#readState'),err=$('#docError')
 if(pg){
  $('#page').onchange=e=>{b.page=+e.target.value;convertStudio(mode)}
  if(pg.canvas)bindPage(pg)
  $('#rescan').onclick=()=>scan([pg],false)
  if($('#symbolScan'))$('#symbolScan').onclick=()=>{
   try{
    const text=readSymbolRows(patternReader.crop(pg))
    if(b.source.trim()&&!confirm('기존 입력을 선택한 기호 줄로 바꿀까요?'))return
    setSource(b,text);b.reference=false
    msg.textContent='직선으로 정렬된 ×, ∨, ∧를 오른쪽 아래부터 추정했어요. 빠진 기호와 ?를 확인하세요.'
   }catch(e){msg.textContent=e.message}
  }
 }
 if(mesh){
  $('#border').value=b.filled?'full':'open'
  $('#border').onchange=e=>{b.filled=e.target.value==='full';changeBook(b)}
  $('#detect').onchange=e=>b.manual=!e.target.checked
  for(const id of ['cols','rowSize'])$('#'+id).oninput=e=>{b[id]=+e.target.value;$('#detect').checked=false;b.manual=true}
 }else{
  $('#lang').value=b.lang;$('#lang').onchange=e=>b.lang=e.target.value
  $('#region').value=b.uk?'uk':'us';$('#region').onchange=e=>{b.uk=e.target.value==='uk';changeBook(b)}
  $('#manualRef').onclick=loadAlpaca
  $('#tidy').onclick=()=>{
   const rows=box.value.split(/\r?\n/),filtered=rows.filter(s=>/^\s*(?:#|(?:r(?:ound|ow|nd)?s?\.?\s*|第)\d|\d+(?:\s*[-~–—〜]\s*\d+)?\s*(?:단|段|行|圈|轮|[.:、]))/i.test(s.normalize('NFKC')))
   if(!filtered.length)return toast('단 번호가 붙은 줄이 없어요.')
   if(!confirm('단 번호와 # 부위명이 없는 '+(rows.length-filtered.length)+'줄을 제외할까요? 다음 줄에 이어진 설명도 빠질 수 있어요.'))return
   if(!b.original)b.original=box.value
   box.value=filtered.join('\n');box.oninput()
  }
  $$('[data-put]').forEach(el=>el.onclick=()=>{
   box.setRangeText(' '+el.dataset.put+' ',box.selectionStart,box.selectionEnd,'end');box.focus();box.oninput()
  })
 }
 $('#docTitle').oninput=e=>{b.title=e.target.value;delete b.id}
 box.oninput=()=>{b.source=box.value;changeBook(b);err.textContent=''}
 $('#restore').onclick=()=>{if(b.original){box.value=b.original;box.oninput()}else toast('아직 불러온 원문이 없어요.')}
 $('#exampleSource').onclick=()=>{
  if(!b.source||confirm('현재 내용을 예시로 바꿀까요?')){
   b.reference=false;b.uk=false;setSource(b,mesh?filetExample:exampleText);if(!mesh)$('#region').value='us'
  }
 }
 $('#convertNow').onclick=()=>{
  try{
   if(!b.source.trim())throw Error('먼저 파일을 선택하거나 내용을 입력해 주세요.')
   if(!mesh&&/^[.□0○·xX×1■●#\s|]+$/.test(b.source)&&/[.□0○·■●#]/.test(b.source)&&b.source.trim().includes('\n')){
    filetRows(b.source)
    if(confirm('빈칸과 채운 칸으로 된 격자예요. 방안뜨기로 변환하고 테두리를 더할까요?')){
     const target=drafts.filet={...blankBook('filet'),source:b.source,original:b.source,title:b.title}
     showChart(target);return
    }
   }
   b.title=b.title.trim()||'나의 기호 도안'
   showChart(b)
  }catch(e){err.textContent=e.message;err.scrollIntoView({block:'nearest'})}
 }
 const add=$('#addPage'),file=$('#document')
 view.onpaste=e=>{
  if(!add.isConnected)return
  const images=Array.from(e.clipboardData.files).filter(f=>f.type.startsWith('image/'))
  if(images.length){e.preventDefault();upload(images)}
 }
 add.onclick=()=>file.click();file.onchange=()=>upload([...file.files])
 add.ondragover=e=>{e.preventDefault();add.classList.add('active')}
 add.ondragleave=()=>add.classList.remove('active')
 add.ondrop=e=>{e.preventDefault();add.classList.remove('active');upload([...e.dataTransfer.files])}
 async function upload(files){
  if(!files.length||add.disabled)return
  if(b.source.trim()&&!confirm('새 파일을 읽어 현재 입력을 바꿀까요?'))return
  add.disabled=true;msg.textContent='원본을 여는 중…'
  try{
   const pages=await patternReader.pages(files)
   if(!msg.isConnected||!room.open)return
   if(!mesh&&pages.length===1&&pages[0].canvas&&!pages[0].ref){
    let grid
    try{grid=patternReader.mesh(patternReader.crop(pages[0]),0,0,true)}catch{}
    if(grid&&grid.includes('#')&&grid.includes('.')&&confirm('규칙적인 격자가 보여요. 방안뜨기로 열어 가장자리에 줄을 추가할까요?')){
     drafts.filet={...blankBook('filet'),pages,source:grid,original:grid,cols:grid.split('\n')[0].length,rowSize:grid.split('\n').length}
     convertStudio('filet');return
    }
   }
   Object.assign(b,{page:0,pages,source:'',original:'',reference:false,title:files[0].name.replace(/\.[^.]+$/,'').slice(0,48)})
   changeBook(b);convertStudio(mode)
   $('#readState').dispatchEvent(new Event('readAll'))
  }catch(e){msg.textContent='파일을 열지 못했어요. '+e.message}
  finally{add.disabled=false}
 }
 msg.addEventListener('readAll',()=>scan(b.pages,true))
 async function scan(pages,auto){
  const controls=$$('#view button,#view input,#view select,#view textarea')
  const work=$('.convert')
  work.setAttribute('aria-busy','true')
  controls.forEach(x=>x.disabled=true)
  try{
   if(mesh&&pages.length>1)pages=pages.slice(0,1)
   let results=[],refs=auto&&!mesh&&pages.every(p=>p.ref)
   if(refs){
    b.reference=true
    b.title='알파카 참';b.lang='jpn';$('#lang').value='jpn';$('#docTitle').value=b.title
    if(pages.some(p=>p.ref===1))results.push(alpacaBody)
    if(pages.some(p=>p.ref===2))results.push(alpacaTrim)
   }else for(const [i,page] of pages.entries()){
    const tell=p=>msg.textContent=(i+1)+' / '+pages.length+'쪽 읽는 중 · '+p+'%'
    tell(0)
    if(mesh&&page.canvas){
     let s=patternReader.mesh(patternReader.crop(page),b.cols||10,b.rowSize||10,!b.manual)
     $('#cols').value=b.cols=s.split('\n')[0].length;$('#rowSize').value=b.rowSize=s.split('\n').length;results.push(s)
    }else if(page.text&&!page.box&&(!page.canvas||auto))results.push(page.text)
    else if(page.canvas)results.push(await patternReader.recognize(patternReader.crop(page),b.lang,tell))
    if(!msg.isConnected||!room.open)return
   }
   if(!msg.isConnected)return
   let s=results.join('\n')
   if(s.length>40000)throw Error('40,000자 이하로 나눠 넣어 주세요.')
   if(!auto&&b.source&&s!==b.source&&!confirm('다시 읽은 내용으로 입력란 전체를 바꿀까요?')){msg.textContent='기존 입력을 유지했어요.';return}
   b.reference=refs;setSource(b,s)
   msg.textContent=refs?'첨부 예시와 일치해 직접 대조한 전사본을 불러왔어요. ~는 추정, ?는 원문 확인이 필요한 부분입니다.':mesh?'한 쪽의 격자를 읽었어요. 원본과 비교해 주세요.':'원문을 불러왔어요. 숫자와 반복 괄호를 확인해 주세요.'
  }catch(e){msg.textContent=e.message||'판독하지 못했어요. 범위를 다시 선택해 주세요.'}
  finally{controls.forEach(x=>x.disabled=false);work.removeAttribute('aria-busy')}
 }
}
function bindPage(page,onChange=()=>{}){
 const c=$('#pageCanvas'),ctx=c.getContext('2d'),size=$('#areaSize')
 c.width=page.canvas.width;c.height=page.canvas.height
 function draw(box=page.box){
  const src=page.adjusted||page.canvas
  ctx.drawImage(src,0,0)
  const [x,y,w,h]=box||[0,0,c.width,c.height]
  const full=w===c.width&&h===c.height
  size.textContent=(full?'전체 ':'')+w+' × '+h+' px'
  c.classList.toggle('fullSelection',full)
  if(full)return
  ctx.fillStyle='#0d163469';ctx.fillRect(0,0,c.width,c.height)
  ctx.drawImage(src,x,y,w,h,x,y,w,h)
  ctx.lineWidth=Math.max(1,c.width/c.getBoundingClientRect().width*1.7)
  ctx.strokeStyle='#266cf4';ctx.strokeRect(x,y,w,h)
 }
 function refresh(){draw();onChange()}
 draw();$('#uncrop').onclick=()=>{delete page.box;refresh()}
 bindFrame(c,b=>draw(b?[b.x,b.y,b.w,b.h]:page.box),({x,y,w,h})=>{
  if(w===c.width&&h===c.height)delete page.box
  else page.box=[x,y,w,h]
  refresh()
 })
 photoTools.bind(page,refresh)
}
function chartGroups(b){
 if(b.mode==='color')return [{name:'짧은뜨기 배색',rows:colorRows(b)}]
 if(b.mode==='filet')return [{name:'방안뜨기',rows:filetRows(b.source,b.filled)}]
 return crochet.parse(b.source,b.uk)
}
// The stored row keys remain compatible with older projects. Partial runs
// are stored separately, indexed in the actual knitting direction.
function chartRuns(row,index,mesh){
 const ops=index%2?[...row.ops].reverse():row.ops
 const runs=[]
 ops.forEach((op,i)=>{
  const last=runs.at(-1)
  if(last?.op===op)last.length++
  else runs.push({op,start:i,length:1})
 })
 return runs.map(r=>({...r,col:index%2?ops.length-r.start-r.length:r.start,
  label:mesh?(r.op==='B'?'채움 ':'빈칸 ')+r.length:r.op+' '+r.length+'코',
  display:mesh?(r.op==='B'?'⬛️ ':'⬜️ ')+r.length:r.op+' '+r.length+'코'}))
}
function chartRunSelection(b,id,count){
 if(b.done?.[id])return new Set(Array.from({length:count},(_,i)=>i))
 const saved=b.doneRuns?.[id]
 return new Set(Array.isArray(saved)?saved.filter(i=>Number.isInteger(i)&&i>=0&&i<count):[])
}
function showChart(b,back=null,fit=true){
 const mesh=b.mode==='filet',color=b.mode==='color',blocks=mesh||color
 const groups=chartGroups(b)
 if(!groups.length)throw Error('단별 설명을 적어 주세요.')
 b.done=b.done||{};b.doneRuns=b.doneRuns||{}
 const rowRuns=groups.map(g=>g.rows.map((r,k)=>blocks?chartRuns(r,k,mesh):[]))
 const rows=groups.flatMap(g=>g.rows),flagged=rows.filter(r=>r.issues.length||r.estimate),cols=rows[0].ops.length
 const summary=color?cols+'코 × '+rows.length+'단 · '+b.palette.length+'색':mesh?'완성 '+cols+'칸 × '+rows.length+'단 · 원본 '+(cols-2)+'칸 × '+(rows.length-3)+'단':rows.length+'단 중 '+flagged.length+'단 확인 필요'
 const yarns=color?b.palette.map((c,i)=>'ABCDEFGH'[i]+' '+c).join('　'):''
 const start='사슬 '+(cols+1)+'코를 만들고 바늘에서 두 번째 사슬부터 한 칸에 짧은뜨기 한 코씩 뜨세요. 매 단 기둥사슬 1코를 뜨고 돌려요. 기둥사슬은 코 수에서 빼세요. 홀수 단은 오른쪽부터, 짝수 단은 왼쪽부터 읽으세요.'
 const lines=[b.title,summary,color?start+'\r\n'+yarns:mesh?'위 2줄, 아래·왼쪽·오른쪽 각 1줄 추가':'× 짧은뜨기 · ∨ 늘림 · ∧ 줄임 · '+(b.uk?'영국식':'미국식')+' 입력']
 const html=groups.map((g,j)=>{
  lines.push('',g.name)
  const used=new Set(g.rows.flatMap(r=>r.ops))
  const legend=color?yarns:mesh?'⬜️ 빈칸　⬛️ 채움':Array.from(used).map(op=>crochet.symbols[op]+' '+crochet.names[op]).join('　')
  g.legend=blocks?(color?'시작 사슬 '+(cols+1)+'코　':'')+legend+'　홀수 단 ←　짝수 단 →':legend+(g.rows.some(r=>r.issues.length||r.estimate)?'　※ 확인할 단 있음':'')
  const t=g.rows.map((r,k)=>{
   let id=j+'-'+k,issues=[...r.issues]
   if(r.estimate)issues.push('배치 추정 · 원본 대조 필요')
   let desc=r.explain||'해독 보류',count=r.made==null?'?':r.made
   lines.push(r.i+'단  '+desc+'  ['+count+(mesh?'칸':'코')+'] '+(r.note||'')+' '+issues.join(' · '))
   const runs=rowRuns[j][k],selected=chartRunSelection(b,id,runs.length)
   const instruction=blocks?`<div class="runSequence"><span aria-hidden="true">${k%2?'→':'←'}</span> ${runs.map((run,i)=>`<button type="button" class="patternRun" data-run="${id}:${i}" aria-label="${r.i}단 ${i+1}번째 구간 ${escapeHtml(run.label)}" aria-pressed="${selected.has(i)}">${mesh?'<span class="runSymbol" aria-hidden="true">'+(run.op==='B'?'⬛️':'⬜️')+'</span> '+run.length:escapeHtml(run.display)}</button>`).join('')}</div>`:`<div>${escapeHtml(desc)}</div>`
   return `<tr class="${b.done[id]?'done':''}" id="row${id}">
   <td><label><input type="checkbox" data-check="${id}" ${b.done[id]?'checked':''}>${r.i}단</label></td>
   <td>${instruction}${r.note?'<p class="subtle">'+escapeHtml(r.note)+'</p>':''}
   ${issues.length?'<div class="problem">'+escapeHtml(issues.join(' · '))+'</div>':''}
   ${blocks?'':`<div class="sourceLine"><span>${escapeHtml(r.raw)}</span> <button class="tiny" data-line="${r.line}">수정</button></div>`}
   ${r.fix?`<button class="suggest" data-fix="${r.line}">목표 코 수 기준 수정안　${escapeHtml(r.fix)}　적용</button>`:''}</td>
   <td>${count}${mesh?'칸':'코'}</td></tr>`
  }).join('')
  return `<section class="work"><h3>${escapeHtml(g.name)}</h3>
  <p class="legend">${legend}</p>
  ${color?yarnTools(b):''}
  <div class="gridArea${fit?' fit':''}" data-chart-group="${j}">${stitchGrid(g.rows)}</div>
  <table class="readTable"><thead><tr><th>단</th><th>${color?'뜨는 방향과 색상별 코 수':mesh?'뜨는 방향과 칸 수':'한국어 풀이와 원문'}</th><th>완성</th></tr></thead><tbody>${t}</tbody></table></section>`
 }).join('')
 const guide=color?start:mesh?'위 2줄, 아래·왼쪽·오른쪽 각 1줄을 추가했어요. 홀수 단은 오른쪽부터, 짝수 단은 왼쪽부터 읽으세요.':'오른쪽 아래부터 한 줄씩 읽으세요. 한 칸은 동작 하나이며, 늘림은 2코를 만듭니다. 회색은 비어 있는 자리, 노랑은 확인할 단입니다.'
 show('도안 공방 · 기호 도안',`<div class="row"><h2>${escapeHtml(b.title)}</h2><span class="space"></span>${color?'':btn('toEdit','원문 수정')}${btn('saveChart','보관소에 저장','primary')}</div>
 <div class="${flagged.length?'warn':'good'}"><strong>${summary}</strong>　${!blocks?(b.uk?'영국식':'미국식')+' · 코 수 기준':''}
 ${flagged.length?'<button class="tiny" id="findIssue">첫 확인 단으로 이동 ↓</button>':''}<div class="progress-line noprint" id="chartProgress"><progress max="100"></progress><small></small></div></div>
 <p>${guide}</p><p class="subtle">가로·세로 5칸마다 진한 선과 숫자를 표시합니다. ${color?'알파벳을 고르고 칸을 눌러 칠하세요. 색상표를 누르면 해당 실 색이 한꺼번에 바뀌어요.':mesh?'무늬를 누르면 칸을 바꿀 수 있어요.':'원형 도안도 단별로 펼쳐 보입니다.'}</p>
 ${b.reference?'<div class="note">알파카 참 · 원문을 대조한 요약입니다. 실 교체, 꼬리, 귀·다리 조립과 기호 위치는 종이 도안의 그림을 함께 확인하세요.</div>':''}
 <div class="actions">${btn('fitGrid',fit?'격자 크게 보기':'격자 한눈에 보기')}${btn('chartText','텍스트 받기')}${printControls()}</div>
 ${html}<div class="actions">${btn('top','맨 위로')}${btn('save2','진도 저장','primary')}</div>`,back||(()=>convertStudio(b.mode)))
 alignGrids(view)
 $('#fitGrid').onclick=e=>{
  const active=$$('.gridArea').map(g=>g.classList.toggle('fit'))[0]
  e.target.textContent=active?'격자 크게 보기':'격자 한눈에 보기'
  alignGrids(view)
 }
 if(!color)$('#toEdit').onclick=()=>convertStudio(b.mode)
 setupSheetPrinting(()=>b.title,groups)
 $('#chartText').onclick=()=>download(b.title+'.txt',lines.join('\r\n'))
 $('#top').onclick=()=>view.scrollTop=0
 if($('#findIssue'))$('#findIssue').onclick=()=>$('.problem').scrollIntoView({block:'center'})
 function save(title){
  const {pages,...doc}=b
  if(!saveProject(b,{...doc,title,converted:true,parts:groups.map(g=>g.name)}))return false
  $('#view h2').textContent=lines[0]=title
  return true
 }
 $('#saveChart').onclick=$('#save2').onclick=()=>askName(b.title,save)
 const allKeys=groups.flatMap((g,j)=>g.rows.map((_,k)=>j+'-'+k))
 const progress=()=>{const t=Exhibition.status(b,{keys:allKeys});$('#chartProgress progress').value=t.percent;$('#chartProgress small').textContent='완료 '+t.done+'/'+t.total+'단 · '+t.percent+'%'+(t.percent>=90?' · 전시 준비 대상':'')}
 // Overlay only the progress layer; the original symbols, grid lines and
 // graph editing coordinates stay intact. Split panels use global offsets.
 function paintGroup(j){
  const group=groups[j]
  $$('[data-chart-group="'+j+'"] .graph').forEach(svg=>{
   const x0=+svg.dataset.gridX,y0=+svg.dataset.gridY,w=svg.viewBox.baseVal.width,h=svg.viewBox.baseVal.height
   const cols=(w-80)/24,rows=(h-50)/24
   let path='',completePath=''
   for(let k=y0;k<y0+rows;k++){
    const row=group.rows[k],id=j+'-'+k
    const runs=rowRuns[j][k],selected=chartRunSelection(b,id,runs.length)
    const ranges=b.done[id]?[{col:0,length:row.ops.length}]:runs.filter((_,i)=>selected.has(i))
    for(const {col,length} of ranges){
     const a=Math.max(col,x0),z=Math.min(col+length,x0+cols)
     if(a>=z)continue
     const x=w-40-(z-x0)*24,y=h-25-(k-y0+1)*24,span=(z-a)*24
     const segment='M'+x+' '+y+'h'+span+'v24h-'+span+'Z'
     if(b.done[id])completePath+=segment;else path+=segment
    }
   }
   for(const [kind,d] of [['partial',path],['complete',completePath]]){
    let layer=svg.querySelector('.chart-progress-overlay.'+kind)
    if(!layer){
     layer=document.createElementNS('http://www.w3.org/2000/svg','path')
     layer.setAttribute('class','chart-progress-overlay '+kind);layer.setAttribute('aria-hidden','true')
     // The original grid lines and numbers remain above both progress colors.
     const art=svg.children[1]
     svg.insertBefore(layer,art.nextSibling)
    }
    layer.setAttribute('d',d)
   }
  })
 }
 function refreshRow(id){
  const [j,k]=id.split('-').map(Number),row=$('#row'+id)
  const runs=rowRuns[j][k],selected=chartRunSelection(b,id,runs.length)
  const check=row.querySelector('[data-check]')
  check.checked=!!b.done[id];check.indeterminate=!check.checked&&selected.size>0
  row.classList.toggle('done',check.checked)
  row.querySelectorAll('[data-run]').forEach((button,i)=>button.setAttribute('aria-pressed',String(selected.has(i))))
 }
 function changeProgress(id,change){
  const oldDone={...b.done},oldRuns={...b.doneRuns}
  change()
  if(!save(b.title)){b.done=oldDone;b.doneRuns=oldRuns}
  refreshRow(id);paintGroup(+id.split('-')[0]);progress()
 }
 allKeys.forEach(refreshRow);groups.forEach((_,j)=>paintGroup(j));progress()
 $$('[data-check]').forEach(el=>el.onchange=()=>{
  const id=el.dataset.check,checked=el.checked
  changeProgress(id,()=>{b.done[id]=checked;delete b.doneRuns[id]})
 })
 $$('[data-run]').forEach(el=>el.onclick=()=>{
  const [id,index]=el.dataset.run.split(':'),[j,k]=id.split('-').map(Number),i=+index
  const count=rowRuns[j][k].length
  changeProgress(id,()=>{
   const selected=chartRunSelection(b,id,count)
   if(selected.has(i))selected.delete(i);else selected.add(i)
   b.done[id]=selected.size===count
   if(b.done[id]||!selected.size)delete b.doneRuns[id]
   else b.doneRuns[id]=[...selected].sort((a,z)=>a-z)
  })
 })
 $$('[data-line]').forEach(el=>el.onclick=()=>{
  let raw=b.source.split('\n'),i=+el.dataset.line,p=raw.slice(0,i).reduce((n,s)=>n+s.length+1,0)
  convertStudio(b.mode)
  let field=$('#source');field.focus();field.setSelectionRange(p,p+raw[i].length)
  field.scrollTop=i*parseFloat(getComputedStyle(field).lineHeight)
 })
 $$('[data-fix]').forEach(el=>el.onclick=()=>{
  const index=+el.dataset.fix,r=rows.find(r=>r.line===index)
  if(!confirm('표기된 '+r.target+'코에 맞춰 '+r.fix+'로 바꿀까요? 늘림·줄임 위치는 원본과 다를 수 있어요.'))return
  const list=b.source.split('\n')
  if(!b.original)b.original=b.source
  list[index]=r.i+'단: '+r.fix+' ['+r.target+'] ; 수정안 적용'+(r.note?' · '+r.note:'')
  b.source=list.join('\n');changeBook(b);showChart(b,back)
 })
 if(blocks){
  const graphs=$$('.graph')
  function redraw(i){
   const svg=graphs[i],top=view.scrollTop,left=svg.parentNode.scrollLeft,dy=svg.parentNode.scrollTop
   const fitted=svg.closest('.gridArea').classList.contains('fit'),notes=$('#printNotes').checked
   showChart(b,back,fitted);view.scrollTop=top;$('#printNotes').checked=notes
   const frame=$$('.graph')[i].parentNode;frame.scrollLeft=left;frame.scrollTop=dy
  }
  $$('[data-yarn]').forEach(button=>button.onclick=()=>{
   b.brush=+button.dataset.yarn
   $$('[data-yarn]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)))
  })
  $$('[data-dye]').forEach(input=>input.onchange=()=>{
   b.palette[+input.dataset.dye]=input.value
   redraw(0)
  })
  graphs.forEach((svg,i)=>{
   svg.classList.add('clickMesh')
   svg.onclick=e=>{
    let point=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    let w=svg.viewBox.baseVal.width,h=svg.viewBox.baseVal.height
    if(point.x<=40||point.y<=25||point.x>=w-40||point.y>=h-25)return
    const x=cols-1-Number(svg.dataset.gridX)-Math.floor((w-40-point.x)/24)
    const y=rows.length-1-Number(svg.dataset.gridY)-Math.floor((h-25-point.y)/24)
    if(color){
     const index=y*(cols+1)+x,letter='ABCDEFGH'[b.brush||0]
     if(b.source[index]===letter)return
     b.source=b.source.slice(0,index)+letter+b.source.slice(index+1)
     delete b.done['0-'+(rows.length-1-y)];delete b.doneRuns['0-'+(rows.length-1-y)]
     redraw(i);return
    }
    if(x<1||y<2||x>=cols-1||y>=rows.length-1)return toast('추가한 테두리는 원문 수정에서 변경하세요.')
    const raw=rows.slice().reverse().slice(2,-1).map(r=>r.ops.slice(1,-1).reverse().map(v=>v==='B'?'#':'.'))
    if(!b.original)b.original=b.source
    raw[y-2][x-1]=raw[y-2][x-1]==='#'?'.':'#'
    b.source=raw.map(line=>line.join('')).join('\n')
    changeBook(b);redraw(i)
   }
  })
 }
}

