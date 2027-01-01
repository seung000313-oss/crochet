'use strict';
// Private, local-only source art. No supplied character pixels are distributed with the app.
window.GuineaPrivate=(()=>{
 const key='hanko-guinea-private-art-v1',format='hanko-guinea-private-v1'
 const names=['idle','walk','walkAlt','sleep','sniff','held','annoyed','happy','dance','danceAlt']
 const maxBytes=1600000
 let active=null
 function validate(pack){
  if(!pack||pack.format!==format||!pack.frames||typeof pack.frames!=='object')throw Error('올바른 개인용 표정팩이 아닙니다.')
  const frames={}
  if(Object.keys(pack.frames).length>names.length)throw Error('표정이 너무 많습니다.')
  let bytes=0
  for(const name of Object.keys(pack.frames)){
   const uri=pack.frames[name]
   if(!names.includes(name)||typeof uri!=='string'||!/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(uri))throw Error('PNG 그림만 사용할 수 있습니다.')
   bytes+=uri.length
   if(bytes>maxBytes)throw Error('표정팩 용량이 너무 큽니다.')
   let header
   try{header=atob(uri.slice(22,62))}catch{throw Error('그림 파일이 손상되었습니다.')}
   if(header.slice(12,16)!=='IHDR')throw Error('잘못된 PNG 그림입니다.')
   const n=i=>((header.charCodeAt(i)*0x1000000)+(header.charCodeAt(i+1)<<16)+(header.charCodeAt(i+2)<<8)+header.charCodeAt(i+3))
   if(n(16)<1||n(20)<1||n(16)>512||n(20)>512)throw Error('그림 크기는 최대 512px입니다.')
   frames[name]=uri
  }
  if(!frames.idle)throw Error('기본 표정이 필요합니다.')
  return {format,frames}
 }
 try{const raw=localStorage.getItem(key);if(raw)active=validate(JSON.parse(raw))}catch{}
 const ready=()=>!!active
 function pick(t,held,action,land){
  if(held)return t>=2500?'annoyed':'held'
  if(land>.25)return 'happy'
  if(action==='dance')return Math.floor(t/680)%2?'danceAlt':'dance'
  if(action==='idle'){const phase=t%12000;return phase>7800?'sleep':phase>2100&&phase<5150?'sniff':'idle'}
  return !held&&t%4800>4200?'walk':'walkAlt'
 }
 function animate(root){
  if(!active)return null
  const frames=active.frames
  root.textContent='';root.classList.add('guinea-private-art')
  const img=document.createElement('img');img.className='guinea-private-sprite';img.alt='';img.draggable=false;img.setAttribute('aria-hidden','true');root.append(img)
  // Predecode locally once. Swapping sources only on state changes avoids per-frame decoding.
  const preload=Object.values(frames).map(src=>{const image=new Image();image.src=src;return image})
  let shown=''
  function frame(time,held=false,reduced=false,land=0,action='walk'){
   if(reduced)time=0
   const state=pick(time,held,action,land),src=frames[state]||frames.idle
   if(shown!==src){shown=src;img.src=src}
   const t=time/1000,step=reduced?0:Math.sin(t*10),dance=action==='dance',walk=action==='walk'
   const dy=reduced?0:held?-4-2*Math.abs(step):dance?-4*Math.abs(step):walk?-2*Math.abs(step):0
   const angle=reduced?0:held?step*6:dance?step*4:walk?step*1.4:0
   const breath=reduced?0:state==='sleep'?Math.sin(t*2)*.012:0
   img.style.transform='translateY('+dy+'px) rotate('+angle+'deg) scale('+ (1+breath)+','+(1-breath)+')'
  }
  frame(0,false,false,0,'idle')
  return {speech:'내려줘!',frame,preload}
 }
 function decode(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve();img.onerror=()=>reject(Error('열 수 없는 PNG 그림이 있습니다.'));img.src=src})}
 async function install(text){
  if(typeof text!=='string'||text.length>maxBytes+1500)throw Error('표정팩 용량이 너무 큽니다.')
  const next=validate(JSON.parse(text))
  await Promise.all(Object.values(next.frames).map(decode))
  // Only write this separate local key; never touch patterns, rewards, or other storage.
  localStorage.setItem(key,JSON.stringify(next));active=next;window.dispatchEvent(new Event('guinea-change'))
 }
 function remove(){localStorage.removeItem(key);active=null;window.dispatchEvent(new Event('guinea-change'))}
 return {ready,animate,install,remove,validate,pick}
})()
