// Coordinates are native pixels of the interactive map.
const places=[
 ['도안 공방','사진과 외국어 도안을 읽기 쉬운 기호도로 바꿔요.',272,160,'#ffdad5'],
 ['실 가게','내 실과 바늘에 맞게 게이지를 계산해요.',128,220,'#d1ebfc'],
 ['검산소','단별 약칭을 넣어 늘림과 줄임을 확인해요.',416,220,'#ffebbe'],
 ['기호 도서관','한글·영문·일본어 뜨개 기호를 찾아봐요.',201,286,'#d7efd9'],
 ['도안 보관소','저장한 도안을 다시 열고 이어서 떠요.',343,286,'#e9defb']
]
function drawTown(){
 let ctx=document.querySelector('#town').getContext('2d'),seed=432
 const rnd=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 const ink='#30314b',white='#fff8db',wood='#90523f',gold='#edac53'
 function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function l(x,y,u,v,c,t=1){
  const n=Math.ceil(Math.max(1,Math.abs(u-x),Math.abs(v-y)))
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,t,t,c)
 }
 function poly(p,c,o=ink){
  let ys=p.map(a=>a[1])
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   let xs=[]
   p.forEach(([x1,y1],i)=>{let [x2,y2]=p[(i+1)%p.length]
    if((y1<=y&&y<y2)||(y2<=y&&y<y1))xs.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)))})
   xs.sort((a,b)=>a-b)
   for(let j=0;j<xs.length;j+=2)r(xs[j],y,xs[j+1]-xs[j],1,c)
  }
  if(o)p.forEach((a,i)=>l(...a,...p[(i+1)%p.length],o))
 }
 function oval(x,y,w,h,c){
  for(let i=-h;i<=h;i++){let m=Math.floor(w*Math.sqrt(1-(i/(h+.35))**2));r(x-m,y+i,m*2+1,1,c)}
 }
 function tile(x,y,w,h,d,a,b,c,e=ink){
  poly([[x-w,y],[x,y+h],[x,y+h+d],[x-w,y+d]],b,e)
  poly([[x+w,y],[x,y+h],[x,y+h+d],[x+w,y+d]],c,e)
  poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],a,e)
 }
 function yarn(x,y,s=1,col=['#ae3652','#ef6474','#ffb1a3']){
  for(let a of [-1,1]){
   l(x+a*s*3,y,x+a*s*6,y-9*s,ink,2*s)
   l(x+a*s*3,y,x+a*s*6,y-9*s,gold,s)
   oval(x+a*s*6+s-1,y-9*s,s+1,s+1,ink);oval(x+a*s*6+s-1,y-9*s,s,s,white)
  }
  oval(x,y,8*s,7*s,ink);oval(x,y,8*s-1,7*s-1,col[0]);oval(x,y-s,7*s-1,6*s-1,col[1])
  for(let i=0;i<3;i++){
   l(x-6*s+i*2*s,y-2*s-i*s,x-2*s+i*2*s,y+2*s-i*s,col[2],s)
   l(x-5*s+i*2*s,y+3*s+i*s,x+4*s+i*s,y-5*s+i*2*s,col[0],s)
   l(x-5*s+i*2*s,y+2*s+i*s,x+4*s+i*s,y-6*s+i*2*s,col[2],s)
  }
 }
 function icon(id,x,y){
  if(!id)yarn(x,y+2)
  if(id===1){
   for(let i=0;i<2;i++){let u=x-9+i*8,v=y-5-i*4
    r(u,v,10,15,ink);r(u+1,v+1,8,13,white);r(u,v+3,10,9,ink)
    r(u+1,v+4,8,7,i?'#37a5ba':'#f59766');for(let j=0;j<3;j++)l(u+2,v+5+j*2,u+7,v+4+j*2,i?'#a9f5e3':'#ffe095')}
  }
  if(id===2){r(x-10,y-7,21,15,ink);r(x-9,y-6,19,13,'#ffbc43')
   for(let i=0;i<6;i++)r(x-8+3*i,y-6,1,i%2?3:5,wood)
   r(x-7,y+1,14,4,ink);r(x-6,y+2,12,2,white)}
  if(id===3){r(x-10,y-7,21,16,ink);r(x-9,y-6,19,14,'#51ae8e')
   for(let d of [-1,1]){let u=x+d*4-3;r(u,y-8,7,14,ink);r(u,y-7,7,12,white)
    for(let j=0;j<3;j++)r(u+1,y-5+j*3,5,1,'#ae8562')}
   r(x-1,y+2,3,8,'#eb5463')}
  if(id===4){r(x-8,y-9,9,6,ink);r(x-7,y-8,7,4,'#ffe19b');r(x-10,y-6,20,14,ink);r(x-9,y-5,18,12,'#a389d8')
   r(x-10,y-2,20,11,ink);r(x-9,y-1,18,9,'#d5b9fc');r(x-3,y+1,6,3,ink);r(x-2,y+2,4,1,white)}
 }
 function tree(x,y,k){
  oval(x+2,y,k+2,Math.ceil(k/2),'#65a46a');r(x-2,y-10,5,11,ink);r(x-1,y-10,3,10,wood)
  let a=y-k-6
  for(let [u,v,s] of [[0,0,k],[-3,1,k-1],[3,1,k-1],[0,-5,k-1]])oval(x+u,a+v,s,s,'#28545a')
  oval(x,a,k+1,k,'#307765');oval(x-1,a-3,k+1,k,'#55ad65');oval(x-3,a-6,k-2,k-2,'#a0d866')
  for(let i=0;i<16;i++)r(x-k+1+rnd(2*k-2),a-k+rnd(k),2,2,i%2?'#d8ef78':'#7fc95c')
 }
 function shrubs(x,y){
  oval(x,y,6,3,'#4e865a');oval(x-1,y-2,5,3,'#5eae49')
  for(let i=0;i<8;i++)r(x-5+rnd(9),y-rnd(5),2,2,[white,'#ffd941','#fa7967','#a6e847'][i%4])
 }
 tile(272,213,259,149,9,'#67c5dc','#448cbb','#3876a3','#325788')
 for(let i=0;i<390;i++){
  let x=rnd(504)-252,y=Math.round((145-Math.abs(x)*.57-rnd(13))*(rnd(2)?1:-1))
  r(270+x,213+y,2+rnd(6),1,i%2?'#bcf1fc':'#51a9cc')
 }
 tile(272,205,230,131,9,'#f8e6af','#b89261','#986858','#416171')
 tile(272,201,230,131,5,'#a8d879','#75b065','#609359','#39645d')
 for(let i=0;i<1850;i++){
  let x=rnd(452)-226,y=rnd(254)-127
  if(Math.abs(y)+Math.abs(x)*.57>128)continue
  r(x+272,y+201,2+rnd(2),1,['#92c86d','#c3e883','#9ad272','#dcea81'][i%4])
  if(i%15===1){r(x+273,y+199,1,3,'#589950');r(x+272,y+199,3,2,i%4?'#fffbd4':'#ff918b')}
 }
 for(let [u,v,x,y] of [[270,124,270,305],[118,197,418,197],[123,195,270,278],[421,195,270,278],[271,126,144,199],[270,126,397,199]]){
  for(let i=0;i<=150;i++)oval(Math.round(u+(x-u)*i/150),Math.round(v+(y-v)*i/150),15,9,'#f6dfa7')
  for(let i=0;i<95;i++){let p=rnd(100)/100;r(u+(x-u)*p+rnd(20)-10,v+(y-v)*p+rnd(10)-5,4,1,i%2?'#e3bf89':'#fff5cb')}
 }
 for(let side of [-1,1])for(let i=0;i<4;i++){
  let x=272+side*(56+i*12),y=118+i*7
  for(let j=0;j<2;j++){l(x,y-7+j*4,x+side*12,y+j*4,wood,3);l(x,y-7+j*4,x+side*12,y+j*4,white,2)}
  r(x-1,y-10,4,13,wood);r(x,y-10,3,10,white)
 }
 for(let [x,y] of [[204,129],[181,128],[155,151],[340,123],[366,138],[390,157],[85,186],[64,206],[453,181],[477,209],[99,222],[443,230],[133,245],[404,248],[231,299],[311,299]])tree(x,y,6+rnd(6))
 function building(id,x,y,w,h,colors){
  let [light,base,dark]=colors
  let top=y-h, half=w/2,peak=top-half
  if(id===1||id===4){
   let d=id===1?-1:1,u=x+d*(w-6),v=y-19
   tile(u,v-18,15,8,33,'#f4ce84','#ffedbc','#d09a74')
   for(let i=0;i<3;i++){r(u-9+i*7,v-8+(i%2)*3,4,10,wood);r(u-8+i*7,v-7+(i%2)*3,2,6,'#79bdd8')}
   poly([[u-17,v-18],[u,v-44],[u,v-10]],base)
   poly([[u,v-44],[u+17,v-18],[u,v-10]],dark)
   l(u-16,v-18,u,v-11,light,2);l(u,v-44,u,v-53,ink);r(u+1,v-53,9,5,id===1?'#ee6363':'#ffcf53')
  }
  if(id===3){
   for(let d of [-1,1]){
    let u=x+d*(w-7)
    tile(u,y-15,16,8,16,'#ffc65f','#efcb92','#b68a61')
    tile(u,y-19,18,9,4,base,light,dark)
   }
  }
  tile(x+3,y+2,w+6,half+3,1,'#739861','#739861','#739861','#739861')
  tile(x,y-4,w+2,half+1,5,'#d19c71','#ecbd87','#ad795e')
  tile(x,top,w,half,h-4,'#f7cd8a','#ffedc1','#ddac7a')
  for(let d of [-1,1]){
   for(let i=2;i<w;i+=12){let a=x+d*i,b=y+half-i/2
    l(a,b-5,a,b-h+1,wood,2);l(a,b-5,a,b-h+1,'#c58753')}
   for(let i=8;i<w-2;i+=12){
    let a=x+d*i,b=y+half-i/2-6,door=i===20&&d===-1
    let ht=door?20:12
    if(!door)b-=5
    for(let j=-4;j<5;j++){
     let t=b-d*j/2
     r(a+j,t-ht,1,ht,ink)
     if(Math.abs(j)<4){
      r(a+j,t-ht+1,1,ht-2,door?dark:'#5aa2b6')
      if(j!==0){r(a+j,t-ht+2,1,4,'#c9f2ed');r(a+j,t-ht+7,1,3,door?base:'#ffcf69')}
     }
     r(a+j,t,1,2,wood)
    }
    if(door)r(a+2,b-6,2,2,gold)
    else if(i%3){r(a-4,b,9,3,'#498d51');r(a-3,b-1,2,2,'#f16459');r(a+1,b,2,2,white)}
   }
  }
  let a=w+3,b=half+2
  const A=[x-a,top],B=[x,top+b],C=[x+a,top],D=[x,top-b],E=[x-a/2,peak-b/2],F=[x+a/2,peak+b/2]
  poly([B,C,F],'#ffe7ae');poly([A,E,F,B],base);poly([E,D,C,F],dark)
  for(let i=1;i<6;i++){
   let f=i/6
   l(A[0]+a/2*f,top+(E[1]-top)*f,x+a/2*f,top+b+(F[1]-top-b)*f,dark)
   l(A[0]+a/2*f,top+(E[1]-top)*f-1,x+a/2*f,top+b+(F[1]-top-b)*f-1,light)
   for(let j=0;j<5;j++){let p=(j+.3+.45*(i%2))/5;l(A[0]+a/2*f+a*p,top+(E[1]-top)*f+b*p,A[0]+a/2*f+a*p+2,top+(E[1]-top)*f+b*p-3,dark)}
  }
  l(...E,...F,ink,3);l(...E,...F,light,2);l(...A,...B,ink,3);l(...A,...B,light)
  l(...B,...F,wood,3);l(...C,...F,wood,3);l(...B,...F,white);l(...C,...F,white)
  oval(F[0],top+b/2-6,5,5,wood);oval(F[0],top+b/2-6,3,3,'#7ec4db')
  r(F[0],top+b/2-9,1,7,white);r(F[0]-3,top+b/2-6,7,1,white)
  for(let i=0;i<24;i++){
   let u=x-i-6,v=top+half-i/2+1
   r(u,v,1,6,ink);r(u-1,v,1,5,Math.floor(i/4)%2?white:base)
  }
  if(id===2){
   for(let i=0;i<41;i++)r(x-19,peak+7-i,13,1,i%10<5?'#ed7751':'#ffeed2')
   r(x-20,peak-36,15,5,ink);r(x-19,peak-35,13,2,'#c86950')
   r(x-20,peak-31,1,39,ink);r(x-6,peak-31,1,39,ink)
   for(let i=0;i<4;i++)oval(x-13+i*3,peak-42-5*i,3+i,3+i,'#e2f0f9')
  }
  if(!id){
   yarn(x,peak-7,2)
   for(let d of [-1,1]){
    let u=x+d*41,v=y+14
    tile(u,v,10,5,5,'#fff5cd','#bc7149','#945035')
    for(let j=-1;j<=1;j++){
     oval(u+5*j,v-3+Math.abs(j),4,4,ink)
     oval(u+5*j,v-3+Math.abs(j),3,3,['#ee6e6a','#6bb4df','#f6bc42'][j+1])
     l(u+5*j-1,v-3,u+5*j+1,v-5,white)
    }
   }
  }
  else icon(id,x-1,peak)
  if(id===3){
   let u=x+26
   r(u,y-7,17,16,ink)
   for(let k=0;k<2;k++)for(let j=0;j<5;j++)r(u+1+j*3,y-5+k*7,2,5,['#ffc357','#80b99a','#fff5b6','#f07653','#57bde5'][(k+j)%5])
  }
  shrubs(x-w,y+5);shrubs(x+w,y+5);shrubs(x+8,y+half-3)
 }
 building(0,272,125,48,32,['#ffb38a','#ea5c51','#a23547'])
 building(1,128,188,36,24,['#a5e7fc','#4b9bde','#355997'])
 building(2,416,188,40,30,['#ffe997','#f5ac3e','#b76131'])
 // Town square, fountain and a small pier
 tile(272,200,24,12,2,'#fdf1ce','#edc298','#b78869','#d2a572')
 oval(272,200,14,8,'#817889');oval(272,198,14,7,'#fff5d8');oval(272,198,11,5,'#51b4d3')
 r(270,183,5,17,'#d59d71');r(271,183,2,16,white);oval(272,186,8,4,wood);oval(272,185,8,3,'#fff0cc');oval(272,184,6,2,'#5ec9e1')
 for(let d of [-1,1]){l(272,181,272+5*d,176,'#fbffef');l(272+5*d,176,272+8*d,181,'#cdf4ff');l(272+6*d,185,272+9*d,197,'#e5ffff')}
 for(let x of [185,354,238,312])shrubs(x,195)
 building(3,201,254,38,23,['#b8f3a0','#45b287','#266b69'])
 building(4,343,254,36,30,['#e1c3ff','#9b7ad5','#60478f'])
 for(let i=0;i<11;i++){
  let x=269+i*3,y=305+i*2
  l(x-11,y+6,x+11,y-6,wood,5);l(x-11,y+6,x+11,y-6,'#eab272',3);l(x-11,y+6,x+11,y-6,'#ffe5a5')
  if(i%5===0)for(let d of [-1,1]){r(x+11*d,y-6*d-7,5,13,wood);r(x+11*d,y-6*d-7,5,3,white)}
 }
 for(let i=0;i<6;i++){ctx=document.querySelector(i===5?'#logo':'#icon'+i).getContext('2d');icon(i%5,12,12)}
}
