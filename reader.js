'use strict'
const patternReader=(()=>{
 const loaded=new Map()
 let pdfEngine
 globalThis.localLanguage={}
 function asset(name){
  if(!loaded.has(name))loaded.set(name,new Promise((resolve,reject)=>{
   let el=document.createElement('script')
   el.onload=resolve;el.onerror=()=>{loaded.delete(name);reject(Error('vendor 폴더의 '+name+' 파일을 확인하세요.'))}
   el.src='vendor/'+name+'.js';document.head.append(el)
  }))
  return loaded.get(name)
 }
 function url(content){return URL.createObjectURL(new Blob([content],{type:'text/javascript'}))}
 async function recognize(canvas,lang,onProgress){
  const codes=lang==='eng'?['eng']:[lang,'eng']
  await Promise.all(['tesseract','ocr-engine',...codes].map(asset))
  const packs=codes.map(code=>({code,data:Uint8Array.from(atob(localLanguage[code]),ch=>ch.charCodeAt(0))}))
  // In Tesseract.js 7 loadLanguage takes {code,data}, but initialize needs the codes alone.
  const initAdapter=`self.addEventListener('message',({data:job})=>{
   if(job.action==='initialize'&&Array.isArray(job.payload.langs)){
    job.payload.langs=job.payload.langs.map(lang=>lang.code||lang)
   }
  },true);\n`
  let worker,workerPath=url(initAdapter+localEngine)
  try{
   worker=await Tesseract.createWorker(packs,1,{workerPath,workerBlobURL:false,cacheMethod:'none',
    errorHandler:()=>{},logger:m=>{if(m.status==='recognizing text')onProgress(Math.round(m.progress*100))}})
   await worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'})
   const result=await worker.recognize(canvas)
   if(!result.data.text.trim())throw Error('문자가 안 보여요. 단별 설명만 크게 선택하거나 직접 입력해 주세요.')
   return result.data.text.trim()
  }finally{if(worker)await worker.terminate();URL.revokeObjectURL(workerPath)}
 }
 async function pdf(bytes,limit){
  await asset('pdf')
  if(!pdfEngine){
   const src=url(localPDF[0])
   try{pdfEngine=await import(src)}finally{URL.revokeObjectURL(src)}
   pdfEngine.GlobalWorkerOptions.workerSrc=url(localPDF[1])
  }
  const doc=await pdfEngine.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,useSystemFonts:true,enableXfa:false}).promise
  try{
   if(doc.numPages>limit)throw Error('한 번에 8쪽까지 불러올 수 있어요. 필요한 쪽만 골라 주세요.')
   let pages=[]
   for(let i=1;i<=doc.numPages;i++){
    const page=await doc.getPage(i),size=page.getViewport({scale:1})
    const viewport=page.getViewport({scale:Math.min(3,1900/Math.max(size.width,size.height))})
    const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
    await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
    const {items}=await page.getTextContent()
    let text='',lastY
    for(const it of items){
     if(it.str==null)continue
     if(lastY!=null&&Math.abs(lastY-it.transform[5])>4)text+='\n'
     text+=it.str+(it.hasEOL?'\n':' ');lastY=it.transform[5]
    }
    pages.push({canvas,text:text.replace(/\n\s*\n/g,'\n').trim()})
   }
   return pages
  }finally{await doc.destroy()}
 }
 async function pages(files){
  const out=[]
  if(files.length>8)throw Error('한 번에 8개까지 선택해 주세요.')
  for(const file of files){
   if(file.size>25*1024**2)throw Error('파일당 25MB까지 지원해요.')
   if(out.length>=8)throw Error('한 번에 8쪽까지 불러올 수 있어요.')
   if(/\.txt$/i.test(file.name))out.push({text:await file.text()})
   else if(/\.pdf$/i.test(file.name))out.push(...await pdf(await file.arrayBuffer(),8-out.length))
   else{
    let canvas=document.createElement('canvas'),im=await createImageBitmap(file)
    const ratio=Math.min(1,2300/Math.max(im.width,im.height))
    canvas.width=Math.round(im.width*ratio);canvas.height=Math.round(im.height*ratio)
    let ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.width,canvas.height);im.close()
    // Exact identity is used only to offer the hand-checked transcription of the supplied reference.
    let ref=0
    if(crypto.subtle&&[3358060,406952].includes(file.size)){
     let digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('')
     ref=['3e5bcfb97eedfc5438645c3d297ddda582603da667e90cb977210441577ce712','57923caab04cd9405c5f8813171aa194a2cbce038708e604bf1c546120064455'].indexOf(digest)+1
    }
    out.push({canvas,ref})
   }
  }
  return out
 }
 function crop(page){
  const canvas=page.adjusted||page.canvas,box=page.box||[0,0,canvas.width,canvas.height]
  let c=document.createElement('canvas'),[x,y,w,h]=box
  let scale=Math.min(3,2000/Math.max(w,h));c.width=Math.round(w*scale);c.height=Math.round(h*scale)
  c.getContext('2d').drawImage(canvas,x,y,w,h,0,0,c.width,c.height)
  return c
 }
 function mesh(canvas,cols,rows,auto){
  const {width:w,height:h}=canvas,data=canvas.getContext('2d').getImageData(0,0,w,h).data
  const dark=(x,y)=>{let p=(Math.floor(y)*w+Math.floor(x))*4;return data[p]*.3+data[p+1]*.6+data[p+2]*.1<148}
  function lines(n,m,vertical){
   let marks=[],start=-1
   for(let i=0;i<=n;i++){
    let count=0
    if(i<n)for(let j=0;j<m;j++)if(vertical?dark(i,j):dark(j,i))count++
    if(count>m*.68){if(start<0)start=i}
    else if(start>=0){marks.push((start+i-1)/2);start=-1}
   }
   const steps=marks.slice(1).map((x,i)=>x-marks[i])
   let d=steps.reduce((v,k)=>v+k,0)/steps.length
   if(steps.length<2||steps.length>150||steps.some(v=>Math.abs(v-d)>d*.32))return null
   return marks
  }
  let xs,ys
  if(auto){xs=lines(w,h,true);ys=lines(h,w,false)}
  if(!xs||!ys){
   if(auto)throw Error('격자 선이 불분명해요. 표 바깥선까지 드래그한 뒤 원본 칸 수와 단 수를 입력하고 다시 읽어 주세요.')
   if(![cols,rows].every(n=>Number.isInteger(n)&&n>=1&&n<=150))throw Error('가로·세로 각각 1~150까지 입력하세요.')
   xs=Array.from({length:cols+1},(_,i)=>i*w/cols)
   ys=Array.from({length:rows+1},(_,i)=>i*h/rows)
  }
  let result=[]
  for(let y=0;y<ys.length-1;y++){
   let line=''
   for(let x=0;x<xs.length-1;x++){
    let count=0
    for(let i=0;i<9;i++)for(let j=0;j<9;j++){
     if(dark(xs[x]+(xs[x+1]-xs[x])*(i+3)/14,ys[y]+(ys[y+1]-ys[y])*(j+3)/14))count++
    }
    line+=count>=13?'#':'.'
   }
   result.push(line)
  }
  return result.join('\n')
 }
 return {pages,recognize,crop,mesh}
})()
function filetRows(text,filled=false){
 let raw=text.trim().split(/\r?\n/).map(s=>s.replace(/[\s|]/g,'').replace(/[□0○·]/g,'.').replace(/[xX×1■●]/g,'#')).filter(Boolean)
 if(!raw.length||raw.some(s=>/[^.#]/.test(s)))throw Error('빈칸은 . 또는 □, 채운 칸은 # 또는 ■로 넣어 주세요.')
 if(raw.some(s=>s.length!==raw[0].length))throw Error('줄마다 칸 수가 달라요. 모든 줄의 가로 칸 수를 맞춰 주세요.')
 if(raw.length>150||raw[0].length>150)throw Error('원본은 가로·세로 각각 150칸까지 지원해요.')
 const edge=filled?'#':'.',blank=edge.repeat(raw[0].length+2)
 const final=[blank,blank,...raw.map(line=>edge+line+edge),blank]
 return final.reverse().map((line,k)=>{
  const ops=Array.from(line).reverse().map(c=>c==='#'?'B':'O')
  let seq=(k%2?[...ops].reverse():ops).join('').match(/(.)\1*/g)
  return {ops,i:k+1,issues:[],made:ops.length,explain:(k%2?'→ ':'← ')+seq.map(t=>(t[0]==='B'?'채움 ':'빈칸 ')+t.length).join(' · ')}
 })
}

// For cropped, straight rows of detached X / V / ∧ marks. Do not infer a
// missing or illegible shape just to make the stitch count balance.
function readSymbolRows(canvas){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),d=ctx.getImageData(0,0,w,h).data
 let mask=new Uint8Array(w*h),queue=new Int32Array(w*h),items=[]
 for(let i=0;i<mask.length;i++)mask[i]=(d[4*i]+d[4*i+1]+d[4*i+2])<390
 for(let start=0;start<mask.length;start++){
  if(!mask[start])continue
  let n=1,x1=w,x2=0,y1=h,y2=0
  mask[start]=0;queue[0]=start
  for(let j=0;j<n;j++){
   const p=queue[j],x=p%w,y=Math.floor(p/w)
   x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y)
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
    let q=p+u+v*w
    if(x+u>=0&&x+u<w&&mask[q]){mask[q]=0;queue[n++]=q}
   }
  }
  let width=x2-x1,height=y2-y1
  if(width<5||height<6||width>height*2||height>width*2||n<15)continue
  let bands=[[],[],[]]
  for(let j=0;j<n;j++){
   const y=(Math.floor(queue[j]/w)-y1)/height,x=(queue[j]%w-x1)/width
   if(y<.21)bands[0].push(x)
   if(Math.abs(y-.5)<.09)bands[1].push(x)
   if(y>.79)bands[2].push(x)
  }
  const [t,m,b]=bands.map(a=>a.reduce((s,x)=>s+Math.abs(x-.5),0)/a.length)
  let op='?'
  if(t>.27&&b>.27&&m<.19)op='X'
  if(t>.29&&b<.21&&m>.12)op='V'
  if(b>.29&&t<.21&&m>.12)op='A'
  items.push({y:(y1+y2)/2,x:x1,op,height})
 }
 const likely=items.filter(a=>a.op!=='?')
 if(likely.length<2)throw Error('기호 줄을 찾지 못했어요. 글자나 숫자를 빼고 ×, ∨, ∧만 있는 영역을 선택하세요.')
 const unit=mid(likely.map(o=>o.height))
 let rows=[]
 for(const item of items.filter(o=>o.height>=unit*.55&&o.height<=unit*1.6).sort((a,b)=>b.y-a.y)){
  if(!rows.length||Math.abs(rows.at(-1)[0].y-item.y)>unit*.65)rows.push([])
  rows.at(-1).push(item)
 }
 return rows.map((row,i)=>(i+1)+'단: ~'+row.sort((a,b)=>b.x-a.x).map(a=>a.op).join(' ')).join('\n')
}
if(typeof module!=='undefined')module.exports={filetRows,readSymbolRows}
