'use strict'
// All graphics are generated from saved pattern geometry locally; never upload a photograph.
const Exhibition=(()=>{
 const pending=new Map(),PRE='exhibit-previews',GALLERY='exhibits',palette=['#ad7459','#8fa398','#bd9c6d','#a292b0','#72969d']
 const safeColor=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#b08c77'
 const num=(v,fallback=1)=>Number.isFinite(+v)?Math.max(.01,+v):fallback
 function info(p){
  try{
   if(p.converted){
    const groups=chartGroups(p)
    return {groups,keys:groups.flatMap((g,i)=>g.rows.map((_,j)=>i+'-'+j)),kind:p.mode==='color'?'짧은뜨기 배색':p.mode==='filet'?'방안뜨기':'기호 도안'}
   }
   const groups=p.parts.map(q=>({part:q,rows:rounds(q,p)}))
   return {groups,keys:groups.flatMap((g,i)=>Array.from({length:g.part.qty},(_,j)=>g.rows.map(r=>i+'-'+r.i+(j?':'+j:''))).flat()),kind:'사진 추정 도안'}
  }catch{return {keys:[],groups:[],kind:'도안'}}
 }
 function status(p,known){
  const data=known||info(p),total=data.keys.length,done=data.keys.filter(k=>Boolean(p.done?.[k])).length
  return {total,done,percent:total?Math.floor(done*100/total):0}
 }
 function fingerprint(p){
  const src=JSON.stringify(p.converted?[p.mode,p.source,p.uk,p.filled,p.palette]:[p.height,p.stitches,p.rows,p.parts]),str=src||''
  let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619)
  return (h>>>0).toString(36)
 }
 function graphic(p,data){
  const svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 280" width="320" height="280">','<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#f5efe3"/><stop offset="1" stop-color="#e4d6c0"/></linearGradient><linearGradient id="shade"><stop stop-color="#302316" stop-opacity=".4"/><stop offset=".36" stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-color="#281c0e" stop-opacity=".24"/></linearGradient></defs>','<rect width="320" height="280" rx="14" fill="url(#bg)"/><ellipse cx="160" cy="241" rx="116" ry="23" fill="#514332" opacity=".12"/><path d="M45 225 Q160 275 275 225 V239 Q160 282 45 239Z" fill="#b19a7b"/><ellipse cx="160" cy="225" rx="115" ry="21" fill="#e6d7bc" stroke="#b9a58a"/>']
  function row(cx,cy,rx,ry,c){
   if(rx<.2)return
   let line='<ellipse cx="'+cx.toFixed(2)+'" cy="'+cy.toFixed(2)+'" rx="'+rx.toFixed(2)+'" ry="'+ry.toFixed(2)+'" fill="'
   svg.push(line+c+'"/>',line+'url(#shade)" stroke="#624d39" stroke-opacity=".22" stroke-width=".5"/>')
   if(rx>6){let steps=Math.min(6,Math.ceil(rx/9));for(let j=0;j<steps;j++){let x=cx-rx+rx*2*(j+.5)/steps;svg.push('<path d="M'+(x-1).toFixed(1)+' '+cy.toFixed(1)+'l1.5 '+Math.max(1,ry*.72).toFixed(1)+' 1.5 -'+Math.max(1,ry*.72).toFixed(1)+'" fill="none" stroke="#fff8e4" stroke-opacity=".24" stroke-width=".65"/>')}}
  }
  if(p.mode==='color'&&p.converted){
   const rows=data.groups[0].rows,w=rows[0].ops.length,h=rows.length,u=Math.min(218/w,172/h)
   const paths=p.palette.map(()=>'')
   p.source.split('\n').forEach((line,y)=>{
    for(const run of line.matchAll(/(.)\1*/g)){
     paths[run[0].charCodeAt(0)-65]+='M'+run.index+' '+y+'h'+run[0].length+'v1H'+run.index+'Z'
    }
   })
   svg.push('<g shape-rendering="crispEdges" transform="translate('+(160-w*u/2)+' '+(224-h*u)+') scale('+u+')">')
   paths.forEach((d,i)=>{if(d)svg.push('<path fill="'+safeColor(p.palette[i])+'" d="'+d+'"/>')})
   svg.push('</g>')
  }else if(p.mode==='filet'&&p.converted){
   const rows=data.groups[0].rows.slice().reverse(),n=rows.length,m=rows[0].ops.length,u=Math.min(218/m,172/n),w=u*m,h=u*n,x=160-w/2,y=224-h
   svg.push('<g transform="translate('+x.toFixed(2)+' '+y.toFixed(2)+')"><rect width="'+w.toFixed(2)+'" height="'+h.toFixed(2)+'" rx="2" fill="#be9f79"/>')
   svg.push('<g transform="scale('+u.toFixed(4)+')"><rect width="'+m+'" height="'+n+'" fill="#8c7357"/>')
   for(let j=0;j<n;j++){const cells=rows[j].ops.slice().reverse();let start=-1,segments=[];for(let i=0;i<=m;i++){if(cells[i]==='B'){if(start<0)start=i}else if(start>=0){segments.push('M'+start+' '+j+'h'+(i-start)+'v1h-'+(i-start)+'Z');start=-1}}if(segments.length)svg.push('<path d="'+segments.join('')+'" fill="#efe1bf"/>')}
   svg.push('</g>')
   svg.push('</g>')
  }else if(!p.converted&&data.groups.length){
   const groups=data.groups,totalCopies=groups.reduce((n,g)=>n+Math.min(20,num(g.part.qty)),0),sampleBudget=Math.max(2,Math.min(50,Math.floor(650/totalCopies))),hasBoxes=groups.every(g=>g.part.box&&Number.isFinite(g.part.box.x)&&Number.isFinite(g.part.box.y))
   let minX=0,minY=0,maxX=1,maxY=1
   if(hasBoxes){minX=Math.min(...groups.map(g=>g.part.box.x));minY=Math.min(...groups.map(g=>g.part.box.y));maxX=Math.max(...groups.map(g=>g.part.box.x+g.part.box.w));maxY=Math.max(...groups.map(g=>g.part.box.y+g.part.box.h))}
   const scale=Math.min(222/Math.max(1,maxX-minX),190/Math.max(1,maxY-minY)),ox=160-(maxX+minX)*scale/2,oy=221-maxY*scale
   groups.forEach((g,i)=>{
    const q=g.part,b=q.box,c=safeColor(q.color),rs=g.rows,peak=Math.max(1,...rs.map(r=>r.total)),copies=Math.min(20,num(q.qty)),fallbackSize=182/Math.max(1,Math.ceil(Math.sqrt(groups.length)))
    for(let k=0;k<copies;k++){const center=hasBoxes?ox+(b.x+b.w/2)*scale:70+(i%3)*85,cy=hasBoxes?oy+(b.y+b.h)*scale:217-Math.floor(i/3)*fallbackSize
      const width=hasBoxes?b.w*scale:fallbackSize*.8,height=hasBoxes?b.h*scale:fallbackSize,offset=copies===1?0:(k-(copies-1)/2)*Math.min(width*.45,20)
      const stride=Math.max(1,Math.ceil(rs.length/sampleBudget)),dy=height/Math.max(1,rs.length)
      for(let j=0;j<rs.length;j+=stride){let r=rs[j],rx=width*.48*r.total/peak;row(center+offset,cy-j*dy,rx,Math.min(13,rx*.13)+dy*.52*stride,c)}
    }
   })
  }else{
   const groups=data.groups.slice(0,16),columns=Math.min(3,Math.ceil(Math.sqrt(groups.length))),nRows=Math.ceil(groups.length/columns),cw=222/columns,ch=185/nRows
   groups.forEach((g,i)=>{
    let rs=g.rows,peak=Math.max(1,...rs.map(r=>num(r.made||r.target))),cx=49+cw*(i%columns+.5),cy=221-ch*Math.floor(i/columns),dy=ch*.82/Math.max(1,rs.length),stride=Math.max(1,Math.ceil(rs.length/50))
    for(let j=0;j<rs.length;j+=stride){let r=rs[j],rx=cw*.42*num(r.made||r.target)/peak;row(cx,cy-j*dy,rx,Math.min(rx*.14,7)+dy*.5*stride,palette[i%palette.length])}
   })
  }
  svg.push('</svg>')
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.join(''))
 }
 function prepare(p,known){
  const data=known||info(p),key=fingerprint(p),cache=read(PRE,{})
  if(cache[p.id]?.key===key)return cache[p.id]
  const entry={key,kind:data.kind,image:graphic(p,data),preparedAt:new Date().toISOString()}
  // Limit temporary previews, not completed works.
  cache[p.id]=entry
  while(Object.keys(cache).length>16)delete cache[Object.keys(cache).find(k=>k!==p.id)]
  write(PRE,cache);return entry
 }
 function sync(p,{notify=false,silent=false}={}){
  if(!p.id)return
  const data=info(p),s=status(p,data)
  if(!s.total||s.done<Math.ceil(.9*s.total))return
  if(read(GALLERY,[]).some(e=>e.id===p.id))return
  if(s.done===s.total){
   const entry=prepare(p,data),records=read(GALLERY,[])
   if(write(GALLERY,[{...entry,id:p.id,title:p.title,completedAt:new Date().toISOString(),rows:s.total},...records])){
    const cache=read(PRE,{});delete cache[p.id];write(PRE,cache)
    if(notify)toast('뜨개 전시실에 작품이 추가되었습니다')
   }
  }else if(!pending.has(p.id)){
   const task=()=>{pending.delete(p.id);const current=read('projects',[]).find(r=>r.id===p.id);if(current&&!read(GALLERY,[]).some(e=>e.id===p.id)){const x=status(current);if(x.total&&x.done>=Math.ceil(.9*x.total)&&x.done<x.total)prepare(current)}}
   const token=window.requestIdleCallback?requestIdleCallback(task,{timeout:1200}):setTimeout(task,120)
   pending.set(p.id,token)
  }
 }
 function restore(){read('projects',[]).forEach(p=>sync(p,{silent:true}))}
 function rename(id,title){const list=read(GALLERY,[]),rec=list.find(e=>e.id===id);if(rec){rec.title=title;write(GALLERY,list)}}
 function label(p){const s=status(p);return '완료 '+s.done+'/'+s.total+'단 ('+s.percent+'%)'}
 function stage(p){const s=status(p);return s.percent===100?'전시 완료':s.percent>=90?'조형물 준비 중 · 전시 예정':s.percent+'%'}
 function open(){
  restore();const records=read(GALLERY,[])
  show('뜨개 전시실',`<div class="exhibit-header"><span>완성한 작품</span><strong>${records.length}점</strong></div><p class="subtle">도안의 윤곽·단별 코 수에서 만든 조형물입니다. 실제 실물의 재질·배색·조립은 다를 수 있어요.</p>
   ${records.length?`<div class="exhibit-grid">${records.map((r,i)=>`<button class="exhibit-card" data-exhibit="${i}"><img src="${escapeHtml((r.image||'').startsWith('data:image/svg+xml;charset=utf-8,')?r.image:'')}" alt=""><strong>${escapeHtml(r.title)}</strong><small>${escapeHtml(r.kind)} · ${r.rows}단</small></button>`).join('')}</div>`:'<div class="exhibit-empty"><strong>첫 작품을 기다리는 중이에요.</strong><p>진도 90%부터 도안 기반 조형물을 이 기기에서 준비하고 모든 단을 마치면 전시됩니다.</p></div>'}
   <div class="actions">${btn('exhibitArchive','내 도안 열기','primary')}</div>`,null,true)
  $('#exhibitArchive').onclick=archive
  $$('[data-exhibit]').forEach(b=>b.onclick=()=>{const r=records[+b.dataset.exhibit];show('작품 전시',`<div class="exhibit-detail"><img src="${escapeHtml((r.image||'').startsWith('data:image/svg+xml;charset=utf-8,')?r.image:'')}" alt="도안 기반 작품 조형물"><h2>${escapeHtml(r.title)}</h2><p>${escapeHtml(r.kind)} · ${r.rows}단 완료</p><p class="subtle">완료일 ${escapeHtml(new Date(r.completedAt).toLocaleDateString('ko-KR'))}</p><p class="note">도안 기반 추정 조형물입니다. 사진이 없는 경우 색은 전시용 예시 색상이며 조립 위치는 확정할 수 없습니다.</p></div>`,open,true)})
 }
 return {info,status,sync,restore,rename,label,stage,open}
})()
function exhibition(){Exhibition.open()}
