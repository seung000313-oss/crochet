(() => {
 'use strict'
 const map=document.querySelector('#map'), menu=document.querySelector('#town-menu'), trigger=document.querySelector('#town-menu-toggle'), canvas=document.querySelector('#town')
 if(!map||!menu||!trigger||!canvas)return
 const themeChoices=menu.querySelector('#town-theme-options'),refresh=menu.querySelector('#town-refresh')
 const importGuinea=menu.querySelector('#guinea-import'),resetGuinea=menu.querySelector('#guinea-reset'),guineaFile=menu.querySelector('#guinea-file')
 if(importGuinea&&resetGuinea&&guineaFile&&window.GuineaPrivate){
  const reflect=()=>{resetGuinea.hidden=!GuineaPrivate.ready();importGuinea.textContent=GuineaPrivate.ready()?'기니 그림 바꾸기':'기니 그림 가져오기'}
  importGuinea.addEventListener('click',()=>guineaFile.click())
  guineaFile.addEventListener('change',async()=>{const file=guineaFile.files?.[0];guineaFile.value='';if(!file)return;try{if(file.size>1601500)throw Error('표정팩 용량이 너무 큽니다.');await GuineaPrivate.install(await file.text());reflect();show(false,true);toast('이 기기에서만 기니 그림을 적용했어요.')}catch(e){toast(e.message||'그림을 가져오지 못했어요.')}})
  resetGuinea.addEventListener('click',()=>{try{GuineaPrivate.remove();reflect();show(false,true);toast('기본 기니로 돌아왔어요.')}catch{toast('브라우저 저장 공간을 확인해 주세요.')}})
  reflect()
 }
 const key='han-ko:town-theme-v1'
 const valid=value=>value==='street'||value==='snow'
 const mode=()=>{const demo=new URLSearchParams(location.search).get('design');if(valid(demo))return demo;try{const value=localStorage.getItem(key);return valid(value)?value:'street'}catch{return 'street'}}
 for(const [value,label] of [['street','01 산책 지도'],['snow','04 포켓 뜨개']]){
  const button=document.createElement('button')
  button.type='button';button.dataset.townTheme=value;button.textContent=label;themeChoices.append(button)
 }
 function applyTheme(value,{save=true}={}){
  const selected=valid(value)?value:'street'
  document.body.dataset.ui=selected
  map.dataset.theme=selected
  for(const spot of document.querySelectorAll('#spots .spot')){
   const pos=villages[selected].sites[spot.dataset.place]
   if(!pos)continue
   const [x,y]=pos
   spot.style.left=x/544*100+'%';spot.style.top=y/392*100+'%'
  }
  map.setAttribute('aria-label',villages[selected].name+' 지도')
  renderVillage(selected,canvas)
  menu.querySelectorAll('[data-town-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.townTheme===selected)))
  window.dispatchEvent(new Event('crochet-theme-change'))
  if(save){
   try{localStorage.setItem(key,selected)}catch{}
   try{const url=new URL(location.href);if(url.searchParams.has('design')){url.searchParams.delete('design');history.replaceState(history.state,'',url.href)}}catch{}
  }
 }
 function show(open,focus=false){menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open));if(!open&&focus)trigger.focus()}
 trigger.addEventListener('click',()=>show(menu.hidden))
 menu.querySelectorAll('[data-town-theme]').forEach(button=>button.addEventListener('click',()=>{applyTheme(button.dataset.townTheme);show(false,true)}))
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!trigger.contains(e.target))show(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){show(false,true);e.preventDefault()}})
 menu.querySelector('#tools').onclick=()=>show(false)
 document.querySelector('#help')?.addEventListener('click',()=>show(false))
 refresh.addEventListener('click',async()=>{
  refresh.disabled=true;refresh.textContent='새 버전 확인 중…'
  const urls=[...document.querySelectorAll('script[src],link[rel="stylesheet"]')].map(node=>new URL(node.src||node.href,location.href)).filter(url=>url.origin===location.origin)
  await Promise.race([Promise.allSettled(urls.map(url=>fetch(url.href,{cache:'reload',credentials:'same-origin'}))),new Promise(resolve=>setTimeout(resolve,2500))])
  const url=new URL(location.href);url.searchParams.set('refresh',String(Date.now()));location.replace(url.href)
 })
 applyTheme(mode(),{save:false})
})()
