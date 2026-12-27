function mission(id,hard=false,practice){
  // Each move is [label, immediate reward or cost, ...remaining missions].
  // A numeric result ends the current branch. Small boards let us replay every call.
  const min='min',max='max',sum='count';
  const make=(goal,start,describe,expand,layout,variation)=>({id,hard,goal,start,describe,expand,layout,variation});
  const range=n=>Array.from({length:n},(_,i)=>i);
  const tiles=(values,lit=[],dim=[])=>({values,lit,dim});
  const grid=(rows,lit,dim=[])=>({...tiles(rows.flat(),lit,dim),cols:rows[0].length});
  const tail=(s,i)=>s.slice(i)||'∅';
  const arrows=['↙','↓','↘'];
  if(id===0){
    const seats=hard?3:2;
    return make(sum,[4],n=>`${n} waiting`,n=>n===0?1:range(Math.min(n,seats)).map(i=>[['Solo · 1','Twin · 2','Shuttle · 3'][i],0,[n-i-1]]),
      n=>tiles(range(4).map(i=>i<n?'🧑‍🚀':'✓'),range(n)),'A third ship carries exactly three. Find all the new orders too.');
  }
  if(id===1){
    const h=hard?[2,8,7,3,9,4]:[1,8,3,9,4],k=hard?3:2;
    return make(min,[0],i=>`rock ${i+1}`,i=>i===h.length-1?0:range(Math.min(k,h.length-i-1)).map(d=>{
      let j=i+d+1,c=Math.abs(h[i]-h[j]);return [`Rock ${j+1} · ${c} energy`,c,[j]]}),
      i=>({...tiles(h,[i],range(i)),bars:h,legend:`Heights · leap up to ${k} rocks`}), 'Jet boots allow three rocks per leap. Every legal landing is a candidate.');
  }
  if(id===2){
    const a=hard?[9,3,4,2,8]:[4,7,5,2,6];
    return make(max,[0,0],(i,f)=>`tree ${i+1}${f?' · last locked':''}`,(i,f)=>{
      if(i>=a.length-f)return 0;
      return [[`Pick +${a[i]}`,a[i],[i+2,hard&&i===0?1:f]],['Pass',0,[i+1,f]]]
    },(i,f)=>({...tiles(a.map(v=>'🍑 '+v),[i],range(i).concat(f?[a.length-1]:[])),legend:hard?'Ring orchard · first and last touch':'Pick locks the next tree'}),
    'The orchard is a ring. Pick tree one and the last tree locks too. Remember that lock.');
  }
  if(id===3||id===4){
    let count=id===3;
    const a=count?(hard?[[1,1,1,1],[1,0,1,1],[1,1,1,1]]:[[1,1,1],[1,0,1],[1,1,1]]):(hard?[[4],[2,7],[9,5,1],[6,2,9,3]]:[[1,3,9],[2,8,1],[2,1,3]]);
    let tri=!count&&hard,w=tri?4:a[0].length;
    const board=a.map((row,i)=>range(w).map(j=>row[j]===undefined?'':count?!row[j]?'🪸':i===a.length-1&&j===w-1?'🚩':'·':row[j]));
    return make(count?sum:min,[0,0],(i,j)=>`row ${i+1} · col ${j+1}`,(i,j)=>{
      if(i===a.length-1&&(tri||j===w-1))return count?1:a[i][j];
      const next=tri?[[i+1,j,'↓'],[i+1,j+1,'↘']]:[[i,j+1,'East →'],[i+1,j,'South ↓']];
      let moves=next.filter(([r,c])=>a[r]?.[c]).map(([r,c,s])=>[s,count?0:a[i][j],[r,c]]);
      return moves.length?moves:0
    },(i,j)=>({...grid(board,[i*w+j]),legend:count?'Reach the flag · avoid coral':tri?'Descend straight or diagonally right':'Move right or down · pay on departure'}),
    count?'A longer reef has extra paths around the coral. Find every one.':'A triangular slope. Descend straight or diagonally right. Any bottom tile finishes.');
  }
  if(id===5){
    const items=[[2,6],[3,9],[2,5],[1,3]],cap=5;
    return make(max,[0,cap],(i,w)=>`crate ${i+1} · ${w} kg free`,(i,w)=>{
      if(i===items.length||!w)return 0;
      let [kg,v]=items[i],moves=[['Skip crate',0,[i+1,w]]];
      if(kg<=w)moves.push([`Load +${v}`,v,[hard?i:i+1,w-kg]]);
      return moves
    },(i,w)=>({...tiles(items.map(([kg,v])=>`${kg}kg · ${v}★`),[i],range(i)),legend:`${w} kg free · stars are value`}),
    'The supply line restocks. Loading keeps the same crate available. Skipping moves on.');
  }
  if(id===6){
    const sizes=[1,3,4];
    if(hard)return make(sum,[0,6],(i,x)=>`${x} left · size ${sizes[i]||'–'}`,(i,x)=>{
      if(!x)return 1;if(i===sizes.length||sizes[i]>x)return 0;
      return [[`Use ${sizes[i]}`,0,[i,x-sizes[i]]],['Next size',0,[i+1,x]]]
    },(i,x)=>({...tiles(sizes,[i],range(i)),legend:`${x} needed · use or move on`}),
    'Now count combinations for 6. Use a size repeatedly or retire it forever. This prevents counting 3 + 1 and 1 + 3 twice.');
    return make(min,[6],x=>`${x} charge left`,x=>!x?0:sizes.filter(v=>v<=x).map(v=>[`Charge ${v}`,1,[x-v]]),
     x=>({...tiles(range(6).map(i=>i<6-x?'◆':'◇'),range(6-x)),legend:`${x} needed · every crystal costs one move`}),
     'Count unordered combinations instead of minimizing moves.');
  }
  if(id===7||id===10){
    const edit=id===10;
    const [a,b]=edit?(practice||(hard?['CART','CASTS']:['CAT','CUT'])):(hard?['ABBA','ABA']:['AXBC','ABC']);
    const count=!edit&&hard;
    const puzzle=make(count?sum:edit?min:max,[0,0],(i,j)=>`${tail(a,i)} / ${tail(b,j)}`,(i,j)=>{
      if(count){
        if(j===b.length)return 1;if(i===a.length||a.length-i<b.length-j)return 0;
        const v=[['Skip '+a[i],0,[i+1,j]]];if(a[i]===b[j])v.push(['Use '+a[i],0,[i+1,j+1]]);return v
      }
      if(edit){
        if(i===a.length&&j===b.length)return 0;
        if(i===a.length)return [['Add '+b[j]+' at end',1,[i,j+1]]];
        if(j===b.length)return [['Delete '+a[i],1,[i+1,j]]];
      }else if(i===a.length||j===b.length)return 0;
      let v=edit?[['Delete '+a[i],1,[i+1,j]],['Insert '+b[j]+' before '+a[i],1,[i,j+1]],['Replace '+a[i]+' → '+b[j],1,[i+1,j+1]]]:
       [['Skip upper '+a[i],0,[i+1,j]],['Skip lower '+b[j],0,[i,j+1]]];
      if(a[i]===b[j])return [[(edit?'Keep ':'Match ')+a[i],edit?0:1,[i+1,j+1]],...v.slice(0,2)];
      return v
    },(i,j)=>{let w=Math.max(a.length,b.length);return {...grid([[...a.padEnd(w)],[...b.padEnd(w)]],[i<a.length?i:-1,j<b.length?w+j:-1],[...range(i),...range(j).map(k=>w+k)]),legend:edit?'Turn top into bottom · leftovers cost 1 each':count?'Find every spelling of ABA in ABBA':'Match the lit letters · keep their order'}},
    edit?'Repair CART into CASTS. Inserting a letter consumes only the lower signal.':'How many ways can the upper trace spell the entire lower one? A matched character can also be skipped.');
    puzzle.words=[a,b];
    return puzzle;
  }
  if(id===8){
    const a=hard?[1,2,3,4,8,9]:[3,1,2,5,4,6];
    return make(max,[0,-1],(i,j)=>`slot ${i+1} · last ${a[j]||'–'}`,(i,j)=>{
      if(i===a.length)return 0;
      let v=[['Pass',0,[i+1,j]]];
      if(j<0||(hard?a[i]%a[j]===0:a[i]>a[j]))v.push(['Catch '+a[i],1,[i+1,i]]);
      return v
    },(i,j)=>({...tiles(a,[i,j],range(i).filter(x=>x!==j)),bars:a,legend:hard?'Each catch must be a multiple of the last':'Catch in strictly rising order'}),
    'Altitude locks changed. Each next balloon must be divisible by the last. Maximize the chain.');
  }
  if(id===9){
    let p=hard?[1,5,2,7,3,8]:[2,6,1,5,3],fee=hard?1:0;
    return make(max,[0,0,2],(i,h,k)=>`day ${i+1} · ${h?'held':'empty'} · ${k} sales`,(i,h,k)=>{
      if(i>=p.length||k===0)return 0;
      const v=[['Wait',0,[i+1,h,k]]];
      if(h)v.push([`Sell +${p[i]-fee}`,p[i]-fee,[i+(hard?2:1),0,k-1]]);
      else if(i+1<p.length)v.push([`Buy −${p[i]}`,-p[i],[i+1,1,k]]);
      return v
    },(i,h,k)=>({...tiles(p,[i],range(i)),bars:p,legend:`${h?'Holding one cell':'Empty hold'} · ${k} sales left · fee ${fee}`}),
    'Sales now cost one credit and force one day of cooldown. You still have two sales.');
  }
  if(id===11){
    const a=hard?[[2,0,3,1],[0,8,2,4],[6,1,9,0],[2,5,0,8]]:[[1,0,2],[1,9,1],[6,0,5]],w=a[0].length;
    return make(max,[0,0,w-1],(r,x,y)=>`row ${r+1} · ${x+1} & ${y+1}`,(r,x,y)=>{
      let v=a[r][x]+(x===y?0:a[r][y]);if(r===a.length-1)return v;
      let moves=[];for(let l=-1;l<=1;l++)for(let b=-1;b<=1;b++){
        let i=x+l,j=y+b;if(i>=0&&i<w&&j>=0&&j<w)moves.push([arrows[l+1]+' '+arrows[b+1]+' · '+(i+1)+','+(j+1),v,[r+1,i,j]])
      }return moves
    },(r,x,y)=>({...grid(a,[r*w+x,r*w+y]),legend:`A: column ${x+1} · B: column ${y+1} · select both moves`}),
    'A deeper crater. Each rover can move down-left, down or down-right. Shared tiles still pay only once.');
  }
  if(id===12){
    const p=hard?[0,2,4,7,10,12]:[3,2,6,4,2];
    return make(min,[0,p.length-1],(l,r)=>hard?`stick ${p[l]}–${p[r]}`:`lenses ${l+1}–${r}`,(l,r)=>{
      if(r-l<=1)return 0;
      return range(r-l-1).map(d=>{let k=l+d+1,v=hard?p[r]-p[l]:p[l]*p[k]*p[r];return [`${hard?'Cut at '+p[k]:'Join after '+k} · ${v}`,v,[l,k],[k,r]]})
    },(l,r)=>({...tiles(hard?p:p.slice(1).map((v,i)=>`${p[i]}×${v}`),range(r-l+(hard?1:0)).map(i=>l+i)),legend:hard?'Cut the lit stick · cost = its length':`Last join costs ${p[l]} × shared dimension × ${p[r]}`}),
    'Cut a stick at every marked point. Choose the first cut. Pay the full current length and finish both pieces.');
  }
  if(id===13){
    let s=hard?'aabcb':'pineapple',dict=['pin','pine','e','apple','app','le'];
    return make(hard?min:sum,[0],i=>tail(s,i),i=>{
      if(i===s.length)return 0+(hard?0:1);
      let moves=[];for(let j=i+1;j<=s.length;j++){
        let w=s.slice(i,j);
        if(hard?w===[...w].reverse().join(''):dict.includes(w))moves.push([w,hard&&j<s.length?1:0,[j]])
      }
      return moves.length?moves:0
    },i=>({...tiles([...s],[i],range(i)),legend:hard?'Fewest cuts · every piece must read both ways':dict.join(' · ')}),
    'Only palindromes unlock this vault. Minimize cuts. A final piece has no cut after it.');
  }
  const heights=hard?[3,4,1,4,4]:[2,4,3,2,1];
  return make(max,[0,heights.length-1],(l,r,built)=>`${built?"built ":""}columns ${l+1}–${r+1}`,(l,r,built)=>{
    if(l===r)return heights[l];
    let area=Math.min(...heights.slice(l,r+1))*(r-l+1);
    if(built)return area;
    return [['Build · '+area,0,[l,r,1]],['Drop left',0,[l+1,r]],['Drop right',0,[l,r-1]]]
  },(l,r)=>({...tiles(heights,range(r-l+1).map(i=>l+i)),bars:heights,legend:`Width ${r-l+1} · shortest ${Math.min(...heights.slice(l,r+1))}`}),
  'A new height profile. A narrow tall rectangle may beat the full width.');
}
