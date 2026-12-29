'use strict'

// The padded frame owns the drag. Coordinates are pixel edges in the image,
// so a drag between opposite margins includes the last column and row.
function bindFrame(canvas,preview,commit){
 const frame=canvas.parentElement
 let drag=null
 function point(event){
  const r=canvas.getBoundingClientRect()
  return [limit(Math.round((event.clientX-r.left)*canvas.width/r.width),0,canvas.width),
          limit(Math.round((event.clientY-r.top)*canvas.height/r.height),0,canvas.height)]
 }
 function selection(e){
  const [a,b]=drag.start,[x,y]=point(e),w=Math.abs(x-a),h=Math.abs(y-b)
  return w>=5&&h>=5?{x:Math.min(a,x),y:Math.min(b,y),w,h}:null
 }
 frame.onpointerdown=e=>{
  if(e.button!==0||drag||frame.closest('[aria-busy=true]'))return
  drag={id:e.pointerId,start:point(e)}
  frame.setPointerCapture(e.pointerId)
  frame.classList.add('dragging')
 }
 frame.onpointermove=e=>{if(e.pointerId===drag?.id)preview(selection(e))}
 function finish(e,cancel){
  if(e.pointerId!==drag?.id)return
  const box=cancel?null:selection(e)
  drag=null
  frame.classList.remove('dragging')
  if(box)commit(box)
  else preview(null)
 }
 frame.onpointerup=e=>finish(e,false)
 frame.onpointercancel=frame.onlostpointercapture=e=>finish(e,true)
}

const photoTools=(()=>{
 const ranges=[['light','밝기',-80,80],['contrast','대비',-80,100],['sharp','선명도',0,100]]
 function defaults(){return {light:0,contrast:0,sharp:0,mono:false,paper:false}}
 function controls(photo=false){
  return `<div class="retouch">
   <div class="retouchTop"><strong>화질 보정</strong>
   <button type="button" id="autoFix">자동 보정</button>
   <button type="button" id="tune" aria-expanded="false" aria-controls="adjustments">세부 조절</button>
   <button type="button" id="resetFix">초기화</button></div>
   <div id="adjustments" hidden>
    ${ranges.map(([key,name,min,max])=>`<label>${name}<input type="range" data-adjust="${key}" min="${min}" max="${max}" value="0"><output></output></label>`).join('')}
    ${photo?'':'<div class="row"><label><input type="checkbox" id="paper">종이 그림자 완화</label><label><input type="checkbox" id="mono">흑백 문서</label></div>'}
   </div>
   <div class="subtle" id="tuneInfo" role="status"></div>
  </div>`
 }
 // A sampled histogram resists isolated dark flecks and specular highlights.
 function automatic(canvas,photo){
  const {width:w,height:h}=canvas
  const sample=document.createElement('canvas'),ratio=Math.min(1,480/Math.max(w,h))
  sample.width=Math.max(1,Math.round(w*ratio));sample.height=Math.max(1,Math.round(h*ratio))
  const ctx=sample.getContext('2d');ctx.drawImage(canvas,0,0,sample.width,sample.height)
  const data=ctx.getImageData(0,0,sample.width,sample.height).data
  const hist=new Uint32Array(256)
  let count=0
  for(let i=0;i<data.length;i+=4)if(data[i+3]>128){
   hist[(data[i]*77+data[i+1]*150+data[i+2]*29)>>8]++;count++
  }
  function percentile(p){
   let sum=0
   for(let i=0;i<256;i++)if((sum+=hist[i])>=count*p)return i
   return 255
  }
  const low=percentile(.015),high=percentile(.98)
  const contrast=limit(Math.round((226/Math.max(1,high-low)-1)*100),photo?6:18,photo?36:90)
  const light=photo?limit(Math.round((255-low-high)*.34),-30,35):
   limit(Math.round(244-(high-128)*(1+contrast/100)-128),0,60)
  const paper=!photo&&high-low<220
  return {contrast,light:paper?0:light,sharp:photo?32:55,mono:false,paper}
 }
 // Compute the local paper brightness on a small copy to remove uneven light.
 // Never sample the selection overlay or the editor's outer padding.
 function background(src){
  const w=src.width,h=src.height,small=document.createElement('canvas')
  small.width=Math.max(1,Math.round(w/16));small.height=Math.max(1,Math.round(h/16))
  const ctx=small.getContext('2d')
  ctx.imageSmoothingQuality='high';ctx.drawImage(src,0,0,small.width,small.height)
  const pixels=ctx.getImageData(0,0,small.width,small.height)
  let values=pixels.data,copy=values.slice()
  for(let y=0;y<small.height;y++)for(let x=0;x<small.width;x++){
   let peak=0
   for(let j=Math.max(0,y-2);j<=Math.min(y+2,small.height-1);j++)
    for(let k=Math.max(0,x-2);k<=Math.min(x+2,small.width-1);k++){
     let i=4*(j*small.width+k)
     peak=Math.max(peak,(copy[i]+2*copy[i+1]+copy[i+2])/4)
    }
   let i=4*(y*small.width+x)
   values[i]=values[i+1]=values[i+2]=peak
  }
  ctx.putImageData(pixels,0,0)
  const full=document.createElement('canvas');full.width=w;full.height=h
  const fc=full.getContext('2d');fc.drawImage(small,0,0,w,h)
  return fc.getImageData(0,0,w,h).data
 }
 function process(src,settings){
  const {light,contrast,sharp,mono,paper}=settings
  if(!light&&!contrast&&!sharp&&!mono&&!paper)return null
  const w=src.width,h=src.height,canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d')
  ctx.drawImage(src,0,0)
  const pixels=ctx.getImageData(0,0,w,h),a=pixels.data
  const back=paper?background(src):null
  const luma=new Uint8Array(w*h),strength=sharp/50,gain=1+contrast/100
  for(let i=0,j=0;i<a.length;i+=4,j++)luma[j]=(a[i]*77+a[i+1]*150+a[i+2]*29)>>8
  for(let y=0,i=0,j=0;y<h;y++)for(let x=0;x<w;x++,i+=4,j++){
   let v=luma[j],neighbours=(luma[x?j-1:j]+luma[x<w-1?j+1:j]+luma[y?j-w:j]+luma[y<h-1?j+w:j])/4
   let detail=strength*(v-neighbours)
   const lift=back?Math.max(0,248-back[i])*Math.min(1,v/Math.max(80,back[i])):0
   const offset=light+(paper?238:128)*(1-gain)+(detail+lift)*gain
   if(mono)a[i]=a[i+1]=a[i+2]=v*gain+offset>=156?255:0
   else{a[i]=a[i]*gain+offset;a[i+1]=a[i+1]*gain+offset;a[i+2]=a[i+2]*gain+offset}
  }
  ctx.putImageData(pixels,0,0)
  return canvas
 }
 function bind(item,refresh,photo=false){
  const panel=$('#adjustments'),info=$('#tuneInfo'),toggle=$('#tune')
  item.tuning??=defaults()
  function sync(){
   for(const el of $$('[data-adjust]')){
    el.value=item.tuning[el.dataset.adjust]
    el.nextElementSibling.textContent=el.value
   }
   if(!photo)for(const k of ['paper','mono'])$('#'+k).checked=item.tuning[k]
   $('#autoFix').classList.toggle('applied',!!item.adjusted)
   info.textContent=item.adjusted?(photo?'보정한 사진으로 윤곽을 계산했어요.':'보정한 화면을 기준으로 다시 읽어 주세요.'):''
  }
  let pending
  function apply(){
   clearTimeout(pending)
   if(!panel.isConnected)return
   item.adjusted=process(item.canvas,item.tuning)
   refresh();sync()
  }
  toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden))}
  $('#autoFix').onclick=()=>{item.tuning=automatic(item.canvas,photo);apply()}
  $('#resetFix').onclick=()=>{item.tuning=defaults();apply()}
  panel.oninput=e=>{
   e.stopPropagation()
   const el=e.target
   if(el.type==='checkbox')item.tuning[el.id]=el.checked
   else{item.tuning[el.dataset.adjust]=+el.value;el.nextElementSibling.textContent=el.value}
   clearTimeout(pending);pending=setTimeout(apply,55)
  }
  panel.onchange=e=>{e.stopPropagation();apply()}
  sync()
 }
 return {controls,bind}
})()
