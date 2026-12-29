'use strict'
const limit=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
const mid=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)]
// Border-connected background, then retain the largest continuous silhouette.
function segment({data,width:w,height:h},threshold){
 const n=w*h,mask=new Uint8Array(n),q=new Int32Array(n),bins=new Map(),edge=[]
 for(let i=0;i<n;i++){
  if(i>=w&&i<n-w&&i%w!==0&&i%w!==w-1)continue
  edge.push(i)
  let k=i*4,key=(data[k]>>5)*64+(data[k+1]>>5)*8+(data[k+2]>>5)
  if(data[k+3]<64)continue
  if(!bins.has(key))bins.set(key,[0,0,0,0])
  let bin=bins.get(key);for(let j=0;j<3;j++)bin[j]+=data[k+j];bin[3]++
 }
 const bg=[...bins.values()].sort((a,b)=>b[3]-a[3]).slice(0,7).filter(v=>v[3]>edge.length*.035).map(a=>a.slice(0,3).map(v=>v/a[3]))
 let head=0,tail=0
 function push(i){
  if(mask[i])return
  let k=i*4
  if(data[k+3]<80||bg.some(c=>(data[k]-c[0])**2+(data[k+1]-c[1])**2+(data[k+2]-c[2])**2<=threshold**2*3)){
   mask[i]=1;q[tail++]=i
  }
 }
 function adjacent(i,f){if(i%w)f(i-1);if(i%w!==w-1)f(i+1);if(i>=w)f(i-w);if(i<n-w)f(i+w)}
 edge.forEach(push)
 while(head<tail)adjacent(q[head++],push)
 let best=[]
 function visit(i){if(mask[i]===0&&data[i*4+3]>79){mask[i]=2;q[tail++]=i}}
 for(let i=0;i<n;i++)if(!mask[i]&&data[i*4+3]>79){
  head=tail=0;visit(i)
  while(head<tail)adjacent(q[head++],visit)
  if(tail>best.length)best=q.slice(0,tail)
 }
 let x=w,y=h,u=0,v=0
 mask.fill(0)
 for(const i of best){mask[i]=1;x=Math.min(x,i%w);y=Math.min(y,Math.floor(i/w));u=Math.max(u,i%w);v=Math.max(v,Math.floor(i/w))}
 const ok=best.length>.012*n&&best.length<.94*n&&v-y>8&&u-x>5
 return {mask,ok,box:ok?{x,y,w:u-x+1,h:v-y+1}:{x:0,y:0,w,h}}
}
function measure(image,seg,box){
 const {x,y,w,h}=box,colors=Array.from({length:3},()=>new Uint32Array(256)),widths=[]
 let samples=0
 for(let j=y;j<y+h;j++){
  let a=w,b=-1
  for(let i=0;i<w;i++){
   let p=j*image.width+i+x
   if(!seg.mask[p]&&seg.ok)continue
   a=Math.min(a,i);b=i
   if((i+j)%3===0){
    samples++
    for(let c=0;c<3;c++)colors[c][image.data[p*4+c]]++
   }
  }
  widths.push(Math.max(0,b-a+1)/w)
 }
 const profile=Array.from({length:32},(_,i)=>{
  const center=(31-i)*h/32
  return mid(widths.slice(Math.max(0,Math.floor(center-h*.025)),Math.min(h,Math.ceil(center+h*.056))))
 })
 const color='#'+colors.map(a=>{
  let seen=0
  const value=a.findIndex(n=>(seen+=n)>samples/2)
  return (value<0?181:value).toString(16).padStart(2,'0')
 }).join('')
 return {color,profile}
}
function detectParts(image,seg){
 const b=seg.box,{profile}=measure(image,seg,b)
 let split=0,score=.18
 if(seg.ok&&b.h>b.w*.98){
  for(let i=11;i<=21;i++){
   const depth=Math.min(Math.max(...profile.slice(i-10,i-3)),Math.max(...profile.slice(i+4,i+11)))-profile[i]
   if(depth>score){score=depth;split=i}
  }
 }
 if(!split)return [b]
 const bottom=Math.round(b.h*(split+.5)/32)
 return [{...b,y:b.y+b.h-bottom,h:bottom},{...b,h:b.h-bottom}].map(box=>{
  let a=b.w,z=0
  for(let y=box.y;y<box.y+box.h;y++)for(let x=0;x<b.w;x++)if(seg.mask[y*image.width+b.x+x]){a=Math.min(a,x);z=Math.max(z,x)}
  return {...box,x:b.x+a,w:z-a+1}
 })
}
// Sample the meridian by arc length. The back is assumed symmetric.
// Ramanujan ellipse perimeter for flattened pieces. All dimensions are cm.
function rounds(part,settings){
 const {width,height,depth,shape,open,profile}=part
 const sx=settings.stitches/10,sy=settings.rows/10
 const a=width/2,b=a*depth/100,perimeter=Math.PI*(3*(a+b)-Math.sqrt((3*a+b)*(a+3*b)))
 const points=[[0,0]]
 for(let i=0;i<96;i++){
  let t=(i+.5)/96,k=Math.floor(t*32)
  let f=shape==='ball'?Math.sqrt(4*t*(1-t)):shape==='tube'?1:shape==='cone'?.08+.92*t:
    (profile[Math.max(0,k-1)]+profile[k]*2+profile[Math.min(31,k+1)])/4
  points.push([height*t,f])
 }
 points.push([height,open?points.at(-1)[1]:0])
 let dist=[0]
 for(let i=1;i<points.length;i++){
  let [y,f]=points[i],[py,pf]=points[i-1]
  dist.push(dist.at(-1)+Math.hypot(y-py,(f-pf)*(a+b)/2))
 }
 let peak=Math.max(6,Math.round(Math.max(...points.map(p=>p[1]))*perimeter*sx))
 let count=Math.max(3,Math.round(dist.at(-1)*sy),Math.ceil(peak/6)*(open?1:2)-1)
 let prev=0,idx=1,out=[]
 for(let i=1;i<=count;i++){
  let d=dist.at(-1)*i/(count+(open?0:1))
  while(idx<dist.length-1&&dist[idx]<d)idx++
  const t=(d-dist[idx-1])/(dist[idx]-dist[idx-1])
  const f=points[idx-1][1]*(1-t)+points[idx][1]*t
  let target=limit(Math.round(f*perimeter*sx),6,Math.min(prev+6,open?Infinity:6*(count-i+1)))
  if(prev)target=Math.max(target,prev-6,Math.ceil(prev/2))
  const ops=operations(prev,target,i)
  const check=verify(ops)
  if(check.used!==prev||check.made!==target)throw Error('단별 코 수 검산 실패')
  out.push({i,total:target,delta:target-prev,ops,text:formatOps(ops)})
  prev=target
 }
 return out
}
function operations(prev,total,round){
 if(!prev)return Array(total).fill('MR')
 const diff=total-prev,n=Math.abs(diff),steps=Math.min(prev,total)
 let ops=[],error=round%2?Math.floor(steps/2):0
 for(let j=0;j<steps;j++){
  error+=n
  if(error>=steps){ops.push(diff>0?'V':'A');error-=steps}
  else ops.push('X')
 }
 return ops
}
function verify(ops){
 let used=0,made=0
 for(let op of ops){
  if(!['X','V','A','MR'].includes(op))throw Error('알 수 없는 기호')
  used+=op==='MR'?0:op==='A'?2:1;made+=op==='V'?2:1
 }
 return {used,made}
}
function formatOps(ops){
 if(ops[0]==='MR')return '매직링에 짧은뜨기 '+ops.length+'코'
 let period=1
 while(period<ops.length&&(ops.length%period||!ops.every((op,i)=>op===ops[i%period])))period++
 const str=ops.slice(0,period).join('').replace(/(.)\1*/g,m=>(m.length===1?'':m.length)+m[0]).split(/(?<=[XVA])/).join(' ')
 if(period===1)return (ops.length===1?'':ops.length)+str
 return period<ops.length?'('+str+') × '+ops.length/period:str
}
function parseOps(input){
 const s=input.toUpperCase().replace(/SC2TOG|DEC|∧/g,'A').replace(/INC|∨/g,'V').replace(/SC/g,'X').replace(/[\s,]/g,'').replace(/\)(?:×|\*)/g,')').replace(/×/g,'X')
 let pos=0
 function parse(group){
  let arr=[]
  while(pos<s.length&&s[pos]!==')'){
   if(!group&&s[pos]==='('){
    pos++;let unit=parse(true)
    if(s[pos++]!==')'||!unit.length)throw Error('반복 괄호를 확인해 주세요.')
    let times=readNumber();if(times*unit.length+arr.length>2000)throw Error('최대 2,000코까지 입력해 주세요.')
    for(let i=0;i<times;i++)arr.push(...unit)
   }else{
    let n=readNumber(),c=s[pos++]
    if(!['X','V','A'].includes(c)||n+arr.length>2000)throw Error('X, V, A 앞에 코 수를 적어 주세요.')
    for(let i=0;i<n;i++)arr.push(c)
   }
  }
  return arr
 }
 function readNumber(){
  let start=pos;while(/[0-9]/.test(s[pos]))pos++
  let n=pos===start?1:Number(s.slice(start,pos))
  if(n<1||n>2000)throw Error('반복 횟수는 1~2,000 사이로 입력해 주세요.')
  return n
 }
 let ops=parse(false)
 if(!ops.length||pos!==s.length)throw Error('기호와 괄호를 확인해 주세요.')
 return ops
}
if(typeof module!=='undefined')module.exports={rounds,verify,parseOps,detectParts,measure,segment,operations,formatOps}
