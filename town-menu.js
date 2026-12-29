(() => {
 'use strict'
 const map=document.querySelector('#map'), menu=document.querySelector('#town-menu'), trigger=document.querySelector('#town-menu-toggle')
 if(!map||!menu||!trigger)return
 const themeChoices=menu.querySelector('#town-theme-options'),themeToggle=menu.querySelector('#town-theme-toggle'),refresh=menu.querySelector('#town-refresh')
 const key='han-ko:town-theme-v1',isoSpots=[[272,160],[128,220],[416,220],[190,272],[354,272],[272,315],[345,170]]
 const mode=()=>{try{return localStorage.getItem(key)==='isometric'?'isometric':'street'}catch{return 'street'}}
 function applyTheme(value,{save=true}={}){
  const selected=value==='isometric'?'isometric':'street'
  map.dataset.theme=selected
  const spots=[...document.querySelectorAll('#spots .spot')]
  spots.forEach((spot,i)=>{if(!places[i])return;const [x,y]=selected==='isometric'?(isoSpots[i]||places[i].slice(2,4)):places[i].slice(2,4);spot.style.left=x/544*100+'%';spot.style.top=y/392*100+'%'})
  if(selected==='isometric')drawIsometricTown();else drawTown()
  menu.querySelectorAll('[data-town-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.townTheme===selected)))
  window.dispatchEvent(new Event('crochet-theme-change'))
  if(save)try{localStorage.setItem(key,selected)}catch{}
 }
 function show(open,focus=false){menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open));if(!open){themeChoices.hidden=true;themeToggle.setAttribute('aria-expanded','false');if(focus)trigger.focus()}}
 trigger.addEventListener('click',()=>show(menu.hidden))
 themeToggle.addEventListener('click',()=>{themeChoices.hidden=!themeChoices.hidden;themeToggle.setAttribute('aria-expanded',String(!themeChoices.hidden))})
 menu.querySelectorAll('[data-town-theme]').forEach(button=>button.addEventListener('click',()=>{applyTheme(button.dataset.townTheme);show(false,true)}))
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!trigger.contains(e.target))show(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){show(false,true);e.preventDefault()}})
 document.querySelector('#help')?.addEventListener('click',()=>show(false))
 refresh.addEventListener('click',async()=>{
  refresh.disabled=true;refresh.textContent='새 버전 확인 중…'
  // Reload only app assets. Never clear localStorage, sessionStorage, IndexedDB,
  // project data, user themes, or browser cache shared by unrelated sites.
  const urls=[...document.querySelectorAll('script[src],link[rel="stylesheet"]')].map(node=>new URL(node.src||node.href,location.href)).filter(url=>url.origin===location.origin)
  const reload=Promise.allSettled(urls.map(url=>fetch(url.href,{cache:'reload',credentials:'same-origin'})))
  await Promise.race([reload,new Promise(resolve=>setTimeout(resolve,2500))])
  const url=new URL(location.href);url.searchParams.set('refresh',String(Date.now()));location.replace(url.href)
 })
 applyTheme(mode(),{save:false})
})()
