'use strict';
(()=>{
 const buttons=$$('#buildings .menu')
 buttons.forEach((button,i)=>button.insertAdjacentHTML('afterbegin','<em>0'+(i+1)+'</em>'))
 $('main').insertAdjacentHTML('afterbegin',`
 <div class="pocketControls">
  <div class="pad"><button data-dir="-1" aria-label="위">▲</button><button data-dir="-1" aria-label="왼쪽">◀</button><button data-dir="1" aria-label="오른쪽">▶</button><button data-dir="1" aria-label="아래">▼</button></div>
  <div class="consoleKeys"><button id="prevKey" aria-label="이전 건물">B</button><button id="goKey" aria-label="선택한 건물 열기">A</button></div>
  <span>◀ ▶　건물 선택　　 A　들어가기</span>
 </div>
 <div class="consoleName">HANKO <i>pocket</i></div>
 <div class="consoleSpeaker" aria-hidden="true"></div>
 `)
 let selected=0
 function choose(i){
  selected=(i+buttons.length)%buttons.length
  buttons.forEach((b,j)=>b.classList.toggle('current',j===selected))
  $$('#spots .spot').forEach((b,j)=>b.classList.toggle('current',j===selected))
 }
 $$('[data-dir]').forEach(b=>b.onclick=()=>choose(selected+Number(b.dataset.dir)))
 $('#prevKey').onclick=()=>choose(selected-1)
 $('#goKey').onclick=()=>buttons[selected].click()
 document.addEventListener('keydown',e=>{
  if(document.body.dataset.ui!=='snow'||e.defaultPrevented||room.open||!$('#town-menu').hidden||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable=true],.guinea-npc'))return
  if(e.key.startsWith('Arrow')){e.preventDefault();choose(selected+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))}
  if(!e.repeat&&e.key.toLowerCase()==='a')buttons[selected].click()
  if(!e.repeat&&e.key.toLowerCase()==='b')choose(selected-1)
 })
 choose(0)
})()

