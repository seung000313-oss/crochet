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

