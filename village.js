'use strict'
// Coordinates are shared by signs, doors and the walking graph.
const villages={
 street:{name:'산책 지도',sites:{0:[129,145],4:[410,145],5:[129,303],6:[410,303]}},
 snow:{name:'포켓 뜨개',sites:{0:[159,154],4:[390,154],5:[100,314],6:[444,314]}}
}
function renderVillage(theme,canvas){
 const ctx=canvas.getContext('2d'),snow=theme==='snow'
 let seed=121
 const rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 const pick=colors=>colors[rand(colors.length)]
 const ink=snow?'#27284c':'#49363b',wood=snow?'#72464e':'#995236',tan='#de9454',milk='#fff5d7'
 const grass=snow?'#d7e8ff':'#aed571',dark=snow?'#8baad8':'#77aa56',road=snow?'#b5ceef':'#f9d696'
 function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function box(x,y,w,h,c,k=ink){r(x,y,w,h,k);r(x+1,y+1,w-2,h-2,c)}
 function dot(x,y,w,h,c){
  for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-(j/(h+.16))**2));r(x-a,y+j,a*2+1,1,c)}
 }
 function line(x,y,X,Y,c,n=1){
  const d=Math.max(1,Math.abs(X-x),Math.abs(Y-y))
  for(let i=0;i<=d;i++)r(x+(X-x)*i/d,y+(Y-y)*i/d,n,n,c)
 }
 function spark(x,y,c){r(x-2,y,5,1,c);r(x,y-2,1,5,c)}
 function strand(x,y,u,v,depth,flags){
  for(let i=0;i<=u-x;i++){
   const f=i/(u-x),z=y+(v-y)*f+Math.sin(Math.PI*f)*depth
   r(x+i,z,1,1,ink)
   if(i%13===7){
    const c=flags?pick(['#f46b64','#f5c44f','#fff2c5','#4cafa6']):'#ffe8a0'
    if(flags){for(let j=0;j<5;j++)r(x+i-3+Math.floor(j/2),z+1+j,6-2*Math.floor(j/2),1,c)}
    else{dot(x+i,z+3,6,6,'#ffbf4d32');r(x+i-1,z+1,3,4,c);r(x+i,z+2,1,2,'white')}
   }
  }
 }
 function trunk(x,y,h){dot(x+4,y,15,4,dark);box(x-3,y-h,7,h+1,wood);r(x-1,y-h+1,2,h-2,tan)}
 function tree(x,y,size=16,pine=snow){
  trunk(x,y,size+2)
  if(pine){
   for(let k=0;k<3;k++){
    const w=size-k*3,z=y-7-k*11
    for(let j=0;j<w;j++){
     r(x-w+j,z-j*1.45,2*(w-j)+1,2,'#344663')
     r(x-w+j+2,z-3-j*1.45,2*(w-j)-2,2,snow?'#527995':'#468772')
     if(snow||k===2)r(x-w+j+2,z-7-j*1.45,2*(w-j)-2,2,snow?'#e7f1ff':'#7abb75')
    }
    if(snow)for(let i=-w+4;i<w-2;i+=4)dot(x+i,z-7-rand(3),3,3,'#e7f1ff')
   }
   return
  }
  const palette=pick([['#326551','#4d9858','#7dc14e','#cbe56b'],['#346550','#408d63','#5eb964','#a2db71'],['#496c43','#72a645','#add044','#e6ed79']])
  const z=y-size-11
  for(const [a,b,s] of [[-7,2,size-4],[7,1,size-4],[0,-7,size-3],[0,0,size]]){
   dot(x+a,z+b,s,s,palette[0]);dot(x+a,z+b-2,s-1,s-1,palette[1])
  }
  dot(x-2,z-6,size-1,size-2,palette[2])
  for(let k=0;k<50;k++){
   let u=rand(2*size)-size,v=rand(2*size)-size
   if(u*u+v*v<size*size)dot(x+u-2,z+v-6,1+rand(3),1+rand(2),palette[v+u<0?3:rand(2)+1])
  }
  for(let j=0;j<6;j++)r(x-10+rand(20),z+rand(9),3,2,palette[2])
 }
 function flower(x,y){
  if(snow){dot(x,y,5,2,'#94b1dc');dot(x-1,y-1,4,2,'#fff');return}
  const c=pick(['#fffbee','#ff8080','#fff3b1','#ffa23f'])
  r(x,y-3,1,5,'#488146');r(x-2,y,5,1,'#58883f');spark(x,y-4,c);r(x,y-4,1,1,'#f89737')
 }
 function fence(x,y,n){
  for(const h of [3,9]){box(x,y-h,n*10,4,tan,wood);r(x,y-h,n*10,1,snow?'white':milk)}
  for(let i=0;i<=n;i++){box(x+i*10-2,y-13,5,16,'#f6be7a',wood);r(x+i*10-2,y-13,5,2,milk)}
 }
 function lamp(x,y){
  dot(x+3,y,7,2,dark);r(x-1,y-24,3,25,ink);r(x-3,y-2,7,3,ink)
  if(snow)for(let i=16;i>3;i-=3)dot(x,y-26,i,i,'#ffffa421')
  box(x-4,y-31,9,11,'#ffb44c');r(x-2,y-29,5,6,'#fff6af');r(x-5,y-31,11,2,ink);r(x-3,y-33,7,3,ink);r(x-1,y-35,3,3,ink)
 }
 function trail(points,w){
  for(let j=1;j<points.length;j++){
   let [x,y]=points[j-1],[X,Y]=points[j]
   const n=Math.max(Math.abs(X-x),Math.abs(Y-y))
   for(let k=0;k<=n;k+=2)dot(Math.round(x+(X-x)*k/n),Math.round(y+(Y-y)*k/n),w,Math.ceil(w*.68),road)
  }
 }
 function water(){
  r(0,0,544,392,'#4dbdd0')
  for(let j=0;j<1700;j++){
   const x=rand(544),y=rand(392)
   r(x,y,4+rand(19),1+rand(3),pick(['#62cfcf','#39accb','#8ae1db','#4fb9d1']))
   if(j%3===1)r(x,y,rand(9)+2,1,'#c4f6e7')
   if(j%37===0)spark(x,y,'#effffb')
  }
 }
 function landscape(){
  water()
  for(let x=0;x<544;x++){
   const edge=Math.round(345+7*Math.sin(x/40)+4*Math.cos(x/18))
   r(x,0,1,edge+8,'#9d6948');r(x,0,1,edge+4,dark);r(x,0,1,edge,grass)
   r(x,edge+11+rand(3),1,1,'#b6f7e7');r(x,edge+33,1,40,dark);r(x,edge+36,1,40,grass)
  }
  if(snow)for(let i=0;i<6;i++)r(0,i*11,544,11,['#283461','#3c477a','#54588e','#726a9d','#ac92bf','#d7bfdc'][i])
  else r(0,0,544,65,'#91d5ef')
  for(let i=0;i<76;i++){
   const x=rand(544),y=rand(42)
   if(snow){if(i%7)spark(x,y,'#ffffff99');else r(x,y,2,2,'#fff')}
   else if(i<10){dot(x,y,27,4,'#d9f7ee');dot(x-3,y-3,14,6,'#fffcdf');dot(x+9,y-2,11,5,'#fffcdf')}
  }
  if(snow){dot(267,21,13,13,'#fff4c6');dot(273,17,11,11,'#41497b')}
  for(let j=0;j<2;j++)for(let x=0;x<544;x++){
   const top=Math.floor(43+j*13+8*Math.cos(x/31)+5*Math.sin(x/16))
   r(x,top,1,74-top,snow?['#606994','#46537d'][j]:['#70b99d','#68a675'][j])
  }
  for(let i=0;i<32;i++)tree(18*i,76+rand(8),10+rand(7),snow||i%4===0)
  for(let i=0;i<1700;i++){
   const x=rand(544),y=83+rand(250)
   r(x,y,rand(4)+1,1,pick([dark+'88','#ffffbe88','#fafac577']))
   if(i%11===0)flower(x,y)
  }
 }
 function yarn(x,y,s=1){
  for(let d of [-1,1]){
   line(x+d*2*s,y,x+d*6*s,y-11*s,ink,s+1)
   dot(x+d*6*s,y-11*s,s+1,s+1,ink);dot(x+d*6*s,y-11*s,s,s,'#ffd57d')
  }
  dot(x,y,8*s,7*s,ink);dot(x,y,8*s-1,7*s-1,'#a83954');dot(x,y-1,7*s,6*s,'#ed686a')
  for(let i=0;i<3;i++){
   line(x-6*s+i*2*s,y-s-i*s,x-s+i*2*s,y+4*s-i*s,'#ffac8d',s)
   line(x-4*s+i*2*s,y+4*s+i*s,x+3*s+i*2*s,y-5*s+i*2*s,'#a53749',s)
   line(x-4*s+i*2*s,y+3*s+i*s,x+3*s+i*2*s,y-6*s+i*2*s,'#ffd6aa',s)
  }
 }
 function sign(id,x,y){
  if(id===0)return yarn(x,y,2)
  if(id===6){
   for(const c of [ink,'#fff']){
    const t=c===ink?1:0
    dot(x-4,y-8,5+t,4+t,c);dot(x+5,y-7,5+t,4+t,c)
    dot(x,y,13+t,9+t,c)
   }
   for(let i of [-4,4]){dot(x+i,y-3,1,2,ink);r(x+i,y-4,1,1,'white')}
   line(x-3,y+1,x,y+3,ink);line(x,y+3,x+3,y+1,ink);r(x-1,y+4,3,1,ink)
  }
  if(id===4){
   for(let i=0;i<3;i++){
    box(x-11+i*2,y+5-i*6,22,7,['#bd5670','#42a1a0','#ffb34d'][i]);r(x-9+i*2,y+7-i*6,17,3,milk)
   }
   r(x-2,y-5,4,8,'#c84145')
  }
  if(id===5){
   box(x-13,y-10,27,22,'#eca24e');box(x-10,y-7,21,16,'#fff0c2',wood)
   for(let j=0;j<3;j++){r(x-7+j*2,y-3+j*2,15-j*4,3,'#d7465d')}
   r(x-5,y-4,4,2,'#d7465d');r(x+2,y-4,4,2,'#d7465d');r(x-1,y+3,3,2,'#d7465d')
  }
 }
 function house(id,x,y){
  const [roof,lit,low,wall]={
   0:['#d9564c','#ff9972','#963546','#ffe4ae'],4:['#338d79','#7bc59b','#275665','#ffeaca'],
   5:['#526bab','#87b4de','#39477b','#ffe7bf'],6:['#e88e32','#ffd267','#aa4d45','#ffddb6']
  }[id]
  const w=id===0?63:id===5?57:id===4?55:47,z=y-8,e=z-47
  dot(x+5,z,w+13,9,dark)
  box(x-w,z-50,w*2,51,wall)
  r(x-w+1,e+1,2*w-2,7,'#d99669');r(x-w+1,z-6,2*w-2,6,'#b46746')
  for(let k=0;k<45;k++)r(x-w+1+rand(2*w-8),z-42+rand(35),5,2,'#ecb881')
  for(let i of [-1,1]){
   const a=x+i*(w-4)
   box(a-2,e,5,47,wood)
   const f=x+i*Math.floor((w+11)/2)
   box(f-14,z-34,29,26,wood);box(f-12,z-32,25,22,snow?'#ffbe59':'#63969c')
   r(f-11,z-31,23,5,snow?'#ffe18e':'#435b70')
   for(let k=0;k<2;k++)line(f-10+k*4,z-20,f-1+k*4,z-29,snow?'#fff4bd':'#a4d6ce')
   r(f,z-32,2,22,ink);r(f-11,z-22,23,1,ink)
   if(id===4)for(let j=0;j<9;j++)r(f-10+j*2,z-13-rand(4),2,6,[roof,milk,wood,lit][j%4])
   if(id===0||id===6)for(let j of [-7,0,7])dot(f+j,z-15,3,3,[lit,'#ec7882','#83ceac'][1+j/7])
   box(f-15,z-11,31,4,tan)
   if(id===5){box(a-4,e+6,9,36,milk);box(a-6,e+5,13,5,'#fdca82');box(a-6,z-8,13,8,'#eeae69')}
   else if(!snow){box(a-5,z-6,11,8,'#c86541');for(let j=-4;j<=4;j+=4)flower(a+j,z-6-rand(3))}
  }
  dot(x,z-27,13,12,ink);box(x-13,z-28,27,28,wood);dot(x,z-28,11,9,wood)
  box(x-8,z-32,17,13,snow?'#ffde86':'#b3d7cb')
  r(x-1,z-32,2,13,ink);r(x-7,z-26,15,1,ink)
  r(x+7,z-15,3,3,'#ffe692');box(x-16,z-3,33,5,'#ffe4af')
  const tall=id===0?35:id===5?31:27
  if(id!==5&&id!==6){box(x+w-21,e-39,13,29,'#b75e47');box(x+w-23,e-40,17,6,snow?'white':'#df8864')}
  for(let j=0;j<tall;j++){
   const a=Math.round((w+6)*(1-j/tall*(id===5?1:id===6?.54:.34)))
   r(x-a,e-j,2*a+1,1,ink)
   if(j===tall-1)continue
   r(x-a+2,e-j,a*2-3,1,j%6===0?low:j%6===5?lit:roof)
   for(let u=x-a+6+(Math.floor(j/6)%2)*4;u<x+a-3;u+=10)r(u,e-j,1,1,low)
   if(id===5){r(x-a+1,e-j,7,1,milk);r(x+a-7,e-j,7,1,milk)}
   if(snow&&j>=tall-6)r(x-a+1,e-j,2*a-1,1,'#f3fbff')
  }
  box(x-w-7,e-2,w*2+15,6,id===5?milk:low)
  if(id!==5){
   for(let k=-w-4;k<w;k+=8){
    const color=(k+w+4)%16===0?lit:milk
    box(x+k,e+1,9,7,color);r(x+k+1,e+6,7,3,color);r(x+k+1,e+9,7,1,ink)
   }
  }
  if(snow){
   r(x-w-7,e-4,w*2+15,4,'#effaff')
   for(let k=-w;k<w;k+=4)r(x+k,e-2,4,2+rand(5),'#effaff')
   strand(x-w,e+6,x+w,e+6,5,false)
  }
  if(id===0){
   box(x-21,e-25,43,29,'#ffe4ba')
   for(let j=0;j<24;j++)r(x-24+j,e-25-j*.8,49-2*j,1,low)
   line(x-24,e-25,x,e-45,milk,3);line(x,e-45,x+24,e-25,milk,3)
  }
  sign(id,x,e-(id===0?17:id===5?11:id===4?22:20))
 }
 function pier(x,y,w,h){
  r(x+3,y+6,w,h,'#337e99');box(x,y,w,h,'#b66743')
  for(let i=2;i<w-3;i+=7){
   r(x+i,y+1,6,h-2,'#ecac6e');r(x+i,y+2,1,h-4,'#ffe093')
   r(x+i+2,y+3,1,1,wood);r(x+i+2,y+h-5,1,1,wood)
  }
  for(let a of [4,w-5])for(let b of [1,h-1]){box(x+a-3,y+b-6,7,10,wood);box(x+a-4,y+b-8,9,5,milk)}
 }
 landscape()
 const sites=villages[theme].sites
 const center=272
 trail([[center,94],[center,365]],19)
 trail([[0,206],[center,207],[544,199]],22)
 for(const [x,y] of Object.values(sites))trail([[x,y],[x,y+25],[center,y+22]],16)
 for(const [x,y] of Object.values(sites))trail([[x+(x<center?75:-75),y>200?y+20:y+22],[x+(x<center?75:-75),204]],12)
 dot(center,204,67,42,road)
 for(let j=0;j<450;j++){
  const x=rand(544),y=188+rand(31)
  r(x,y,3+rand(6),1,snow?'#91b0dd':'#d799614f');r(x,y-1,4,1,'#ffffff63')
 }
 for(let i=0;i<36;i++){
  const a=i*Math.PI/18
  dot(center+52*Math.cos(a),204+30*Math.sin(a),3,1,snow?'#e9f3ff':'#fff2c6')
 }
 for(let y of [134,166,290,324])for(let x of [11,530])tree(x,y,18)
 for(let x of [35,510,214,331])tree(x,151,15)
 fence(24,330,19);fence(332,330,18)
 for(let x of [53,189,369,477])for(let i=0;i<9;i++)flower(x+rand(38),333+rand(6))
 for(let x of [36,212,333,500])lamp(x,176)
 for(let x of [210,333])lamp(x,318)
 if(snow){
  tree(272,100,20)
  for(let i=0;i<19;i++)dot(272+rand(23)-11,65+rand(24),1,1,pick(['#ffee94','#ff8b62','#fff']))
  spark(272,51,'#fff277')
  for(let x of [182,356])tree(x,305,16)
 }else{tree(246,94,15);tree(299,90,16);fence(243,95,6)}
 for(let i=0;i<34;i++)tree(i*17,412+rand(20),12+rand(8))
 pier(248,338,49,45)
 strand(sites[0][0]+37,76,sites[4][0]-36,73,32,!snow)
 for(const [id,site] of Object.entries(sites))house(+id,...site)
 if(snow){
  for(let j=0;j<390;j++){const x=rand(544),y=rand(390);r(x,y,j%4?1:2,2,'#ffffffbd')}
 }
}

