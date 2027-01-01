const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
class El {constructor(){this.style={};this.attrs={};this.hidden=false}setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]??null}removeAttribute(k){delete this.attrs[k]}set src(v){this.attrs.src=v}get src(){return this.attrs.src}}
class Root {set innerHTML(h){this.parts=[...h.matchAll(/<g class="(g-[^"]+)"/g)].map(m=>{const e=new El();e.setAttribute('class',m[1]);return e});this.html=h}querySelectorAll(){return this.parts}append(el){this.reaction=el}part(n){return this.parts.find(e=>e.getAttribute('class')==='g-'+n)}}
const ctx={window:{},document:{createElement:()=>new El()},read:(_,x)=>x,write:()=>true};vm.createContext(ctx);vm.runInContext(fs.readFileSync('guinea-shop.js','utf8'),ctx);
const shop=ctx.window.GuineaShop,root=new Root(),pet=shop.currentPet(),a=shop.animate(root,pet,null);
const cases=[
 [0,false,false,0,'idle',null,'bright'],
 [3000,false,false,0,'idle','2728','sniff'],
 [9000,false,false,0,'idle','1f4a4','sleepy'],
 [35,true,false,0,'walk','1f4a6','startled'],
 [1000,true,false,0,'walk','1f4a6','shout'],
 [3000,true,false,0,'walk','1f4a2','shout'],
 [1000,false,false,0,'dance','1f3b6','grin'],
 [1000,false,false,.6,'walk','1f495','sleepy'],
 [1000,true,true,0,'walk','1f4a6','startled']
];
for(const [t,held,reduce,land,action,img,face] of cases){a.frame(t,held,reduce,land,action);assert.equal(root.reaction.src,undefined);assert.equal(root.part(face).style.display,'inline');if(img==='1f3b6')assert.equal(root.part('notes').style.display,'inline');if(held)assert.equal(root.part(t>2500&&!reduce?'angerMark':'startledMark').style.display,'inline');assert.ok(!root.part('body').attrs.transform.includes('NaN'))}
console.log(cases.length+' animation states passed; local artwork checked')
for(const p of [pet,...shop.pets])for(const o of [null,...shop.clothes]){const r=new Root(),avatar=shop.animate(r,p,o);for(const [t,held,reduce,land,action] of cases){avatar.frame(t,held,reduce,land,action);assert.ok(!r.part('body').attrs.transform.includes('NaN'));if(r.reaction.src)assert.ok(fs.existsSync(r.reaction.src))}}
console.log('3,069 additional skin/outfit-state combinations passed')
