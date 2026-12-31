'use strict'

// Use multiple samples per stitch so fine outlines survive downsampling.
const photoMotif=(()=>{
 const light=c=>.299*c[0]+.587*c[1]+.114*c[2]
 const distance=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
 function nearest(c,colors){
  let chosen=0,min=Infinity
  colors.forEach((p,i)=>{const d=distance(c,p);if(d<min){chosen=i;min=d}})
  return chosen
 }
 function mean(points){
  return [0,1,2].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length)
 }
 function palette(points,count){
  // Weight the initial colors by frequency while keeping small contrasting accents.
  const bins=new Map()
  for(const p of points){
   const key=(p[0]>>4)*256+(p[1]>>4)*16+(p[2]>>4)
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(p)
  }
  const samples=Array.from(bins.values(),bin=>({p:mean(bin),n:bin.length}))
  let colors=[]
  while(colors.length<Math.min(count,samples.length)){
   let best=-1,next
   for(const {p,n} of samples){
    const score=colors.length?n**(count<4 ? .5 : .32)*distance(p,colors[nearest(p,colors)]):n
    if(score>best){best=score;next=p}
   }
   colors.push(next)
  }
  for(let i=0;i<10;i++){
   const groups=colors.map(()=>[])
   for(const p of points)groups[nearest(p,colors)].push(p)
   const next=groups.map((g,j)=>g.length?mean(g):colors[j])
   const same=next.every((p,j)=>distance(p,colors[j])<.1)
   colors=next
   if(same)break
  }
  return colors
 }
 return function(page,{w,h,kind,ink,count,cut,reverse}){
  const src=page.adjusted||page.canvas
  const canvas=document.createElement('canvas')
  canvas.width=w*4;canvas.height=h*4
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(src,...(page.box||[0,0,src.width,src.height]),0,0,w*4,h*4)
  const data=ctx.getImageData(0,0,w*4,h*4).data,points=[],edge=[]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const block=[]
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const p=((4*y+j)*w*4+4*x+i)*4
    block.push([data[p],data[p+1],data[p+2]])
   }
   const avg=mean(block)
   if(!x||!y||x===w-1||y===h-1)edge.push(avg)
   if(ink){
    block.sort((a,b)=>light(a)-light(b))
    const amount=ink/100*Math.min(1,(light(avg)-light(block[1]))/55)
    if(amount>0)for(let i=0;i<3;i++)avg[i]+=amount*(block[1][i]-avg[i])
   }
   points.push(avg)
  }
  const bg=[0,1,2].map(i=>edge.map(c=>c[i]).sort((a,b)=>a-b)[edge.length>>1])
  const color=kind==='color'
  const colors=color?palette(points,count):[[255,255,255],[30,40,69]]
  const codes=color?'ABCDEFGH':'.#',lines=[]
  for(let y=0;y<h;y++){
   let line=''
   for(let x=0;x<w;x++){
    const p=points[y*w+x]
    const mark=kind==='shape'?distance(p,bg)>3*cut**2:light(p)<cut
    line+=codes[color?nearest(p,colors):Number(mark!==reverse)]
   }
   lines.push(line)
  }
  return {source:lines.join('\n'),palette:colors.map(c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''))}
 }
})()

function colorRows(b){
 const lines=b.source.split('\n'),colors=b.palette
 if(!Array.isArray(colors)||!colors.length||colors.length>8||colors.some(c=>!/^#[\da-f]{6}$/i.test(c))||
  !lines[0]||lines.length>120||lines[0].length>60||lines.some(s=>s.length!==lines[0].length||[...s].some(c=>!'ABCDEFGH'.slice(0,colors.length).includes(c))))throw Error('배색 도안의 크기와 색상 기호를 확인하세요.')
 return lines.reverse().map((line,k)=>{
  const ops=[...line].reverse()
  const runs=(k%2?line:ops.join('')).match(/(.)\1*/g)
  return {ops,i:k+1,palette:colors,issues:[],made:ops.length,explain:(k%2?'→ ':'← ')+runs.map(t=>t[0]+' '+t.length+'코').join(' · ')}
 })
}
function yarnTools(b){
 return '<div class="yarnTools noprint">'+b.palette.map((c,i)=>{
  const code='ABCDEFGH'[i]
  return '<div><button data-yarn="'+i+'" aria-label="'+code+' 실로 칠하기" aria-pressed="'+(i===(b.brush||0))+'">'+code+'</button><input aria-label="'+code+' 실 색상 변경" type="color" value="'+c+'" data-dye="'+i+'"></div>'
 }).join('')+'</div>'
}

let objectDraft=null
function objectStudio(){
 const state=objectDraft,page=state?.page
 show('도안 공방',workTabs('object')+`
 <div class="${page?'split convert photoPair':''}"><section>
 <h2>사물 사진으로 도안 만들기</h2>
 <p class="subtle">${page?'한 장에 여러 모습이 있다면 원하는 부분만 드래그하세요.':'일상 사진이나 캐릭터 그림을 넣고 배색, 방안뜨기, 입체 중에서 골라 보세요.'}</p>
 <input type="file" id="objectFile" accept="image/jpeg,image/png,image/webp,image/avif" style="display:none">
 <button class="drop ${page?'short':''}" id="objectDrop">${page?'다른 사진 선택':'<b>＋</b>사진 선택 · 끌어놓기 · 붙여넣기'}<small>JPG · PNG · WebP · AVIF · 최대 25MB</small></button>
 <p role="alert" id="objectError"></p>
 ${!page?'<div class="note">사진은 기기 안에서만 처리해요. 인형처럼 입체로 뜨려면 배경이 단순한 정면 사진을 골라 주세요.</div>':`
 <div class="sourcePage dragFrame"><canvas id="pageCanvas" aria-label="무늬로 바꿀 부분 선택"></canvas></div>
 <div class="pickHint">${btn('uncrop','전체 선택')}<strong id="areaSize"></strong></div>
 ${photoTools.controls()}
 </section><section>
 ${field('motifTitle','도안 이름',state.title)}
 <label class="gap">도안 종류<select id="kind">
 <option value="color">짧은뜨기 배색</option><option value="line">방안뜨기 · 선화</option>
 <option value="shape">방안뜨기 · 실루엣</option><option value="solid">입체 인형 · 윤곽 추정</option></select></label>
 <div id="flatControls">
 <div class="fields two">${number('motifW','가로 (최대 60)',state.w,1,60)}${number('motifH','세로 (최대 120)',state.h,1,120)}</div>
 <label><input type="checkbox" id="ratio"> 사진 비율 유지</label>
 <div class="fields two">
 <label id="colorControl">실 색상 수<select id="yarnCount">${[2,3,4,5,6,7,8].map(i=>'<option value="'+i+'">최대 '+i+'색</option>').join('')}</select></label>
 <label id="cutControl"><span></span><input type="range" id="cut" min="1" max="255"></label>
 <label>가는 선 살리기<input type="range" id="ink" min="0" max="100"></label></div>
 <label id="invertControl"><input type="checkbox" id="invert"> 채움과 빈칸 반전</label>
 <div class="motifPreview"><canvas id="motif" aria-label="변환 무늬 미리보기"></canvas></div>
 <strong id="dimensions" role="status"></strong></div>
 <p class="subtle" id="kindTip"></p>`}
 </section></div>
 ${page?'<div class="actions sticky">'+btn('makeMotif','도안 만들기 →','primary')+'</div>':''}`,null,!page)
 bindTabs()
 const file=$('#objectFile'),drop=$('#objectDrop'),error=$('#objectError')
 async function upload(f){
  if(!f||drop.disabled)return
  drop.disabled=true
  try{
   if(!/^image\/(jpeg|png|webp|avif)$/.test(f.type)||/\.(txt|pdf)$/i.test(f.name))throw Error('지원하는 형식의 사진 한 장을 골라 주세요.')
   const [item]=await patternReader.pages([f])
   if(!drop.isConnected||!room.open)return
   if(!item.canvas.width||!item.canvas.height)throw Error('사진 크기를 확인하세요.')
   const title=/^(image|blob|codex-clipboard-.*)(\.|$)/i.test(f.name)?'나의 사진 도안':f.name.replace(/\.[^.]+$/,'').slice(0,48)
   objectDraft={page:item,title,kind:'color',count:4,w:60,h:60,ratio:true,ink:55,line:144,shape:32,reverse:false}
   objectStudio()
  }catch(e){error.textContent=e.name==='Error'?e.message:'사진을 읽을 수 없어요. 다른 사진을 선택하세요.'}
  finally{drop.disabled=false;file.value=''}
 }
 drop.onclick=()=>file.click()
 file.onchange=()=>upload(file.files[0])
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('active')}
 drop.ondragleave=()=>drop.classList.remove('active')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('active');upload(e.dataTransfer.files[0])}
 room.onpaste=e=>{
  const image=Array.from(e.clipboardData.files).find(f=>f.type.startsWith('image/'))
  if(image){e.preventDefault();upload(image)}
 }
 if(!page)return
 const kind=$('#kind'),width=$('#motifW'),height=$('#motifH'),lock=$('#ratio'),ink=$('#ink'),cut=$('#cut'),count=$('#yarnCount'),invert=$('#invert')
 kind.value=state.kind;lock.checked=state.ratio;ink.value=state.ink;count.value=state.count;invert.checked=state.reverse
 $('#motifTitle').oninput=e=>state.title=e.target.value
 let result
 function update(){
  const color=state.kind==='color',solid=state.kind==='solid',line=state.kind==='line'
  $('#flatControls').hidden=solid
  $('#makeMotif').textContent=solid?'윤곽과 치수 조정 →':'도안 만들기 →'
  $('#kindTip').textContent=solid?'한 대상만 선택하세요. 보이지 않는 뒷면과 두께는 추정치이므로 다음 화면에서 부위와 치수를 확인해 주세요.':color?'한 칸은 짧은뜨기 한 코예요. 도안을 만든 뒤 실 색과 각 칸을 바꿀 수 있어요.':(line?'어두운 부분을 채워요.':'가장자리 배경과 색이 다른 부분을 채워요.')+' 테두리는 위 두 줄, 나머지 세 면 한 줄씩 추가돼요.'
  if(solid)return
  $('#colorControl').hidden=!color
  $('#cutControl').hidden=$('#invertControl').hidden=color
  $('#cutControl span').textContent=line?'명암 기준':'배경과의 차이'
  if(!color)cut.value=state[state.kind]
  result=photoMotif(page,{...state,cut:+cut.value})
  const c=$('#motif'),ctx=c.getContext('2d')
  c.width=state.w;c.height=state.h
  c.style.width='min(100%, '+Math.min(360,232*state.w/state.h)+'px)'
  const codes=color?'ABCDEFGH':'.#'
  result.source.split('\n').forEach((row,y)=>[...row].forEach((v,x)=>{
   ctx.fillStyle=result.palette[codes.indexOf(v)];ctx.fillRect(x,y,1,1)
  }))
  const single=new Set(result.source.replaceAll('\n','')).size===1
  $('#dimensions').textContent=(color?state.w+'코 × '+state.h+'단 · '+result.palette.length+'색':'테두리 포함 '+(state.w+2)+'칸 × '+(state.h+3)+'단')+(single?' · 한 색만 나와요. 설정을 조정하세요.':'')
 }
 function resize(vertical=false){
  const [, ,w,h]=page.box||[0,0,page.canvas.width,page.canvas.height]
  if(state.ratio){
   const scale=Math.min(vertical?state.h/h:state.w/w,60/w,120/h)
   state.w=Math.max(1,Math.round(w*scale));state.h=Math.max(1,Math.round(h*scale))
  }
  width.value=state.w;height.value=state.h;update()
 }
 for(const el of [width,height]){
  el.onchange=()=>{
   if(el.checkValidity()){state.w=+width.value;state.h=+height.value}
   resize(el===height)
  }
 }
 lock.onchange=()=>{state.ratio=lock.checked;resize()}
 kind.onchange=()=>{state.kind=kind.value;update()}
 count.onchange=()=>{state.count=+count.value;update()}
 invert.onchange=()=>{state.reverse=invert.checked;update()}
 ink.oninput=()=>{state.ink=+ink.value;update()}
 cut.oninput=()=>{state[state.kind]=+cut.value;update()}
 $('#pageCanvas').style.width='min(100%, '+320*page.canvas.width/page.canvas.height+'px)'
 let previousBox=page.box
 bindPage(page,()=>{
  if(previousBox!==page.box&&state.ratio)state.w=60
  previousBox=page.box;resize()
  if(page.adjusted)$('#tuneInfo').textContent='보정한 사진에 맞춰 다시 계산했어요.'
 })
 resize()
 $('#makeMotif').onclick=()=>{
  const title=state.title.trim()||'나의 사진 도안'
  if(state.kind==='solid'){
   const canvas=patternReader.crop(page)
   canvas.toBlob(blob=>{
    if(!blob||!drop.isConnected||!room.open)return
    studio();loadFile(new File([blob],title+'.png',{type:'image/png'}),true)
   })
   return
  }
  const mode=state.kind==='color'?'color':'filet'
  const b=drafts[mode]={...blankBook(mode),title,source:result.source,original:result.source}
  if(mode==='color')b.palette=result.palette.slice()
  showChart(b,objectStudio)
 }
}
