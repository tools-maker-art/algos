// Run from the repository root with: node arcade.test.cjs
// Node's built-in VM exercises the game handlers. This is not a browser layout test.
const fs=require('fs'),assert=require('assert/strict'),vm=require('vm');
const src=['missions.js','java.js','arcade.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n');
const scoring=[[5,7],[3,2],[15,13],[2,4],[9,13],[15,15],[2,4],[3,2],[4,4],[8,7],[1,2],[24,43],[76,28],[4,1],[8,8]];
const read=p=>fs.readFileSync(p,'utf8');
class Elem{
 constructor(){this.children=[];this.textContent='';this.classList={toggle(){},add(){},remove(){}}}
 before(shell){this.shell=shell} setAttribute(k,v){this[k]=v}
 querySelector(q){if(q==='.running')return null;return this[q]??=new Elem()}
 append(...b){this.children.push(...b)} replaceChildren(){this.children=[]}
 remove(){} querySelectorAll(){return this.children} click(){if(!this.disabled)this.onclick()} scrollIntoView(){}
}
const storage=new Map();let count=0;
const pages = [...read('index.html').matchAll(/class="card" data-id="(\d+)" href="([^"]+)"/g)];
assert.equal(pages.length,15);
const allLessons=[];
for(const [,index,file] of pages){
 const g=JSON.parse(read(file).match(/id="config">(.+?)<\/script>/)[1]);
 assert.equal(g.i,+index);
 allLessons.push(...g.ids);
 assert(read(file).includes('src="analytics.js"'));
 assert(read(file).includes('rel="canonical"'));
 const els={},events=[],timers=new Map();
 let get=id=>els[id]??=new Elem();
 get('config').textContent=read(g.file).match(/id="config">(.+?)<\/script>/)[1];
 const ctx={document:{createTextNode:s=>s,querySelector:q=>q==='.goal'?get('goal'):q==='main.play'?get('main'):null,getElementById:get,createElement:()=>new Elem(),addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},window:{matchMedia:()=>({matches:false}),dpAnalyticsLoaded:true,dataLayer:{push:e=>events.push([...e])}},setTimeout:f=>{timers.set(f,f);return f},clearTimeout:f=>timers.delete(f)};
 vm.createContext(ctx);vm.runInContext(src.replace('art();java();setup(false)','window.snap=()=>({model,stage,graph,mode,history,found,stack,score,message});art();java();setup(false)'),ctx);
 const snap=ctx.window.snap;
 const lab=get('game').shell.children[1],tabs=lab.querySelector('.switches').children;
 const controls=lab.querySelector('.transport').children;
 const watch=lab.querySelector('.watch');
 const visibleCode=()=>lab.querySelector('pre').children.map(line=>line.textContent).join('');
 assert.match(visibleCode(),/int f\(/);
 tabs[1].click();assert.match(visibleCode(),/!= null/);
 tabs[2].click();assert.match(visibleCode(),/int solve\(/);
 controls[2].click();
 const firstFrame=watch.children[1];
 controls[1].click();assert.notEqual(watch.children[1],firstFrame);
 controls[0].click();assert.equal(watch.children[1],firstFrame);
 controls[3].click();assert.match(visibleCode(),/int f\(/);

 const formats=lab.querySelector('.formats').children;
 controls[1].click();
 const step=watch.children[2].textContent;
 formats[1].click();assert.match(visibleCode(),/def f/);
 formats[2].click();assert.match(visibleCode(),/Solve/);
 assert.equal(watch.children[2].textContent,step);
 formats[0].click();controls[3].click();
 const boardSource=vm.runInContext('boardSource',ctx);
 const trace=vm.runInContext('javaTrace',ctx),source=vm.runInContext('javaSource',ctx);
 function checkJava(){
   const {graph,model}=snap();
   for(let v=0;v<3;v++){
     const {lines}=source(model,v);
     const {frames}=trace(model,graph,v,graph.root);
     assert(frames.every(f=>lines[f.line]&& !f.note.includes('undefined')));
     for(const language of ['Python','Pseudocode']){
       const {lines,lineMap}=boardSource(model,v,language);
       assert(frames.every(f=>lines[lineMap[f.line]]));
     }
     assert.equal(frames.at(-1).n.value,graph.root.value);
     assert(frames.length<10000);
     if(graph.root.calls>1500&&v===0)assert(frames.some(f=>f.kind==='fold'));
     if(v===1)assert(frames.some(f=>f.kind==='hit'));
     if(v===2)assert(!lines.some(l=>/\bf\(/.test(l)));
   }
 }
 const options=()=>get('moves').children;
 const choose=b=>{assert(b,g.name+': '+get('talk').textContent);b.click();count++;for(const f of [...timers.keys()]){timers.delete(f);f()}};
 const find=re=>options().find(b=>re.test(b.textContent));
 const run=hard=>{
  checkJava();let {graph,model}=snap();assert.equal(graph.root.value,scoring[g.i][+hard]);assert(graph.hits.length);
  assert(get('goal').textContent.length>30);
  assert.match(get('board').innerHTML,/What does each move do/);
  assert.doesNotMatch(get('board').innerHTML,/undefined|NaN/);
  let plans=graph.routes.length?graph.routes:[null];
  for(const plan of plans){
   let i=0;
   while(snap().mode==='play'&&i<25){
    let n=snap().stack.at(-1),e=plan?plan[i]:n.edges.find(e=>e.value===n.value);
    choose(options()[e.i]);i++
   }
   assert(i<25);if(find(/Try another run/))choose(find(/Try another run/))
  }
 };
 if(g.i===10){
   const current=()=>snap().message(snap().stack.at(-1));
   assert.match(get('board').innerHTML,/Your message/);
   choose(find(/^Keep C/));assert.equal(snap().score,0);
   choose(find(/^Insert U before A/));assert.equal(current(),'CUAT');assert.equal(snap().score,1);
   choose(find(/^Undo/));assert.equal(current(),'CAT');assert.equal(snap().score,0);
   choose(find(/^Delete A/));assert.equal(current(),'CT');
   choose(find(/^Undo/));choose(find(/^Replace A/));assert.equal(current(),'CUT');
   choose(find(/^Keep T/));
   for(const [source,dest,cost] of [['CAT','CART',1],['BOAT','BAT',1],['CAT','COAT',1],['HORSE','ROS',3],['INTENTION','EXECUTION',5]]){
     choose(find(/^Next repair/));
     checkJava();assert.equal(current(),source);assert.equal(snap().model.words[1],dest);
     while(snap().mode==='play'){
       const n=snap().stack.at(-1);
       choose(options()[n.edges.find(e=>e.value===n.value).i])
     }
     assert.equal(snap().score,cost);assert(visibleCode().includes(dest));
   }
   get('reset').onclick()
 }
 run(false);choose(find(/Replay my/));
 let loops=0;
 while(snap().stage!==4&&loops++<90){
   const prev=options();
   for(const b of prev){
     if(/Jump to|Calculate again/.test(b.textContent))continue;
     choose(b);if(options()!==prev)break;
   }
   assert.notEqual(prev,options())
 }
 assert(loops<90);run(true);choose(find(/Unlock code|Final distress/));
 if(g.i===0){choose(find(/latest two/));while(find(/Add and shift/))choose(find(/Add and shift/));choose(find(/Fast forward/));choose(find(/Unlock code/))}
 assert.equal(snap().stage,5);
 for(let i=0;i<5;i++)get('walk').children[0].click();
 assert.equal(events.filter(e=>e[1]==='level_complete').length,1);
 assert.equal(events.filter(e=>e[1]==='game_complete').length,+(g.i===14));
 console.log(g.name,'OK')
}
assert.deepEqual(allLessons.sort((a,b)=>a-b),Array.from({length:53},(_,i)=>i+1));
console.log(count+' interactions tested')
