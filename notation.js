'use strict'
const crochet=(()=>{
 const names={X:'짧은뜨기',V:'한 코에 짧은뜨기 2번',A:'짧은뜨기 2코 모아뜨기',H:'긴뜨기',D:'한길긴뜨기',T:'두길긴뜨기',C:'사슬뜨기',S:'빼뜨기'}
 const symbols={X:'×',V:'∨',A:'∧',H:'T',D:'T╱',T:'T╱╱',C:'○',S:'●'}
 function normalize(expr,uk){
  let s=expr.normalize('NFKC').toLowerCase().trim()
   .replace(/^(inc|dec|sc|hdc|dc|tr|sc2tog|[xva])\s*(?:x|×|\*)\s*(\d+)$/,'$2$1')
   .replace(/2\s+sc\s+in\s+(?:the\s+)?(?:next|same)\s+st(?:itch)?/g,' inc ')
   .replace(/(?:in (?:each|every) (?:stitch|st)|all )?\s*(?:around|across)|(?:in (?:each|every) (?:stitch|st))/g,' = ')
   .replace(/(?:magic (?:circle|ring|loop)|adjustable ring|매직\s*링|원형\s*코|わの中に?|輪の中に?|輪の作り目|环形起针|环起|環起|わ|мr)/g,' mr ')
   .replace(/(?:짧은뜨기\s*2코\s*모아뜨기|짧은뜨기\s*두\s*코\s*모아뜨기|細編み\s*2目\s*一度|細編み\s*2目\s*1度|短针减针|短针减|줄이기|코줄임|줄임|減らし目|減目|감소|dec(?:rease)?s?)/g,' a ')
   .replace(/(?:한\s*코에\s*짧은뜨기\s*2번|細編み\s*2目編み入れる|短针加针|短针加|늘리기|코늘림|늘림|増し目|増目|inc(?:rease)?s?)/g,' v ')
   .replace(/half double crochet/gi,'hdc').replace(/half treble crochet/gi,'htr')
   .replace(/single crochets?/g,'sc').replace(/double crochets?/g,'dc').replace(/treble crochets?/g,'tr')
   .replace(/slip stitches|slip stitch|sl\s*st|引き抜き編み|引き抜き|빼뜨기|引拔针|●/g,' s ')
   .replace(/chains?|(?<![a-z])ch|锁针|사슬(?:뜨기)?|くさり編み|鎖編み|鎖|○|◯/g,' c ')
   .replace(/두길긴뜨기|長々編み/g,' t ').replace(/한길긴뜨기|長編み|长针/g,' d ')
   .replace(/긴뜨기|中長編み|中长针/g,' h ').replace(/짧은뜨기|짧뜨|細編み|こま編み|短针|短針/g,' x ')
   .replace(/sc2tog/g,' a ').replace(/hdc/g,' h ').replace(/htr/g,uk?' h ':'?')
   .replace(/dc2tog/g,uk?' a ':'?').replace(/dc/g,uk?' x ':' d ').replace(/tr/g,uk?' d ':' t ').replace(/sc/g,uk?'?':' x ')
   .replace(/(?:in(?:to)?\s+(?:a\s+|the\s+)?mr|mr\s*(?:에|으로|に)?)/g,' M ')
   .replace(/(?:in (?:each|every) (?:stitch|st)|all )?\s*(?:around|across)|(?:in (?:each|every) (?:stitch|st))|増減なし|증감\s*없이|不加不减/g,' = ')
   .replace(/編み入れる|編む|ずつ|반복|times?|repeat|stitches|stitch|sts?\b|回|번|코|目|针|針/g,' ')
   .replace(/[\[【{]/g,'(').replace(/[\]】}]/g,')')
   .replace(/[，,、·+]/g,' ').replace(/[∨ⅴ]/g,'v').replace(/[∧^]/g,'a')
   .replace(/\)\s*(?:x|×|\*)\s*(\d+)/g,')$1').replace(/×/g,'x')
   .replace(/\*\s*([^*]+)\s*\*\s*(\d+)/g,'($1)$2')
   .replace(/[\s.。]+$/g,'').trim()
  return s
 }
 function decode(str,prev,uk){
  let s=normalize(str,uk)
  const ring=s.includes('M'),around=s.includes('=')
  s=s.replace(/M|=/g,' ').replace(/\s+/g,' ').trim()
  if(around&&prev){
   if(!s)s='x'
   if(/^[xvadhst]$/.test(s)){
    if(s==='a'&&prev%2)throw Error('홀수 코를 모두 2코씩 모아뜰 수 없어요.')
    s=(s==='a'?prev/2:prev)+s
   }
  }
  if(/^\d+$/.test(s)){
   if(!ring)throw Error('숫자만 있어요. 뜨는 방법을 확인해 주세요.')
   s+='x'
  }
  // In a suffix-count language, "細編み 6目" and "짧은뜨기 6코" describe six stitches.
  s=s.replace(/(\d+)\s+([xvadhcst])/g,'$1$2')
    .replace(/(^|\s|\()([xvadhcst])\s*(\d+)(?=\s|$|\))/g,'$1$3$2').replace(/\s/g,'')
  if(!s||s.length>600)throw Error('한 단의 뜨는 순서를 확인해 주세요.')
  let pos=0
  function number(){
   let n=0,at=pos
   while(/[0-9]/.test(s[pos]))n=n*10+Number(s[pos++])
   if(pos===at)return 1
   if(n<1||n>500)throw Error('횟수는 1~500 사이로 적어 주세요.')
   return n
  }
  function sequence(level){
   let seq=[]
   while(pos<s.length&&s[pos]!==')'){
    let times=number(),unit=[]
    if(s[pos]==='('&&level<3){
     pos++;unit=sequence(level+1)
     if(!unit.length||s[pos++]!==')')throw Error('괄호와 반복 횟수를 확인해 주세요.')
     times*=number()
    }else{
     const op=s[pos++]?.toUpperCase()
     if(!names[op])throw Error('해석하지 못한 문구가 있어요. 원문을 확인하고 약칭으로 고쳐 주세요.')
     unit=[op]
    }
    if(seq.length+unit.length*times>500)throw Error('한 단은 기호 500개까지 표시합니다.')
    for(let j=0;j<times;j++)seq.push(...unit)
   }
   return seq
  }
  const ops=sequence(0)
  if(!ops.length||pos!==s.length)throw Error('반복 묶음과 기호를 확인해 주세요.')
  return {ops,ring}
 }
 function describe(ops){
  if(!ops.length)return ''
  let n=1
  while(n<ops.length&&(ops.length%n||!ops.every((op,i)=>op===ops[i%n])))n++
  const items=[]
  for(let i=0;i<n;){
   let j=i+1
   while(ops[j]===ops[i]&&j<n)j++
   let count=j-i
   if(n===1)count=ops.length
   const label=names[ops[i]]
   items.push(label+(count===1?'':/[VA]/.test(ops[i])?' × '+count+'회': ' '+count+'코'))
   i=j
  }
  return n>1&&n<ops.length?'('+items.join(' → ')+') '+ops.length/n+'회 반복':items.join(' → ')
 }
 function totals(ops){
  let made=0,used=0
  for(const op of ops){
   made+=op==='V'?2:1;used+=op==='C'?0:op==='A'?2:1
  }
  return {made,used}
 }
 function proposal(from,to){
  if(!from||!to||to>500||to>from*2||to<Math.ceil(from/2))return ''
  const n=Math.abs(to-from),k=Math.min(to,from)
  let arr=[],balance=0
  for(let j=0;j<k;j++){
   balance+=n
   if(balance>=k){arr.push(to>from?'V':'A');balance-=k}else arr.push('X')
  }
  let p=1
  while(p<k&&(k%p||!arr.every((v,i)=>v===arr[i%p])))p++
  const str=arr.slice(0,p).join('').replace(/(.)\1*/g,t=>(t.length===1?'':t.length)+t[0]+' ').trim()
  return p===1?k+str:p<k?'('+str+') x '+k/p:str
 }
 function parse(text,uk=false){
  let groups=[],group,prev=null,next=1,amount=0,rows=0
  function start(name){group={name,rows:[]};groups.push(group);next=1;prev=null}
  text.split(/\r?\n/).forEach((raw,line)=>{
   let s=raw.trim().normalize('NFKC')
   if(!s)return
   if(s.startsWith('#')||/^(?:body|head|arms?|legs?|ears?|tail|몸통|머리|다리|팔|귀|꼬리|本体|頭|耳|足)[:：]?$/i.test(s)){
    start(s.replace(/^#\s*/,'').replace(/:$/,'')||'부위');return
   }
   if(!group)start('기본 도안')
   if(rows>500)throw Error('500단 이하로 나눠 넣어 주세요.')
   let [expr,...notes]=s.split(';'),note=notes.join(';').trim()
   const prefix=expr.match(/^(?:(?:r(?:ound|ow|nd)?s?\.?|第)\s*)?(\d{1,3})(?:\s*[-~–—〜]\s*(\d{1,3}))?\s*(?:단|段目?|行|圈|轮|[.:、\-])\s*[.:]?\s*/i)
     ||expr.match(/^(?:r(?:ound|ow|nd)?s?\.?|第)\s*(\d{1,3})(?:\s*[-~–—〜]\s*(\d{1,3}))?\s+/i)
   let first=prefix?Number(prefix[1]):next,last=Number(prefix?.[2]||first)
   if(prefix)expr=expr.slice(prefix[0].length).trim()
   if(last<first||!first||last-first>200)throw Error((line+1)+'번째 줄의 단 번호를 확인해 주세요.')
   let total=expr.match(/(?:\[(\d{1,3})\s*(?:코|目|针|sts?)?\]|\((\d{1,3})\s*(?:코|目|针|sts?)?\)|(?:=|[-–]\s+|총)\s*(\d{1,3})\s*(?:코|目|针|sts?)?)\s*[.。]?\s*$/i)
   let target=total?Number(total[1]||total[2]||total[3]):null
   if(total)expr=expr.slice(0,total.index).trim()
   const partial=expr.match(/^@(\d+)\s+/)
   if(partial)expr=expr.slice(partial[0].length)
   const estimate=expr.startsWith('~')
   expr=expr.replace(/^~/,'').trim()
   const justCount=expr.match(/^(\d+)\s*(?:코|目|针|sts?|stitches)(?:\s*(?:\d+\s*(?:코|目|针)\s*(?:늘림|줄임|増|減)|증감\s*없음|増減なし))?$/i)
   if(justCount&&target==null)target=Number(justCount[1])
   for(let i=first;i<=last;i++){
    if(++rows>500)throw Error('500단 이하로 나눠 넣어 주세요.')
    const row={i,line,raw,expr,target,note,ops:[],issues:[],estimate,prev,partial:partial?Number(partial[1]):null}
    if(i!==next){row.issues.push('단 번호 확인 · 예상 '+next+'단');prev=null}
    if(i>1&&prev===null)row.issues.push('이전 단 코 수 미확인')
    let base=partial?row.partial:prev
    if(partial&&(!base||!prev||base>prev))row.issues.push('이어 뜰 코 수를 확인하세요.')
    try{
     const {ops,ring}=decode(expr,base,uk)
     Object.assign(row,{ops,ring},totals(ops))
     if((amount+=ops.length)>40000)throw Error('기호 수 초과')
     if(ring&&i!==1)row.issues.push('새 매직링이면 부위를 나눠 주세요.')
     if(base!=null&&base!==row.used)row.issues.push('밑단 '+base+'코 중 '+row.used+'코 사용')
     if(target!==null&&target!==row.made)row.issues.push('표기 '+target+'코 · 계산 '+row.made+'코')
     if(ops.includes('S')||ops.includes('C'))row.issues.push('사슬·빼뜨기의 코 수 포함 여부 확인')
     if(i===1&&!ring&&!ops.includes('C')&&!note)row.issues.push('시작 방법 확인')
     row.explain=(ring?'매직링에 ':'')+describe(ops)
     if(partial&&prev>base)row.explain=base+'코만 이어 뜨고 '+(prev-base)+'코 남김 · '+row.explain
    }catch(err){row.issues.push(err.message)}
    if(amount>40000)throw Error('기호가 많아요. 부위별로 나눠 주세요.')
    if(justCount&&base&&i===next&&first===last&&!partial)row.fix=proposal(base,target)
    if(row.issues.length&&target&&base&&!partial&&first===last&&i===next&&row.ops.length&&row.ops.every(o=>'XVA'.includes(o))){
     let tryExpr=''
     const repeat=expr.match(/^(.*\))\s*(?:x|×|\*)?\s*\d+$/i)
     if(repeat){
      const per=totals(decode(repeat[1],base,uk).ops),q=base/per.used
      if(Number.isInteger(q)&&q*per.made===target)tryExpr=repeat[1]+' x '+q
     }
     row.fix=tryExpr||proposal(base,target)
    }
    group.rows.push(row);next=i+1;prev=row.made??null
   }
  })
  return groups.filter(g=>g.rows.length)
 }
 return {parse,names,symbols,decode,describe,totals}
})()
if(typeof module!=='undefined')module.exports=crochet
