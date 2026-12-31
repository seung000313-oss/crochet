'use strict'
// Numbers run from the lower right. Each square denotes one operation.
const stitchGrid=(()=>{
 const strokes={
  X:'M6 6L18 18M18 6L6 18', MR:'M6 6L18 18M18 6L6 18',
  V:'M5 5L12 19L19 5', A:'M5 19L12 5L19 19',
  C:'M4 12a8 4 0 1 0 16 0a8 4 0 1 0 -16 0',
  S:'M10 12h4M11 11h2M11 13h2',
  H:'M6 4h12M12 4V20',D:'M6 4h12M12 4V20M8 10l8 4',T:'M6 4h12M12 4V20M8 8l8 4M8 12l8 4'
 }
 const swatches={V:'#006951',A:'#b63440',C:'#305db3',D:'#4954ac',H:'#844ca0',T:'#994c18'}
 function panel(rows,offset,n,offsetY){
  let width=n*24+80,height=rows.length*24+50,xEnd=width-40,yEnd=height-25
  let art='',lines='',numbers='',ticks=''
  function digit(x,y,v,cls=''){return '<text class="'+cls+'" x="'+x+'" y="'+y+'">'+v+'</text>'}
  for(let j=0;j<=n;j++){
   let x=xEnd-24*j
   lines+='<path class="'+(j%5===0?'heavy':'light')+'" d="M'+x+' 25V'+yEnd+'"/>'
   let v=j+offset
   if(j&&(v===1||v%5===0||j===n&&n%5!==1)){
    numbers+=digit(x+12,14,v)+digit(x+12,height-11,v)
   }
  }
  for(let j=0;j<=rows.length;j++){
   let y=yEnd-j*24
   lines+='<path class="'+(j%5===0?'heavy':'light')+'" d="M40 '+y+'H'+xEnd+'"/>'
   if(j===rows.length)break
   const r=rows[j],ops=r.ops.slice(offset,offset+n)
   const num=r.i??(j+1+offsetY),warning=r.issues?.length||r.estimate
   const cls=warning?'flag':num%5===0||num===1?'':'minor'
   ticks+=digit(19,y-11,num,cls)+digit(width-19,y-11,num,cls)
   if(ops.length<n)art+='<rect x="40" y="'+(y-24)+'" width="'+(n-ops.length)*24+'" height="24" fill="#e9edf4"/>'
   if(warning&&ops.length)art+='<rect x="'+(xEnd-24*ops.length)+'" y="'+(y-24)+'" width="'+(ops.length*24)+'" height="24" fill="#fff2cd"/>'
   ops.forEach((op,k)=>{
    if(r.palette){
     const color=r.palette[op.charCodeAt(0)-65],rgb=parseInt(color.slice(1),16)
     const dark=(rgb>>16)*.299+((rgb>>8)&255)*.587+(rgb&255)*.114<138
     const x=xEnd-24*(k+1)
     art+='<rect x="'+x+'" y="'+(y-24)+'" width="24" height="24" fill="'+color+'"/>'
     art+='<text x="'+(x+12)+'" y="'+(y-11)+'" style="font: bold 13px Arial;fill:'+(dark?'#fff':'#162448')+';fill-opacity:.77">'+op+'</text>'
     return
    }
    if(op==='B'||op==='O'){
     if(op==='B')art+='<rect x="'+(xEnd-24*(k+1)+3)+'" y="'+(y-21)+'" width="18" height="18" fill="#1e2845"/>'
     return
    }
    art+='<path stroke="'+(swatches[op]||'#191c38')+'" transform="translate('+(xEnd-24*(k+1))+' '+(y-24)+')" d="'+strokes[op]+'"/>'
   })
  }
  const dense=rows.length>55||n>45
  return '<svg class="graph'+(dense?' dense':'')+'" data-grid-x="'+offset+'" data-grid-y="'+offsetY+'" xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="오른쪽부터 '+(offset+1)+'~'+(offset+n)+'칸, 아래부터 '+rows[0].i+'~'+rows.at(-1).i+'단"><rect width="100%" height="100%" fill="white"/><g fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+art+'</g><g>'+lines+'</g><g>'+numbers+ticks+'</g></svg>'
 }
 return function(rows){
  const cols=Math.max(0,...rows.map(r=>r.ops.length))
  if(!cols)return '<p class="warn">읽을 수 있는 기호가 없습니다. 원문을 보고 뜨는 순서를 적어 주세요.</p>'
  let html=''
  // Count the motif before adding its one-sided and two-sided filet borders.
  const filet=!rows[0].palette&&rows[0].ops.some(op=>op==='B'||op==='O')
  const h=filet&&rows.length<=123?123:120,w=filet&&cols<=62?62:60
  for(let i=0;i<rows.length;i+=h){
   let slice=rows.slice(i,i+h),max=Math.max(...slice.map(r=>r.ops.length))
   for(let j=0;j<max;j+=w){
    const n=Math.min(w,max-j)
    html+='<div class="graphPart">'+(cols>w||rows.length>h?'<b>'+slice[0].i+'~'+slice.at(-1).i+'단 · '+(j+1)+'~'+(j+n)+'칸</b>':'')+'<div class="graphFrame">'+panel(slice,j,n,i)+'</div></div>'
   }
  }
  return html
 }
})()
function alignGrids(root){
 root.querySelectorAll('.graphFrame').forEach(el=>{el.scrollLeft=el.scrollWidth;el.scrollTop=el.scrollHeight})
}

// Keep the small progress table out of the one-sheet layout. Build it only
// for printing, from the same operations and page boundaries as the screen.
function setupSheetPrinting(title,groups){
 const button=$('#chartPrint'),withNotes=$('#printNotes')
 function sheets(){
  if(!button.isConnected||!room.open||withNotes.checked||$('#printSheets'))return
  const out=document.createElement('div')
  out.id='printSheets'
  for(const g of groups){
   const part=document.createElement('div')
   part.innerHTML=stitchGrid(g.rows)
   const panels=part.querySelectorAll('.graphPart')
   panels.forEach(panel=>{
    const page=document.createElement('section'),svg=panel.querySelector('svg')
    page.className='gridPage'
    const heading=document.createElement('h3')
    heading.textContent=title()+' · '+g.name
    const caption=document.createElement('p')
    caption.textContent=(panels.length>1?svg.getAttribute('aria-label'):Math.max(...g.rows.map(r=>r.ops.length))+'칸 × '+g.rows.length+'단')+'　'+g.legend
    page.append(heading,caption,svg)
    out.append(page)
   })
  }
  if(out.childElementCount)view.append(out)
 }
 window.onbeforeprint=sheets
 window.onafterprint=()=>$('#printSheets')?.remove()
 button.onclick=()=>window.print()
}
function printControls(full=false){
 return '<label class="noprint printNotes"><input id="printNotes" type="checkbox" '+(full?'checked':'')+'>단별 설명 포함</label>'+btn('chartPrint','인쇄 / PDF')
}


// Per-diagram zoom: one SVG, one compositor transform, no chart rebuild or
// save writes while moving. Native one-finger scroll is kept for panning.
const ChartZoom=(()=>{
 const instances=new WeakMap()
 const clamp=(x,a,z)=>Math.min(z,Math.max(a,x))
 function attachFrame(frame,expanded){
  if(instances.has(frame))return instances.get(frame)
  const svg=frame.querySelector('.graph')
  if(!svg)return null
  const nativeW=svg.viewBox.baseVal.width,nativeH=svg.viewBox.baseVal.height
  const controls=document.createElement('div')
  controls.className='chartZoomControls noprint'
  controls.innerHTML='<button type="button" data-z="-1" aria-label="그림 도안 축소">−</button><button type="button" data-z="0" aria-label="그림 도안 원래 크기">100%</button><button type="button" data-z="1" aria-label="그림 도안 확대">+</button>'
  frame.before(controls)
  const stage=document.createElement('div')
  stage.className='chartZoomStage'
  frame.append(stage);stage.append(svg);frame.classList.add('chartZoomFrame')
  let bw=1,bh=1,vw=1,vh=1,scale=1,ox=0,oy=0,maxZoom=8,raf=0,pending=null,pinch=null,blockUntil=0,firstTouch=null,rasterScale=1,settleTimer=0,windowH=0
  const indicator=controls.querySelector('[data-z="0"]')
  function point(clientX,clientY){
   const box=frame.getBoundingClientRect()
   return {x:clientX-box.left-frame.clientLeft,y:clientY-box.top-frame.clientTop}
  }
  function anchor(x,y){
   return {u:(frame.scrollLeft+x-ox)/scale,v:(frame.scrollTop+y-oy)/scale,x,y}
  }
  function measure(){
   vw=Math.max(1,frame.clientWidth);windowH=window.innerHeight
   const fit=Math.min(1,vw/nativeW,Math.max(100,window.innerHeight*.72)/nativeH)
   bw=nativeW*fit;bh=nativeH*fit
   // A stable viewing window; zoom creates scrollable space, not page zoom.
   frame.style.height=Math.ceil(bh+frame.clientTop*2)+'px'
   vh=Math.ceil(bh)
   maxZoom=Math.max(8,Math.min(16,1/fit))
   svg.style.width=bw*rasterScale+'px';svg.style.height=bh*rasterScale+'px'
  }
  function render(value,a){
   if(!Number.isFinite(value))return
   scale=clamp(value,.75,maxZoom)
   const sw=bw*scale,sh=bh*scale
   const width=Math.max(vw,Math.ceil(sw)),height=Math.max(vh,Math.ceil(sh))
   ox=Math.max(0,(width-sw)/2);oy=Math.max(0,(height-sh)/2)
   stage.style.width=width+'px';stage.style.height=height+'px'
   svg.style.transform='translate('+ox+'px,'+oy+'px) scale('+(scale/rasterScale)+')'
   if(a){frame.scrollLeft=ox+a.u*scale-a.x;frame.scrollTop=oy+a.v*scale-a.y}
   indicator.textContent=Math.round(scale*100)+'%'
   controls.querySelector('[data-z="-1"]').disabled=scale<=.7501
   controls.querySelector('[data-z="1"]').disabled=scale>=maxZoom-.001
   frame.dataset.zoom=String(scale)
   frame.classList.toggle('zoomed',sw>vw+1||sh>vh+1)
  }
  // Avoid blurry cached SVGs after a gesture: rasterize at the final scale
  // once, not for every incoming touch/wheel event.
  function settle(){
   clearTimeout(settleTimer);settleTimer=0
   if(!frame.isConnected)return
   rasterScale=scale
   svg.style.width=bw*rasterScale+'px';svg.style.height=bh*rasterScale+'px'
   svg.style.transform='translate('+ox+'px,'+oy+'px)'
   svg.style.willChange='auto'
  }
  function flush(){
   if(raf)cancelAnimationFrame(raf)
   raf=0
   if(pending){const p=pending;pending=null;render(p.scale,p.anchor)}
  }
  function queue(value,a){
   svg.style.willChange='transform'
   pending={scale:value,anchor:a}
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(pending){const p=pending;pending=null;render(p.scale,p.anchor)}})
  }
  function set(value){
   flush();render(value,anchor(vw/2,vh/2));settle()
  }
  function fit(big=false){
   flush();render(big?Math.min(maxZoom,nativeW/bw):1)
   frame.scrollLeft=frame.scrollWidth;frame.scrollTop=frame.scrollHeight;settle()
  }
  function snapshot(){flush();return {scale,left:frame.scrollLeft,top:frame.scrollTop}}
  function restore(s){if(!s)return;flush();render(s.scale);frame.scrollLeft=s.left;frame.scrollTop=s.top;settle()}
  function resize(){
   if(!frame.isConnected||!frame.clientWidth||Math.abs(frame.clientWidth-vw)<2&&Math.abs(window.innerHeight-windowH)<48)return
   flush();const old=anchor(vw/2,vh/2),oldW=bw,oldH=bh
   measure();render(scale,{u:old.u*bw/oldW,v:old.v*bh/oldH,x:vw/2,y:vh/2});settle()
  }
  function pair(touches){
   const a=touches[0],b=touches[1]
   return {...point((a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2),distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
  }
  frame.addEventListener('touchstart',e=>{
   if(e.touches.length===1){firstTouch={x:e.touches[0].clientX,y:e.touches[0].clientY};return}
   if(e.touches.length!==2)return
   e.preventDefault();flush()
   const m=pair(e.touches);pinch={distance:Math.max(1,m.distance),scale,anchor:anchor(m.x,m.y)}
   blockUntil=performance.now()+350
  },{passive:false})
  frame.addEventListener('touchmove',e=>{
   if(e.touches.length===2){
    e.preventDefault();const m=pair(e.touches)
    if(!pinch?.distance){flush();pinch={distance:Math.max(1,m.distance),scale,anchor:anchor(m.x,m.y)}}
    queue(pinch.scale*m.distance/pinch.distance,{...pinch.anchor,x:m.x,y:m.y})
    blockUntil=performance.now()+350
   }else if(firstTouch&&e.touches.length===1&&Math.hypot(e.touches[0].clientX-firstTouch.x,e.touches[0].clientY-firstTouch.y)>8){
    blockUntil=performance.now()+350
   }
  },{passive:false})
  function endPinch(){
   if(pinch){flush();pinch=null;blockUntil=performance.now()+350;settle()}
   firstTouch=null
  }
  frame.addEventListener('touchend',endPinch,{passive:true})
  frame.addEventListener('touchcancel',endPinch,{passive:true})
  // Safari's desktop/trackpad gesture events are local to the chart too.
  frame.addEventListener('gesturestart',e=>{
   e.preventDefault();if(pinch?.distance)return;flush();const m=point(e.clientX||frame.getBoundingClientRect().left+vw/2,e.clientY||frame.getBoundingClientRect().top+vh/2)
   pinch={scale,anchor:anchor(m.x,m.y)};blockUntil=performance.now()+350
  },{passive:false})
  frame.addEventListener('gesturechange',e=>{
   e.preventDefault();if(!pinch||pinch.distance)return
   queue(pinch.scale*e.scale,pinch.anchor)
  },{passive:false})
  frame.addEventListener('gestureend',e=>{e.preventDefault();if(!pinch?.distance)endPinch()},{passive:false})
  frame.addEventListener('wheel',e=>{
   if(!e.ctrlKey&&!e.metaKey)return
   e.preventDefault()
   const p=point(e.clientX,e.clientY),k=e.deltaMode===1?16:e.deltaMode===2?vh:1
   const next=clamp((pending?.scale??scale)*Math.exp(-e.deltaY*k*.003),.75,maxZoom)
   queue(next,anchor(p.x,p.y));clearTimeout(settleTimer);settleTimer=setTimeout(()=>{flush();settle()},120)
  },{passive:false})
  // A gesture must never accidentally toggle a stitch in the editable chart.
  frame.addEventListener('click',e=>{if(pinch||performance.now()<blockUntil){e.preventDefault();e.stopImmediatePropagation()}},true)
  controls.addEventListener('click',e=>{
   const button=e.target.closest('[data-z]');if(!button)return
   const z=+button.dataset.z
   if(!z)fit(false);else set(scale*Math.pow(1.3,z))
  })
  measure();fit(expanded)
  const api={fit,snapshot,restore,resize}
  instances.set(frame,api);return api
 }
 const each=(root,fn)=>[...root.querySelectorAll('.graphFrame.chartZoomFrame')].map(frame=>fn(instances.get(frame)))
 let resizeFrame=0
 window.addEventListener('resize',()=>{if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;each(document,api=>api?.resize())})},{passive:true})
 return {attach(root,expanded=false){root.querySelectorAll('.graphFrame').forEach(frame=>attachFrame(frame,expanded))},
  fit(root,expanded=false){each(root,api=>api?.fit(expanded))},
  snapshot(root){return each(root,api=>api?.snapshot())},
  restore(root,saved){let i=0;each(root,api=>api?.restore(saved[i++]))}}
})()
