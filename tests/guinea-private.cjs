const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const saved=new Map(),events=[]
class ImageMock{constructor(){this.style={}}set src(s){this._src=s;queueMicrotask(()=>this.onload?.())}get src(){return this._src}setAttribute(){}}
const ctx={window:{dispatchEvent:e=>events.push(e.type)},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)},Event:class{constructor(type){this.type=type}},Image:ImageMock,document:{createElement:()=>new ImageMock()},atob:s=>Buffer.from(s,'base64').toString('binary')}
vm.createContext(ctx);vm.runInContext(fs.readFileSync('guinea-private.js','utf8'),ctx);const api=ctx.window.GuineaPrivate
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLttAAAAABJRU5ErkJggg=='
const pack={format:'hanko-guinea-private-v1',frames:{idle:png,walkAlt:png,held:png,sleep:png}}
;(async()=>{
assert.equal(api.ready(),false)
for(const frames of [{idle:'https://example.com/1.png'},{idle:'data:image/svg+xml,<svg/>'},{idle:png,bogus:png},{happy:png}])assert.throws(()=>api.validate({...pack,frames}))
await api.install(JSON.stringify(pack));assert.equal(api.ready(),true);assert.equal(saved.size,1);assert.equal(events.at(-1),'guinea-change')
const el={classList:{add(){}},append(i){this.image=i}};const avatar=api.animate(el)
for(const [t,held,action,land,state] of [[0,false,'idle',0,'idle'],[3000,false,'idle',0,'sniff'],[9000,false,'idle',0,'sleep'],[100,false,'walk',0,'walkAlt'],[200,true,'walk',0,'held'],[3000,true,'walk',0,'annoyed'],[700,false,'dance',0,'danceAlt'],[0,false,'walk',0.9,'happy']]){assert.equal(api.pick(t,held,action,land),state);avatar.frame(t,held,false,land,action);assert.equal(el.image.src,png)}
// The actual private pack is an optional test input; no private assets are committed.
if(process.argv[2]){const content=fs.readFileSync(process.argv[2],'utf8');const decoded=api.validate(JSON.parse(content));assert.equal(Object.keys(decoded.frames).length,10);await api.install(content)}
api.remove();assert.equal(api.ready(),false);assert.equal(saved.size,0);assert.equal(events.at(-1),'guinea-change');assert.equal(api.animate(el),null)
console.log('private pack validate/install/render/reset and isolated storage passed')
})().catch(e=>{console.error(e);process.exit(1)})
