function solve(m){
  // A state is a tuple of integers. Split moves have two children, both required.
  const bank=new Map(), order=[], visits=[], hits=[], routes=[];
  function calc(a,path=[]){
    const k=a.join(','),node={a,k,name:m.describe(...a),path,edges:[],calls:1};
    visits.push(node);
    if(bank.has(k)){
      const old=bank.get(k);hits.push({...old,path,first:old.path});return old
    }
    const moves=m.expand(...a);
    if(typeof moves==='number')node.value=moves;
    else{
      node.edges=moves.map(([label,cost,...rest],i)=>{
        const kids=rest.map((b,j)=>calc(b,path.concat(label+(rest.length>1?(j?' R':' L'):''))));
        node.calls+=kids.reduce((n,x)=>n+x.calls,0);
        return {label,cost,kids,i,value:kids.reduce((s,x)=>s+x.value,cost)}
      });
      const values=node.edges.map(x=>x.value);
      node.value=m.goal==='count'?values.reduce((x,y)=>x+y,0):Math[m.goal](...values)
    }
    bank.set(k,node);order.push(node);
    return node
  }
  const root=calc(m.start);
  if(m.goal==='count'){
    function walk(n,path){
      if(!n.edges.length&&n.value)routes.push(path);
      n.edges.forEach(e=>walk(e.kids[0],[...path,e]))
    }walk(root,[])
  }
  return {bank,root,order,visits,hits,routes}
}
function arcade(){
  const $=s=>document.getElementById(s);
  const storage={
    read(k){try{return localStorage.getItem('arcade-v1-'+k)}catch{return null}},
    save(k,v){try{localStorage.setItem('arcade-v1-'+k,v)}catch{}}
  };
  const send=(name,extra={})=>{
    if(!window.dpAnalyticsLoaded)return;
    function log(){window.dataLayer.push(arguments)}
    log('event',name,extra)
  };
  if(!$('game')){
    const cards=[...document.querySelectorAll('.card')];
    let next=cards.find(x=>!storage.read(x.dataset.id));
    const completed=cards.filter(x=>storage.read(x.dataset.id));
    completed.forEach(x=>x.classList.add('cleared'));
    if(completed.length){
      $('record').textContent=`${completed.length} of 15 complete · 53 practice problems`;
      if(next){$('start').href=next.href;$('start').textContent='Resume '+next.querySelector('strong').textContent+' →'}
    }
    $('start').onclick=()=>send('start_adventure',{course:'arcade'});
    return
  }
  const g=JSON.parse($('config').textContent),id=g.i;
  const report=(event,data={})=>send(event,{course:'arcade',level_name:g.name,level_number:id+1,...data});
  const tag=(s,cls='pill')=>`<span class="${cls}">${s}</span>`;
  const color=i=>['#59ead2','#ffba68','#8baaff','#ff92ba','#d4a0ff'][i%5];
  const $board=$('board'),panel=$('moves');
  let mode,model,graph,stage,stack,history,score,found,sound=false,audio,xp=0,prizes=new Set(),timer,acted=false;
  function tone(win=false){
    if(!sound)return;
    try{
      audio=audio||new AudioContext();
      const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
      o.frequency.value=win?410:210;o.frequency.exponentialRampToValueAtTime(win?1160:470,now+.18);
      v.gain.value=.035;v.gain.exponentialRampToValueAtTime(.0001,now+.24);
      o.connect(v);v.connect(audio.destination);o.start();o.stop(now+.25)
    }catch{}
  }
  function award(key){
    if(prizes.has(key))return;
    prizes.add(key);xp+=100;$('xp').textContent=xp+' XP';tone(true);
    $('spark').innerHTML=Array.from({length:26},(_,i)=>`<i style="--x:${Math.round(Math.cos(i*2.4)*Math.random()*240)}px;--y:${Math.round(Math.sin(i*2.4)*Math.random()*155)}px;background:${color(i)}"></i>`).join('')+'<strong>+100 XP</strong>'
  }
  function button(label,fn,cls=''){
    let b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;
    b.onclick=()=>{tone();fn()};panel.append(b);return b
  }
  function draw(heading,body,speech){
    clearTimeout(timer);
    $('steps').innerHTML=['Play','Rewind','Memory','Build','Boss','Java'].map((s,i)=>tag((i<stage?'✓ ':'')+s,i===stage?'now':i<stage?'past':'')).join('');
    $board.innerHTML=`<div class="caption">${heading}</div>${body}`;
    $('talk').textContent=speech;panel.replaceChildren();$('reply').textContent='';
    $('skip').hidden=stage!==0;
  }
  function hint(msg){$('reply').textContent=msg}
  function question(correct,other,explain,yes){
    let opts=[...new Set([correct,...other])].slice(0,3);
    let off=Math.floor(Math.random()*opts.length);
    opts=opts.slice(off).concat(opts.slice(0,off));
    opts.forEach(x=>button(String(x),()=>{if(x===correct)yes();else hint(explain)}))
  }
  function math(n){
    let vals=n.edges.map(e=>e.value);
    if(!vals.length)return 'End of this branch';
    return model.goal==='count'?vals.join(' + '):(model.goal==='min'?'Smallest':'Largest')+' of '+vals.join(', ')
  }
  function art(){
    // Decorative motion is isolated from the game controls.
    $('art').innerHTML=`<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><radialGradient id="sphere" cx=".3" cy=".2" r=".8"><stop stop-color="${color(id)}"/><stop offset="1" stop-color="#263764"/></radialGradient></defs>
    ${Array.from({length:60},(_,i)=>`<circle class="star" cx="${(i*227)%800}" cy="${(i*i*17)%351}" r="${1+i%3*.5}" fill="white" style="animation-delay:-${i%7}s"/>`).join('')}
    <g class="moon"><circle cx="697" cy="78" r="57" fill="url(#sphere)"/><ellipse cx="697" cy="78" rx="91" ry="15" transform="rotate(-23 697 78)" fill="none" stroke="${color(id)}" stroke-width="5"/></g>
    <path fill="#233e63" d="M0 300L124 262 177 288 290 237 376 298 497 265 608 299 727 240 800 290V360H0Z"/>
    <path fill="#152b47" d="M0 311Q160 267 328 314T800 298V360H0Z"/>
    <path class="meteor" d="M0 0l54 -27" stroke="#fff3ac" stroke-width="2"/></svg>`
  }
  function visual(n){
    const b=model.layout(...n.a),cols=b.cols||b.values.length;
    const high=Math.max(...(b.bars||[1]));
    const tiles=b.values.map((v,i)=>{
      let on=b.lit.includes(i),klass='tile'+(on?' lit':'')+(b.dim.includes(i)?' dim':'');
      if(b.bars)return `<div class="${klass} rod" style="--h:${30+78*v/high}px">${v}</div>`;
      return `<div class="${klass}${v===''?' void':''}">${v}${on&&id===11?`<sup>${b.lit[0]===b.lit[1]?'AB':b.lit[0]===i?'A':'B'}</sup>`:''}</div>`
    }).join('');
    return `<div class="piece">${g.icon}</div><div class="grid ${b.bars?'bars':''}" style="--cols:${cols}">${tiles}</div><div class="legend">${b.legend||n.name}</div>`
  }
  function setup(hard){
    stage=hard?4:0;model=mission(id,hard);graph=solve(model);found=new Set();resetRound()
  }
  const active=()=>stack[stack.length-1];
  function resetRound(){stack=[graph.root];history=[];score=0;play()}
  const count=()=>model.goal==='count';
  const routeKey=p=>p.map(e=>e.i).join('.');
  function apply(e){
    stack.pop();score+=e.cost;stack.push(...e.kids.slice().reverse());
    while(stack.length&&!active().edges.length){score+=active().value;stack.pop()}
  }
  function animateMove(e){
    const lit=[...$board.querySelectorAll('.tile.lit')];
    const pieces=[...$board.querySelectorAll('.tile')];
    const fly=(icon,from,to,offset=0)=>{
      if(!from||!from.getBoundingClientRect||!from.animate)return;
      const field=$('field'),base=field.getBoundingClientRect(),a=from.getBoundingClientRect(),b=to?.getBoundingClientRect();
      const f=document.createElement('div');
      f.textContent=icon;f.style.cssText='position:absolute;font-size:34px;pointer-events:none;z-index:3;top:0;left:0';
      field.append(f);
      let x=a.left-base.left+a.width/2-17+offset,y=a.top-base.top+a.height/2-22;
      let endX=b?b.left-base.left+b.width/2-17:base.width/2-17,endY=b?b.top-base.top+b.height/2-22:20;
      f.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${(x+endX)/2}px,${(y+endY)/2-36}px) scale(1.25)`},{transform:`translate(${endX}px,${endY}px) scale(.7)`,opacity:.25}],{duration:510,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>f.remove();
    };
    const dest=e.kids[0]?model.layout(...e.kids[0].a).lit:[];
    if(id===0){
      const passengers=lit.slice(-(e.i+1));
      passengers.forEach(p=>p.textContent='✦');
      fly('🚀',passengers[0],null);
    }else if(id===11){
      const x=active().a,cols=model.layout(...x).cols;
      fly('🤖',pieces[x[0]*cols+x[1]],pieces[dest[0]],-7);
      fly('🛸',pieces[x[0]*cols+x[2]],pieces[dest[1]],7);
    }else if([1,3,4,8,9].includes(id)){
      fly(g.icon,lit.at(-1),pieces[dest[0]])
    }else if([7,10,13].includes(id)){
      lit.forEach((p,i)=>fly(p.textContent,p,pieces[dest[i]]))
    }else if([12,14].includes(id)){
      lit.forEach(p=>{if(p.animate)p.animate([{filter:'brightness(1)'},{filter:'brightness(2)',transform:'scale(.85)'},{filter:'brightness(1)'}],480)})
    }else fly(g.icon,lit[0]||pieces[0],null)
}
  function move(e){
    if(mode!=='play')return;
    if(!acted){acted=true;report('level_start')}
    const moving=!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if(moving)animateMove(e);
    mode='moving';history.push(e);apply(e);
    panel.querySelectorAll('button').forEach(b=>b.disabled=true);
    timer=setTimeout(()=>{if(stack.length)play();else finish()},moving?520:10)
  }
  const trail=()=>history.map(x=>tag(x.label)).join(' ');
  function play(){
    mode='play';
    let n=active();
    const goal=count()?`${found.size} / ${graph.root.value} plans`: `${model.goal==='min'?'Lowest':'Highest'} target ${graph.root.value} · Current ${score}`;
    draw((model.hard?'BOSS · ':'')+goal,visual(n)+`<div class="trail">${trail()}</div>`,
      (model.hard?model.variation:g.goal)+' '+(stack.length>1?`${stack.length-1} more groups queued. `:'')+(id===0?'Order matters. A Twin needs two passengers.':'Choose a move at '+n.name+'.'));
    n.edges.forEach(e=>button(e.label,()=>move(e),'action'));
    if(history.length)button('Undo',()=>{
      const past=history.slice(0,-1);stack=[graph.root];score=0;history=past;past.forEach(apply);play()
    },'muted');
    button('Hint',()=>{
      if(count()){
        const p=graph.routes.find(p=>!found.has(routeKey(p))&&history.every((e,i)=>e===p[i]));
        hint(p?'Try '+p[history.length].label+' next.':'This start has no new finishes. Undo or reset this round.')
      }else{
        let possible=score+stack.reduce((v,x)=>v+x.value,0);
        hint(possible!==graph.root.value?'An earlier choice put the target out of reach. Undo and try a different move.':'Try '+n.edges.find(e=>e.value===n.value).label+'. Think about what it leaves behind.')
      }
    },'muted');
    if(history.length)button('Reset round',resetRound,'muted');
    if(found.size)hint('Logged: '+graph.routes.filter(p=>found.has(routeKey(p))).map(p=>p.map(e=>e.label.split(' ·')[0]).join(' → ')).join('  |  '))
  }
  function finish(){
    mode='end';
    const k=routeKey(history),fresh=!found.has(k);
    let good=count()?score===1&&fresh:score===graph.root.value;
    if(good){found.add(k);award(stage+'-'+(count()?k:'best'))}
    const done=count()?found.size===graph.root.value:good;
    let message=count()?score===0?'That route got stuck. Try an earlier turn.':!fresh?'That plan is already logged. Try a different choice.':`New plan! ${graph.root.value-found.size} still hidden.`:good?'You reached the optimal score.':`You got ${score}. The target is ${graph.root.value}. Compare what each move leaves behind.`;
    draw(done?'Mission clear':'Flight log',`<div class="piece">${done?'🏆':g.icon}</div><h2>${count()?found.size+' / '+graph.root.value+' plans':score+' points'}</h2><div class="trail">${trail()}</div>`,done?(stage===4?'You solved a changed problem. Now match the original mission to Java.':'Could you predict the answer without playing every route? Follow your first move inside the computer.'):message);
    if(!done)button('Try another run',resetRound);
    else if(stage===4)button(id===0?'Final distress call →':'Unlock Java →',id===0?distress:complete);
    else button('Replay my decisions →',rewind);
    if(!good)button('Show a winning start',()=>hint(count()?graph.routes.find(p=>!found.has(routeKey(p))).map(e=>e.label).join(' → '):'Start with '+graph.root.edges.find(e=>e.value===graph.root.value).label+'.'),'muted')
  }
  let chain,step;
  function rewind(){
    setupReplay();chain=[];let n=graph.root;
    while(n.edges.length){
      let e=history[chain.length];
      if(!n.edges.includes(e))e=n.edges.find(e=>e.value===n.value)||n.edges[0];
      chain.push({n,e});n=e.kids[0]
    }
    chain.push({n});step=0;descend()
  }
  function setupReplay(){
    mode='lesson';stage=1;report('arcade_replay');
  }
  function pathView(){
    return '<div class="stack">'+chain.slice(0,step+1).map(({n,e},i)=>`<div class="${i===step?'focus':''}">${n.name}<small>${i===step?'You are here':e.label+' ↓ waiting for an answer'}</small></div>`).join('')+'</div>'
  }
  function descend(){
    const {n,e}=chain[step];
    if(!e){
      let note=g.base;
      if(id===14&&n.a[2])note='You built this rectangle. Its area is width times the shortest height. The array is complete.';
      if(id===0)note='Everyone boarded. Does an empty platform mean failure, or did we just finish one plan?';
      draw('The stopping point',pathView(),note+' What number goes back to the caller?');
      question(n.value,[0,1,n.value+1],`Here the answer is ${n.value}. `+g.base,()=>{award('base');step--;ascend()});return
    }
    draw('Ask a smaller question',pathView(),`${n.name}. Take “${e.label}”. The current mission waits while we solve ${e.kids[0].name}. ${e.kids.length>1?'Both pieces must be finished. We visit the left one first.':''}`);
    button('Follow '+e.label+' ↓',()=>{step++;descend()});
    if(step)button('Jump to the stopping point',()=>{step=chain.length-1;descend()},'muted')
  }
  function branches(n){
    return `<div class="fork">${n.edges.map(e=>`<div>${e.label}<small>${[...(e.cost||!e.kids.length?[String(e.cost)]:[]),...e.kids.map(k=>`${k.name} (${k.value})`)].join(' + ')}</small><b>${e.value}</b></div>`).join('')}</div>`
  }
  function ascend(){
    if(step<0){repeat();return}
    const n=chain[step].n;
    draw('Send the answer back ↑',`<h2>${n.name}</h2>`+branches(n),`The smaller missions answered. ${g.rule} ${math(n)}. What goes back?`);
    question(n.value,[n.value+1,Math.max(0,n.value-1),n.value+2],math(n)+' gives '+n.value+'. Each card includes the immediate cost or reward.',()=>{
      award('return'+step);step--;ascend()
    })
  }
  function repeat(){
    mode='lesson';stage=2;
    let hit=graph.hits.slice().sort((a,b)=>b.calls-a.calls)[0];
    let first=hit.first.join(' → '),second=hit.path.join(' → ');
    draw('Two paths, one question',`<div class="fork"><div>Timeline A<small>${first}</small></div><div>Timeline B<small>${second}</small></div></div><h2>↘ ${hit.name} ↙</h2>`,
      `You just used recursion. A mission asks smaller missions for answers, then combines them. Both timelines need the same answer for ${hit.name}. What should we keep as its memory key?`);
    question(g.state,['Every move that came before','Only the number of turns'],'Which facts determine the choices that are still legal? '+g.state+'.',()=>{award('key');memory(hit)})
  }
  function memory(hit){
    draw('Memory computer',`<div class="readout">${hit.name}<strong>${hit.value}</strong>saved answer</div>`,
      `One timeline already calculated this. Another arrives. Would you solve it again or read the saved answer?`);
    button('Calculate again',()=>hint(`That works, but it repeats ${hit.calls} call${hit.calls===1?'':'s'}. Try the memory bank.`),'muted');
    button('Read saved answer',()=>{
      award('cache');
      draw('Memoization',`<div class="fork"><div>Plain recursion<b>${graph.root.calls}</b>calls</div><div>With memory<b>${graph.visits.length}</b>calls including lookups</div></div>`,
        `The answer is still ${graph.root.value}. We computed ${graph.bank.size} different states and reused ${graph.hits.length} saved answers. This is memoization. Can we fill those answers in advance?`);
      button('Build the table →',()=>build(0))
    })
  }
  function build(index){
    stage=3;
    const rows=graph.order.filter(n=>n.edges.length);
    let turns=[...new Set([0,Math.floor(rows.length/2),rows.length-1])].map(i=>rows[i]);
    const n=turns[index],before=graph.order.slice(0,graph.order.indexOf(n));
    draw('Build from solved states',`<div class="trail">${before.slice(-5).map(r=>tag(r.name+' = '+r.value)).join('')}</div><h2>${n.name}</h2>`+branches(n),
      `We start at the stopping points. The computer fills intermediate entries only after their children are ready. Fill this entry. ${math(n)}.`);
    question(n.value,[n.value+1,n.value+2],'Use the totals in the cards. '+math(n)+' gives '+n.value+'.',()=>{
      award('row'+index);
      if(index+1<turns.length)build(index+1);
      else storageQuiz()
    })
  }
  function storageQuiz(){
    let options=[
      ['Last two counts','Last count alone'],['Next K costs','Just the nearest rock'],['Next two totals','Largest tree alone'],['One row','One column number'],['One cost row','The last tile price'],['Sweep capacity downward','Sweep upward and reuse a crate'],['Fill amounts upward','Ignore smaller amounts'],['Two rows of lengths','Only the last letter'],['Smallest tail per length','Only the largest altitude'],['Separate holding and empty states','Only the current price'],['Two rows of costs','Only the number of edits so far'],['Two layers of column pairs','Only one rover’s column'],['Keep all needed split costs','Just the latest interval'],['Up to K suffix counts','Only the first letter'],['Stack of unresolved heights','Only the tallest bar']
    ][id];
    draw('Memory pressure',`<div class="piece">🛰️</div><h2>${graph.bank.size} entries</h2>`,
      'Filling answers in dependency order is tabulation. Now the station is short on memory. Which strategy keeps the information we need?');
    question(options[0],[options[1]],g.space,()=>{
      award('space');draw('Upgrade installed',`<div class="piece">⚡</div><h2>Rule change</h2>`,g.space+' '+model.variation);
      button('Play the boss round →',()=>setup(true))
    })
  }
  function distress(){
    let a=1n,b=1n,i=1;
    draw('Final distress call','<div class="piece">🛸</div><h2>100 astronauts</h2>',
      'The original Solo and Twin ships are back. With two slots left, which two counts do you keep when calculating the next one?');
    question('The latest two',['The first two','The largest ship size'],'Each new count is the sum of its two immediate predecessors.',()=>{
      function tick(){
        const done=i===100;
        draw('Two-slot computer · '+i+' / 100', '<div class="fork"><div>'+ (i-1)+' waiting<b>'+a.toLocaleString()+'</b></div><div>'+i+' waiting<b>'+b.toLocaleString()+'</b></div></div>',
          done?'99 additions, two retained counts. This result exceeds Java long. Use BigInteger to keep the exact count.':'Add the two counts. Move the newer count left and put the sum on the right.');
        if(done){award('hundred');button('Unlock Java →',complete);return}
        function advance(){[a,b]=[b,a+b];i++;tick()}
        if(i<=3)button('Add and shift →',advance);
        else {button('Fast forward',()=>{while(i<100){[a,b]=[b,a+b];i++}tick()});timer=setTimeout(advance,65)}
      }
      tick()
    })
  }
  function complete(){
    stage=5;mode='done';award('java');
    const first=!storage.read(id);storage.save(id,1);
    report('level_complete',{completion:'boss'});
    if(first&&Array.from({length:15},(_,i)=>storage.read(i)).every(Boolean))report('game_complete',{level_count:15});
    draw('Mission complete',`<div class="piece">🏆</div><h2>${g.name} · ${xp} XP</h2>`,g.transfer);
    button('Walk through Java',()=>{$('java').open=true;$('java').scrollIntoView({block:'start'})});
    button(id===14?'Back to games':'Next game →',()=>location.href=document.querySelector('.end a:last-child').href,'muted')
  }
  function java(){
    const [complexity,code]=javaExamples[id];
    $('complexity').textContent='Original board · '+complexity;
    const sections=code.split('|').map(s=>s.trimEnd().split('\n'));
    const lines=sections.flat();let i=0;
    const chunks=lines.map(v=>{const line=document.createElement('span');line.textContent=v+'\n';$('code').append(line);return line});
    const b=document.createElement('button');b.textContent='Step through the logic →';$('walk').append(b);
    const info=document.createElement('p');$('walk').append(info);
    b.onclick=()=>{
      const explanations=['State: '+g.state,g.base,g.rule,g.space];
      let start=sections.slice(0,i).flat().length,end=start+sections[i].length;
      chunks.forEach((x,j)=>x.classList.toggle('lit',j>=start&&j<end));
      info.textContent=explanations[i];i=(i+1)%4
    }
  }
  $('reset').onclick=()=>setup(false);
  $('skip').onclick=()=>{if(mode==='moving')return;history=[];rewind()};
  $('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'Sound on':'Sound off';tone()};
  document.addEventListener('keydown',e=>{
    if(mode==='play'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-9]$/.test(e.key))panel.querySelectorAll('.action')[+e.key-1]?.click()
  });
  function enrich(){
    // Keep ordinary lesson URLs available for crawlers, keyboard users and new tabs.
    const links=document.querySelector('.links');
    if(!links)return;
    const variants=[
      'Count launch orders. Treat each flight as a recursive call with fewer people.',
      'Replace ship seats with step sizes. Which part of the recurrence stays unchanged?',
      'Compare landing prices before deciding between two rocks.',
      'Let the frog test K landings instead of two. Only the number of edges changes.',
      'Choose a tree or pass it. Taking a tree skips one neighbor.',
      'Replace fruit with loot. Try the same decisions and compare the totals.',
      'Make the street a ring. Compare excluding the first house with excluding the last.',
      'Remove the coral. How many more paths now meet at the same tile?',
      'Block a square. Give it zero routes before adding the neighboring counts.',
      'Replace the number of routes with the minimum fuel cost.',
      'Change east and south to the two children below each triangle cell.',
      'Start anywhere in row one. Compare the three reachable cells below.',
      'Keep both rover columns in the same state. Check the reward when they overlap.',
      'Forget cargo value. Can you hit an exact weight?',
      'Can the cargo split evenly? An odd total makes that impossible.',
      'Count successful subsets instead of returning yes or no.',
      'Find the reachable weight nearest half the total.',
      'Choose a plus or minus sign for each number and count paths to the target.',
      'Spend weight for value. Each crate is available once.',
      'After taking a crate, stay at that item so it remains available.',
      'Minimize how many coins you spend to make the exact total.',
      'Count combinations. Do not count different orders of the same coins twice.',
      'Replace weight by length and profit by the price of each piece.',
      'Match letters in order. Gaps are allowed in both signals.',
      'Recover a signal by walking backward through the winning choices.',
      'Forbid gaps. A mismatch now resets a matching run.',
      'Merge both signals, writing each shared letter only once.',
      'Compare a message with its reverse to find how many insertions are needed.',
      'Keep the shared subsequence and count every deletion outside it.',
      'Give insert, delete and replace their own outgoing edges.',
      'A star can consume nothing or consume one character and remain available.',
      'Count every embedding of the target instead of maximizing its length.',
      'Keep the best chain ending at each balloon.',
      'Keep the smallest tail per chain length. Find its replacement by binary search.',
      'Store both the best length and how many chains reach it.',
      'Combine rising and falling chains. Count the peak only once.',
      'Replace height comparisons with divisibility after sorting.',
      'A word can follow a shorter word only when one letter is added.',
      'One sale allowed. Track the cheapest earlier purchase.',
      'Remove the sales limit. What state can you drop?',
      'Stop after two completed sales.',
      'Turn the sale limit into a variable in the state.',
      'After a sale, skip the next day.',
      'Subtract a fee once per sale. Does your best trade change?',
      'Choose the final matrix join, then solve both sides.',
      'Choose the first cut so the two remaining pieces become independent.',
      'Choose the final balloon, when its outside neighbors are known.',
      'Allow only palindrome pieces. Minimize the number of cuts.',
      'Choose a block of at most K items and add its maximum times its length.',
      'Find the nearest smaller bar on each side with a monotonic stack.',
      'Accumulate consecutive ones as heights. Reset at zeros and solve each row.',
      'Ask whether the suffix can be decoded at all.',
      'Remember every valid sentence ending, not just the number of readings.'
    ];
    const area=document.createElement('section');links.after(area);
    links.querySelectorAll('a').forEach((a,i)=>{
      a.addEventListener('click',event=>{
        if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
        event.preventDefault();area.replaceChildren();
        const lesson=g.ids[i],title=document.createElement('h3'),p=document.createElement('p');
        title.textContent=a.textContent.replace('↗','');
        p.textContent=variants[lesson-1];
        const back=document.createElement('button'),full=document.createElement('a'),frame=document.createElement('iframe');
        back.textContent='Return to game ↑';back.className='muted';
        back.onclick=()=>{area.replaceChildren();$('game').scrollIntoView();a.focus({preventScroll:true})};
        full.href=a.href;full.textContent=' Open full lesson ↗';full.target='_blank';full.rel='noopener';
        frame.title=title.textContent;frame.src=a.href;
        frame.style.cssText='display:block;width:100%;height:75vh;border:1px solid #345179;border-radius:16px;margin:16px 0;background:white';
        area.append(title,p,back,full,frame);area.scrollIntoView({block:'start'});
        report('practice_variation',{lesson_number:lesson})
      })
    })
}
  enrich();art();java();setup(false)
}
arcade();
