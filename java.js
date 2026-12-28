// Four walkthrough sections per example: state, base, transition, storage.
const javaExamples = [
  [
    "O(n) additions · two retained counts · java.math.BigInteger",
    "static BigInteger ways(int n) {\n    // n astronauts, ships of size 1 or 2\n|    BigInteger a = BigInteger.ONE; // zero waiting\n    BigInteger b = BigInteger.ONE; // one waiting\n|    for (int i = 2; i <= n; i++) {\n        BigInteger next = a.add(b);\n|        a = b;\n        b = next;\n    }\n    return b;\n}"
  ],
  [
    "O(nK) time · O(n) table · K ≥ 1",
    "static int energy(int[] height, int k) {\n    int n = height.length;\n|    int[] cost = new int[n]; // last rock costs 0\n|    for (int i = n - 2; i >= 0; i--) {\n        cost[i] = Integer.MAX_VALUE;\n        for (int j = i + 1; j < n && j <= i + k; j++) {\n            int leap = Math.abs(height[i] - height[j]);\n            cost[i] = Math.min(cost[i], leap + cost[j]);\n        }\n|        // Only the next k entries were needed.\n    }\n    return cost[0];\n}"
  ],
  [
    "O(n) time · O(1) extra space · line orchard",
    "static int harvest(int[] fruit) {\n    // Best crop from the current tree onward\n|    int oneAhead = 0, twoAhead = 0;\n|    for (int i = fruit.length - 1; i >= 0; i--) {\n        int best = Math.max(oneAhead, fruit[i] + twoAhead);\n|        twoAhead = oneAhead;\n        oneAhead = best;\n    }\n    return oneAhead;\n}"
  ],
  [
    "O(rows × columns) time · one row · true means blocked",
    "static long paths(boolean[][] reef) {\n    int w = reef[0].length;\n    long[] row = new long[w];\n|    row[w - 1] = 1;\n    for (int r = reef.length - 1; r >= 0; r--) {\n|        for (int c = w - 1; c >= 0; c--) {\n            if (reef[r][c]) row[c] = 0;\n            else if (c + 1 < w) row[c] += row[c + 1];\n|            // Old row[c] was south, row[c+1] is east.\n        }\n    }\n    return row[0];\n}"
  ],
  [
    "O(rows × columns) time · O(columns) space",
    "static int fuel(int[][] grid) {\n    int h = grid.length, w = grid[0].length;\n    int[] row = new int[w];\n    for (int i = h - 1; i >= 0; i--) {\n        for (int j = w - 1; j >= 0; j--) {\n|            if (i == h - 1 && j == w - 1)\n                row[j] = grid[i][j];\n|            else if (i == h - 1)\n                row[j] = grid[i][j] + row[j + 1];\n            else if (j == w - 1)\n                row[j] += grid[i][j];\n            else row[j] = grid[i][j]\n                + Math.min(row[j], row[j + 1]);\n|            // Next row overwritten in place.\n        }\n    }\n    return row[0];\n}"
  ],
  [
    "O(items × capacity) time · O(capacity) space",
    "static int load(int[] kg, int[] value, int cap) {\n|    int[] best = new int[cap + 1]; // empty cargo\n|    for (int i = 0; i < kg.length; i++) {\n        for (int w = cap; w >= kg[i]; w--) {\n            best[w] = Math.max(best[w],\n                value[i] + best[w - kg[i]]);\n|            // Descending w prevents taking item i twice.\n        }\n    }\n    return best[cap];\n}"
  ],
  [
    "O(amount × sizes) time · O(amount) space · positive sizes",
    "static int fewest(int[] sizes, int amount) {\n    int[] dp = new int[amount + 1];\n|    java.util.Arrays.fill(dp, amount + 1);\n    dp[0] = 0;\n|    for (int x = 1; x <= amount; x++) {\n        for (int v : sizes) {\n            if (v <= x)\n                dp[x] = Math.min(dp[x], 1 + dp[x - v]);\n|            // Smaller amounts may already use size v.\n        }\n    }\n    return dp[amount] > amount ? -1 : dp[amount];\n}"
  ],
  [
    "O(mn) time · O(n) length storage",
    "static int signal(String a, String b) {\n    int n = b.length();\n|    int[] below = new int[n + 1];\n    for (int i = a.length() - 1; i >= 0; i--) {\n        int[] row = new int[n + 1];\n|        for (int j = n - 1; j >= 0; j--) {\n            row[j] = a.charAt(i) == b.charAt(j)\n                ? 1 + below[j + 1]\n                : Math.max(below[j], row[j + 1]);\n        }\n|        below = row;\n    }\n    return below[0];\n}"
  ],
  [
    "O(n²) time · O(n) space · switch to chains ending at i",
    "static int relay(int[] a) {\n    int[] end = new int[a.length];\n    int best = 0;\n    for (int i = 0; i < a.length; i++) {\n|        end[i] = 1; // start a chain here\n|        for (int j = 0; j < i; j++)\n            if (a[j] < a[i])\n                end[i] = Math.max(end[i], end[j] + 1);\n|        best = Math.max(best, end[i]);\n    }\n    return best;\n}"
  ],
  [
    "O(days × sales) time · O(sales) space · no cooldown",
    "static int profit(int[] prices, int limit, int fee) {\n|    int[] empty = new int[limit + 1];\n    int[] held = new int[limit + 1];\n    for (int i = prices.length - 1; i >= 0; i--) {\n|        for (int k = limit; k >= 1; k--) {\n            int buy = held[k] - prices[i];\n            int sell = prices[i] - fee + empty[k - 1];\n            held[k] = Math.max(held[k], sell);\n            empty[k] = Math.max(empty[k], buy);\n|            // k-1 still refers to tomorrow.\n        }\n    }\n    return empty[limit];\n}"
  ],
  [
    "O(mn) time · O(n) space",
    "static int repair(String a, String b) {\n    int n = b.length();\n    int[] prev = new int[n + 1];\n|    for (int j = 0; j <= n; j++) prev[j] = j;\n    for (int i = 1; i <= a.length(); i++) {\n        int[] row = new int[n + 1];\n        row[0] = i;\n|        for (int j = 1; j <= n; j++) {\n            int sub = a.charAt(i-1) == b.charAt(j-1) ? 0 : 1;\n            row[j] = Math.min(prev[j-1] + sub,\n                1 + Math.min(prev[j], row[j-1]));\n        }\n|        prev = row;\n    }\n    return prev[n];\n}"
  ],
  [
    "O(rows × columns²) time · two layers · nonnegative minerals",
    "static int collect(int[][] a) {\n    int w = a[0].length;\n|    int[][] below = new int[w][w]; // beyond last row\n    for (int r = a.length - 1; r >= 0; r--) {\n        int[][] now = new int[w][w];\n|        for (int x = 0; x < w; x++)\n            for (int y = 0; y < w; y++) {\n                int best = 0;\n                for (int u = Math.max(0,x-1); u <= Math.min(w-1,x+1); u++)\n                    for (int v = Math.max(0,y-1); v <= Math.min(w-1,y+1); v++)\n                        best = Math.max(best, below[u][v]);\n                now[x][y] = best + a[r][x] + (x == y ? 0 : a[r][y]);\n            }\n|        below = now;\n    }\n    return below[0][w-1];\n}"
  ],
  [
    "O(n³) time · O(n²) space · n matrices, n+1 dimensions",
    "static long forge(int[] d) {\n    int n = d.length;\n|    long[][] cost = new long[n][n]; // one lens costs 0\n|    for (int len = 2; len < n; len++)\n        for (int l = 0; l + len < n; l++) {\n            int r = l + len;\n            cost[l][r] = Long.MAX_VALUE;\n            for (int k = l + 1; k < r; k++)\n                cost[l][r] = Math.min(cost[l][r],\n                    cost[l][k] + cost[k][r] + 1L*d[l]*d[k]*d[r]);\n|            // Every shorter interval may be reused.\n        }\n    return cost[0][n-1];\n}"
  ],
  [
    "O(n × words × longest word) time · O(n) storage · distinct nonempty words",
    "static long readings(String s, String[] words) {\n    int n = s.length();\n    long[] dp = new long[n+1];\n|    dp[n] = 1; // finished reading\n|    for (int i = n-1; i >= 0; i--)\n        for (String word : words)\n            if (s.startsWith(word, i))\n                dp[i] += dp[i + word.length()];\n|    // Only suffixes within the longest word are read.\n    return dp[0];\n}"
  ],
  [
    "O(n²) interval DP · O(n²) space · nonempty histogram",
    "static int solar(int[] h) {\n    int n = h.length;\n    int[][] best = new int[n][n];\n    for (int l = n-1; l >= 0; l--) {\n|        int low = h[l];\n        best[l][l] = low;\n|        for (int r = l+1; r < n; r++) {\n            low = Math.min(low, h[r]);\n            best[l][r] = Math.max(low * (r-l+1),\n                Math.max(best[l+1][r], best[l][r-1]));\n|            // Store intervals for other boundaries.\n        }\n    }\n    return best[0][n-1];\n}"
  ]
];

function javaLesson(m){
  // One rule per board. Keep the decisions identical when switching execution order.
  const h=m.hard;
  const spec=(vars,limits,data,base,moves)=>({vars:vars.split(' '),limits,data,base,moves});
  switch(m.id){
    case 0:return spec('n',[4],'', 'n == 0|1',`int solo = f(n-1);
int twin = n >= 2 ? f(n-2) : 0;
${h?'int shuttle = n >= 3 ? f(n-3) : 0;\n':''}ans = solo + twin${h?' + shuttle':''};`);
    case 1:return spec('i',[h?-5:-4],`int[] height = {${h?'2,8,7,3,9,4':'1,8,3,9,4'}};`,'i == height.length-1|0',`ans = Integer.MAX_VALUE;
for (int j=i+1; j<=i+${h?3:2} && j<height.length; j++) {
    int fuel = Math.abs(height[i]-height[j]);
    ans = Math.min(ans, fuel + f(j));
}`);
    case 2:return spec('i lock',[-6,1],`int[] fruit = {${h?'9,3,4,2,8':'4,7,5,2,6'}};`,'i >= fruit.length-lock|0',`int take = fruit[i] + f(i+2,${h?'i==0 ? 1 : lock':'lock'});
int skip = f(i+1,lock);
ans = Math.max(take, skip);`);
    case 3:return spec('r c',[-2,h?-3:-2],`int last = ${h?3:2};`,'r == 2 && c == last|1',`// Coral at (1,1) cannot be entered.
int right = c<last && !(r==1 && c==0) ? f(r,c+1) : 0;
int down = r<2 && !(r==0 && c==1) ? f(r+1,c) : 0;
ans = right + down;`);
    case 4:return h?spec('r c',[-3,-3],'int[][] a = {{4},{2,7},{9,5,1},{6,2,9,3}};','r == 3|a[r][c]',`int below = f(r+1,c);
int diagonal = f(r+1,c+1);
ans = a[r][c] + Math.min(below, diagonal);`):
      spec('r c',[-2,-2],'int[][] a = {{1,3,9},{2,8,1},{2,1,3}};','r == 2 && c == 2|a[r][c]',`int right = c<2 ? f(r,c+1) : Integer.MAX_VALUE;
int down = r<2 ? f(r+1,c) : Integer.MAX_VALUE;
ans = a[r][c] + Math.min(right, down);`);
    case 5:return spec('i room',[-4,5],'int[] kg = {2,3,2,1};\nint[] stars = {6,9,5,3};','i == kg.length || room == 0|0',`int skip = f(i+1,room);
int take = room >= kg[i]
    ? stars[i] + f(${h?'i':'i+1'},room-kg[i]) : 0;
ans = Math.max(skip, take);`);
    case 6:return h?spec('i left',[-3,6],'int[] size = {1,3,4};','left==0 || i==3 || size[i]>left|left==0 ? 1 : 0',`int use = f(i,left-size[i]);
int retire = f(i+1,left);
ans = use + retire;`):spec('left',[6],'int[] sizes = {1,3,4};','left == 0|0',`ans = Integer.MAX_VALUE;
for (int v : sizes)
    if (v <= left) ans = Math.min(ans, 1 + f(left-v));`);
    case 7:case 10:{
      let [a,b]=m.words;
      const data=`String a = "${a}", b = "${b}";\nint x = a.length(), y = b.length();`;
      const def=(base,moves)=>spec('i j',[-a.length,-b.length],data,base,moves);
      if(m.id===10)return def('i == x && j == y|0',`int del = i<x ? 1 + f(i+1,j) : 999;
int add = j<y ? 1 + f(i,j+1) : 999;
int change = 999; // unavailable on this board
if (i<x && j<y) {
    int cost = a.charAt(i)==b.charAt(j) ? 0 : 1;
    change = cost + f(i+1,j+1);
}
ans = Math.min(change, Math.min(del, add));`);
      return h?def('j==y || x-i < y-j|j==y ? 1 : 0',`int skip = f(i+1,j);
int use = a.charAt(i)==b.charAt(j) ? f(i+1,j+1) : 0;
ans = skip + use;`):def('i==x || j==y|0',`int top = f(i+1,j);
int lower = f(i,j+1);
int pair = a.charAt(i)==b.charAt(j) ? 1+f(i+1,j+1) : 0;
ans = Math.max(pair, Math.max(top, lower));`)
    }
    case 8:return spec('i last',[-6,6],`int[] a = {${h?'1,2,3,4,8,9':'3,1,2,5,4,6'}};\n// last = previous index + 1, or 0 if none`,'i==a.length|0',`int skip = f(i+1,last);
boolean allowed = last==0 || ${h?'a[i]%a[last-1]==0':'a[i]>a[last-1]'};
int take = allowed ? 1 + f(i+1,i+1) : 0;
ans = Math.max(skip, take);`);
    case 9:return spec('day held sales',[h?-7:-5,1,2],`int[] p = {${h?'1,5,2,7,3,8':'2,6,1,5,3'}};`,'day>=p.length || sales==0|0',`ans = f(day+1,held,sales); // wait
if (held==1) {
    int sell = p[day]${h?' - 1':''} + f(day+${h?2:1},0,sales-1);
    ans = Math.max(ans,sell);
} else if (day+1 < p.length) {
    int buy = -p[day] + f(day+1,1,sales);
    ans = Math.max(ans,buy);
}`);
    case 11:return spec('r x y',[h?-3:-2,h?3:2,h?3:2],`int[][] a = {${h?'{2,0,3,1},{0,8,2,4},{6,1,9,0},{2,5,0,8}':'{1,0,2},{1,9,1},{6,0,5}'}};\nint w = a[0].length;`,'r==a.length-1|a[r][x]+(x==y?0:a[r][y])',`int here = a[r][x]+(x==y?0:a[r][y]);
int best = 0;
for (int u=Math.max(0,x-1); u<=Math.min(w-1,x+1); u++)
    for (int v=Math.max(0,y-1); v<=Math.min(w-1,y+1); v++)
        best = Math.max(best,f(r+1,u,v));
ans = here + best;`);
    case 12:return spec('l r',[h?-5:-4,h?5:4],`int[] p = {${h?'0,2,4,7,10,12':'3,2,6,4,2'}};`,'r-l<=1|0',`ans = Integer.MAX_VALUE;
for (int k=l+1; k<r; k++) {
    int work = ${h?'p[r]-p[l]':'p[l]*p[k]*p[r]'};
    ans = Math.min(ans,work+f(l,k)+f(k,r));
}`);
    case 13:return h?spec('i',[-5],'String s = "aabcb";','i==s.length()|0',`ans = Integer.MAX_VALUE;
for (int j=i+1; j<=s.length(); j++) {
    String part = s.substring(i,j);
    if (part.equals(new StringBuilder(part).reverse().toString()))
        ans = Math.min(ans,(j<s.length()?1:0)+f(j));
}`):spec('i',[-9],'String s = "pineapple";\nString[] words = {"pin","pine","e","apple","app","le"};','i==s.length()|1',`ans = 0;
for (String word : words)
    if (s.startsWith(word,i)) {
        int next = i + word.length();
        ans += f(next);
    }`);
    case 14:return spec('l r',[-4,4],`int[] heights = {${h?'3,4,1,4,4':'2,4,3,2,1'}};`,'l==r|heights[l]',`int low = heights[l];
for (int i=l+1; i<=r; i++) low = Math.min(low,heights[i]);
int build = low * (r-l+1);
int trimLeft = f(l+1,r);
int trimRight = f(l,r-1);
ans = Math.max(build,Math.max(trimLeft,trimRight));`)
  }
}
function javaArgs(m,n){
  const args=n.a.slice();
  if(m.id===8)args[1]++;
  if(m.id===14)args.length=2;
  return args
}
function javaSource(m,version){
  const {vars,limits,data,base,moves}=javaLesson(m);
  const when=base.slice(0,base.lastIndexOf('|')),value=base.slice(base.lastIndexOf('|')+1);
  const memo=version===1,tab=version===2;
  const arr=xs=>xs.map(x=>'['+x+']').join('');
  const key=arr(vars),type=memo?'Integer':'int',start=javaArgs(m,{a:m.start});
  const lines=[],marks={};
  let indent=0;
  function add(text,k){
    if(k)marks[k]=lines.length;
    lines.push('  '.repeat(indent)+text)
  }
  add('class Mission {');indent++;
  data.split('\n').filter(Boolean).forEach(s=>add(s));
  if(tab||memo)add(`${type}${'[]'.repeat(vars.length)} ${tab?'dp':'memo'} = new ${type}${arr(limits.map(v=>Math.abs(v)+1))};`,'array');
  add(tab?'int solve() {':`int f(${vars.map(v=>'int '+v).join(', ')}) {`,'entry');indent++;
  if(memo)add(`if (memo${key} != null) return memo${key};`,'lookup');
  if(tab){
    vars.forEach((v,i)=>{
      const max=Math.abs(limits[i]);
      const init=limits[i]<0?`${v}=${max}; ${v}>=0; ${v}--`:`${v}=0; ${v}<=${max}; ${v}++`;
      add(`for (int ${init}) {`,i?'':'loop');indent++
    });
    if(m.id===4&&m.hard)add('if (c>r) continue;');
    if(m.id===14)add('if (l>r) continue;');
    if(m.id===12)add('if (l>=r) continue;');
    if(m.id===8)add('if (last>i) continue;')
  }
  add('int ans;');
  add(`if (${when}) {`,'check');indent++;
  add('ans = '+value+';','base');indent--;add('} else {');indent++;
  moves.split('\n').forEach((s,i)=>{
    if(tab)s=s.replace(/\bf\(([^()]*)\)/g,(_,args)=>'dp'+arr(args.split(',')));
    add(s,'move'+i)
  });
  indent--;add('}');
  if(tab||memo)add(`${tab?'dp':'memo'}${key} = ans;`,'save');
  if(tab)vars.forEach(()=>{indent--;add('}')});
  add(tab?`return dp${arr(start)};`:'return ans;','return');
  indent--;add('}');
  add('public static void main(String[] args) {');indent++;
  add(`System.out.println(new Mission().${tab?'solve()':'f('+start.join(',')+')'});`,'run');
  indent--;add('}');indent--;add('}');
  return {lines,marks,vars,limits}
}
function javaTrace(m,graph,version,focus,returning=false){
  const {lines,marks,limits}=javaSource(m,version);
  const frames=[],saved=new Set();
  const args=n=>javaArgs(m,n).join(', ');
  const cell=n=>(version===1?'memo':'dp')+javaArgs(m,n).map(x=>`[${x}]`).join('');
  const call=n=>version===2?cell(n):`f(${args(n)})`;
  const expression=n=>{
    const v=n.edges.map(e=>e.value);
    if(!v.length)return `${n.value}`;
    return m.goal==='count'?v.join(' + '):`${m.goal}(${v.join(', ')})`
  };
  function push(n,line,note,depth=0,kind=''){
    frames.push({n,line,note,depth,kind});
  }
  function lineFor(e){
    const patterns=[
      ['solo =','twin =','shuttle ='],['fuel +'],['take =','skip ='],['right =','down ='],
      m.hard?['below =','diagonal =']:['right =','down ='],['skip =','? stars'],
      m.hard?['use =','retire =']:['Math.min'],[],['skip =','take ='],['// wait','int ' + (e.label.startsWith('Sell')?'sell':'buy')],
      [],['Math.max(best'],['work+'],[m.hard?'Math.min':'ans +='],['build =','trimLeft =','trimRight =']
    ];
    let token=patterns[m.id][e.i]||patterns[m.id][0];
    if(m.id===7)token=m.hard?(e.i?'use =':'skip ='):e.label.startsWith('Match')?'pair =':e.label.includes('upper')?'top =':'lower =';
    if(m.id===10)token=e.label.startsWith('Delete')?'del =':/^(Insert|Add)/.test(e.label)?'add =':'change = cost';
    let i=lines.findIndex((l,i)=>i>=marks.move0&&l.includes(token));
    return i<0?marks.move0:i
  }
  function visit(n,depth){
    // Collapse duplicate subtrees only in long replays. Plain Java still recomputes them.
    if(version===0&&graph.root.calls>1500&&saved.has(n.k)){
      push(n,marks.entry,`Recursion repeats ${n.calls} calls here. Replay skips ahead to the answer ${n.value}.`,depth,'fold');
      return
    }
    if(version===1&&saved.has(n.k)){
      push(n,marks.lookup,`${cell(n)} already holds ${n.value}. Return it without exploring again.`,depth,'hit');return
    }
    push(n,version===2?marks.loop:marks.entry,`Solve ${n.name}.`,depth,'enter');
    if(!n.edges.length)push(n,marks.base,`Stopping point. The answer here is ${n.value}.`,depth,'base');
    const edges=n.edges.slice();
    // Follow Java evaluation order even where the game puts "Keep" first.
    if(m.id===7||m.id===10)edges.sort((a,b)=>lineFor(a)-lineFor(b));
    for(const e of edges){
      const build=m.id===14&&e.i===0;
      const refs=e.kids.map(x=>call(x)).join(' and ');
      push(n,lineFor(e),`${e.label} → ${build?'use the rectangle area':(version===2?'read ':'ask ')+refs}.`,depth,'choice');
      frames[frames.length-1].edge=e;
      if(version!==2&&!build)for(const child of e.kids)visit(child,depth+1);
      const numbers=[...(e.cost?[e.cost]:[]),...e.kids.map(k=>k.value)];
      push(n,lineFor(e),`${e.label} gives ${numbers.join(' + ')}${numbers.length>1?' = '+e.value:''}.`,depth,'answer')
    }
    saved.add(n.k);
    push(n,version?marks.save:marks.return,`${version?'Save '+cell(n):'Return from '+call(n)} → ${expression(n)}${n.edges.length?' = '+n.value:''}.`,depth,'done')
  }
  if(version===2){
    const order=graph.order.filter(n=>!(m.id===14&&n.a[2])).sort((x,y)=>{
      for(let i=0;i<limits.length;i++)if(x.a[i]!==y.a[i])return (x.a[i]-y.a[i])*Math.sign(limits[i]);
      return 0
    });
    order.forEach(n=>visit(n,0))
  }else visit(graph.root,0);
  if(m.id===14&&focus?.a[2])focus=graph.bank.get(focus.a.slice(0,2).join(','));
  let pos=frames.findIndex(f=>f.n.k===focus?.k&&f.kind===(returning?'done':version===1?'hit':'enter'));
  if(pos<0)pos=frames.findIndex(f=>f.n.k===focus?.k);
  return {frames,call,pos:Math.max(0,pos)}
}
function boardRule(m){
  const h=m.hard;
  // Each decision is explicitly paired with the matching Java move offset.
  // The last field describes the same work in everyday language.
  const rule=(input,condition,result,steps,offsets,plain,stop)=>({input,condition,result,steps,offsets,plain,stop});
  switch(m.id){
    case 0:return rule('','n == 0','1',`solo = f(n-1)
twin = f(n-2) if n >= 2 else 0
${h?'shuttle = f(n-3) if n >= 3 else 0\n':''}ans = solo + twin${h?' + shuttle':''}`,h?[0,1,2,3]:[0,1,2],`solo ← ways after taking 1
twin ← ways after taking 2 if they fit, otherwise 0
${h?'shuttle ← ways after taking 3 if they fit, otherwise 0\n':''}answer ← add the route counts`,'no one remains → 1 finished rescue');
    case 1:return rule(`height = [${h?'2,8,7,3,9,4':'1,8,3,9,4'}]`,'i == len(height)-1','0',`ans = float("inf")
for j in range(i+1, min(i+${h?4:3}, len(height))):
    fuel = abs(height[i]-height[j])
    ans = min(ans, fuel + f(j))`,[0,1,2,3],`Start with no affordable route
Try each of the next ${h?3:2} rocks j
    fuel ← difference in height
    Keep the lowest fuel + cost from j`,'at the last rock → 0 more fuel');
    case 2:return rule(`fruit = [${h?'9,3,4,2,8':'4,7,5,2,6'}]`,'i >= len(fruit)-lock','0',`take = fruit[i] + f(i+2, ${h?'1 if i == 0 else lock':'lock'})
skip = f(i+1, lock)
ans = max(take, skip)`,[0,1,2],`Take this fruit and skip its neighbor${h?'. Picking tree 0 locks the last tree.':''}
Or leave it and try the next tree
Keep the larger harvest`,'no available trees → 0 fruit');
    case 3:return rule(`last = ${h?3:2}`,'r == 2 and c == last','1',`right = f(r,c+1) if c < last and (r,c+1) != (1,1) else 0
down = f(r+1,c) if r < 2 and (r+1,c) != (1,1) else 0
ans = right + down`,[1,2,3],`Count paths to the right unless blocked by coral or the edge
Count paths down unless blocked
Add both counts`,'at the flag → 1 complete path');
    case 4:return rule('a = '+(h?'[[4],[2,7],[9,5,1],[6,2,9,3]]':'[[1,3,9],[2,8,1],[2,1,3]]'),h?'r == 3':'r == 2 and c == 2','a[r][c]',h?`below = f(r+1,c)
diagonal = f(r+1,c+1)
ans = a[r][c] + min(below, diagonal)`:`right = f(r,c+1) if c < 2 else float("inf")
down = f(r+1,c) if r < 2 else float("inf")
ans = a[r][c] + min(right, down)`,[0,1,2],`Check the remaining cost ${h?'below':'to the right if allowed'}
Check the cost ${h?'diagonally below':'below if allowed'}
Pay this tile plus the cheaper available route`,'at the finish → pay this tile once');
    case 5:return rule('kg = [2,3,2,1]\nstars = [6,9,5,3]','i == len(kg) or room == 0','0',`skip = f(i+1,room)
take = stars[i] + f(${h?'i':'i+1'},room-kg[i]) if room >= kg[i] else 0
ans = max(skip, take)`,[0,2,3],`Skip this crate and check the next
If it fits, collect its stars and ${h?'reuse this type':'move on'} with less room
Keep the larger total`,'out of crates or room → 0 more stars');
    case 6:return h?rule('size = [1,3,4]','left == 0 or i == 3 or size[i] > left','1 if left == 0 else 0',`use = f(i,left-size[i])
retire = f(i+1,left)
ans = use + retire`,[0,1,2],`Use one crystal and keep its size available
Or leave that size behind forever
Add both counts`,'exactly full → 1; no size fits → 0'):rule('sizes = [1,3,4]','left == 0','0',`ans = float("inf")
for v in sizes:
    if v <= left:
        ans = min(ans, 1 + f(left-v))`,[0,1,2,2],`Start without a solution
Try each size
    Ignore sizes that exceed the gap
        Keep the smallest count including this crystal`,'no charge missing → 0 crystals');
    case 7:case 10:{
      const input=`a, b = ${JSON.stringify(m.words)}\nx, y = len(a), len(b)`;
      if(m.id===10)return rule(input,'i == x and j == y','0',`delete = 1 + f(i+1,j) if i < x else float("inf")
insert = 1 + f(i,j+1) if j < y else float("inf")
change = float("inf")
if i < x and j < y:
    cost = 0 if a[i] == b[j] else 1
    change = cost + f(i+1,j+1)
ans = min(change, delete, insert)`,[0,1,2,3,4,5,7],`Delete one source letter and advance i
Insert one target letter and advance j
Keep or replace needs both letters
If both letters are available
    Matching costs 0; replacing costs 1
    Advance both positions and add that cost
Choose the cheapest legal repair`,'both messages finished → 0 more edits');
      return h?rule(input,'j == y or x-i < y-j','1 if j == y else 0',`skip = f(i+1,j)
use = f(i+1,j+1) if a[i] == b[j] else 0
ans = skip + use`,[0,1,2],`Skip one upper letter
Or match both letters if equal
Add the two counts`,'target matched → 1; too few letters → 0'):rule(input,'i == x or j == y','0',`top = f(i+1,j)
lower = f(i,j+1)
pair = 1 + f(i+1,j+1) if a[i] == b[j] else 0
ans = max(pair, top, lower)`,[0,1,2,3],`Try skipping one upper letter
Try skipping one lower letter
If equal, count a match and advance both
Keep the longest shared signal`,'either message ends → 0 more matches')
    }
    case 8:return rule(`a = [${h?'1,2,3,4,8,9':'3,1,2,5,4,6'}]\n# last is the previous index + 1, or 0`,'i == len(a)','0',`skip = f(i+1,last)
allowed = last == 0 or ${h?'a[i] % a[last-1] == 0':'a[i] > a[last-1]'}
take = 1 + f(i+1,i+1) if allowed else 0
ans = max(skip, take)`,[0,1,2,3],`Pass this balloon
Check if it is the first or ${h?'a multiple of':'higher than'} the previous catch
If allowed, count it and remember its position
Keep the longer chain`,'past the last balloon → 0 catches');
    case 9:return rule(`p = [${h?'1,5,2,7,3,8':'2,6,1,5,3'}]`,'day >= len(p) or sales == 0','0',`ans = f(day+1,held,sales)
if held:
    sell = p[day]${h?' - 1':''} + f(day+${h?2:1},0,sales-1)
    ans = max(ans,sell)
elif day+1 < len(p):
    buy = -p[day] + f(day+1,1,sales)
    ans = max(ans,buy)`,[0,1,2,3,4,5,6],`Try waiting until tomorrow
If holding a cell
    Sell${h?', pay the fee and skip tomorrow':''}; use one sale
    Compare selling with waiting
Otherwise, if there is time left
    Pay today’s price and carry a cell into tomorrow
    Compare buying with waiting`,'market closed or no sales left → 0 additional credits');
    case 11:{
      const here='a[r][x] + (0 if x == y else a[r][y])';
      return rule(`a = ${h?'[[2,0,3,1],[0,8,2,4],[6,1,9,0],[2,5,0,8]]':'[[1,0,2],[1,9,1],[6,0,5]]'}\nw = len(a[0])`,'r == len(a)-1',here,`here = ${here}
best = 0
for u in range(max(0,x-1),min(w,x+2)):
    for v in range(max(0,y-1),min(w,y+2)):
        best = max(best, f(r+1,u,v))
ans = here + best`,[0,1,2,3,4,5],`Collect both tiles, counting a shared tile only once
Start with no future minerals
Try each landing for rover A
    Try each landing for rover B
        Keep the best joint continuation
Add this row’s collection`,'last row → collect both tiles without duplicates')
    }
    case 12:return rule(`p = [${h?'0,2,4,7,10,12':'3,2,6,4,2'}]`,'r-l <= 1','0',`ans = float("inf")
for k in range(l+1,r):
    work = ${h?'p[r]-p[l]':'p[l]*p[k]*p[r]'}
    ans = min(ans, work+f(l,k)+f(k,r))`,[0,1,2,3],`Start without a chosen split
Try each split k inside the interval
    Pay ${h?'the current stick length':'the product of the three dimensions'}
    Add the left and right costs and keep the minimum`,'no internal split → 0 work');
    case 13:return h?rule('s = "aabcb"','i == len(s)','0',`ans = float("inf")
for j in range(i+1,len(s)+1):
    part = s[i:j]
    if part == part[::-1]:
        ans = min(ans, (j < len(s)) + f(j))`,[0,1,2,3,4],`Start without a solution
Try each ending position j
    Read the piece from i up to j
    If the piece reads the same backwards
        Count a cut unless last and minimize total cuts`,'message finished → 0 cuts'):rule('s = "pineapple"\nwords = ["pin","pine","e","apple","app","le"]','i == len(s)','1',`ans = 0
for word in words:
    if s.startswith(word,i):
        end = i + len(word)
        ans += f(end)`,[0,1,2,3,4],`Start with zero readings
Try each dictionary word
    If the word matches at i
        Move past that word
        Add the readings of what remains`,'message finished → 1 reading');
    case 14:return rule(`heights = [${h?'3,4,1,4,4':'2,4,3,2,1'}]`,'l == r','heights[l]',`low = min(heights[l:r+1])
build = low * (r-l+1)
left = f(l+1,r)
right = f(l,r-1)
ans = max(build, left, right)`,[1,2,3,4,5],`Find the shortest column
Compute the area using the full width
Try removing the left edge
Try removing the right edge
Choose the biggest rectangle`,'one column → its height')
  }
}
function boardSource(m,version,language){
  const info=javaSource(m,version);
  if(language==='Java')return {...info,lineMap:info.lines.map((_,i)=>i)};
  const {vars,limits,marks}=info,rule=boardRule(m);
  const plain=language==='Pseudocode',memo=version===1,tab=version===2;
  const key=vars.join(', '),start=javaArgs(m,{a:m.start}).join(', ');
  const lines=[],lineMap={};
  let indent=0;
  function add(text,mark){
    if(mark)lineMap[marks[mark]]=lines.length;
    lines.push('    '.repeat(indent)+text)
  }
  if(rule.input)rule.input.split('\n').forEach(t=>add(t));
  if(memo)add(plain?'Start with an empty memory':'memo = {}');
  add(plain?(tab?'Build the table from smaller answers':`Solve (${key})`):tab?'def solve():':`def f(${key}):`,'entry');
  indent++;
  if(memo){
    add(plain?`If (${key}) is saved, return its answer`:`if (${key}) in memo:`,'lookup');
    if(!plain)add(`    return memo[${key}]`)
  }
  if(tab){
    add(plain?'Start with an empty table':'dp = {}');
    vars.forEach((v,i)=>{
      const max=Math.abs(limits[i]),down=limits[i]<0;
      add(plain?`For ${v} from ${down?max:0} to ${down?0:max}`:`for ${v} in range(${down?max+', -1, -1':max+1}):`,i?'':'loop');
      indent++
    });
    const skip=m.id===4&&m.hard?'c > r':m.id===14?'l > r':m.id===12?'l >= r':m.id===8?'last > i':'';
    if(skip)add(plain?'Skip if '+skip:`if ${skip}: continue`)
  }
  if(!plain)add(`if ${rule.condition}:`);
  if(!plain)indent++;
  add(plain?'Stopping case: '+rule.stop:'ans = '+rule.result,'base');
  if(!plain)indent--;
  add(plain?(tab?'Otherwise, read smaller answers from the table':'Otherwise, solve each smaller question'):'else:');
  indent++;
  const steps=plain?rule.plain:tab?rule.steps.replace(/\bf\(([^()]*)\)/g,'dp[$1]'):rule.steps;
  steps.split('\n').forEach((s,i)=>add(s,'move'+rule.offsets[i]));
  indent--;
  if(tab||memo)add(plain?`Save the answer for (${key})`:`${tab?'dp':'memo'}[${key}] = ans`,'save');
  indent=1;
  add(plain?(tab?`Return the answer for (${start})`:'Return this answer'):tab?`return dp[${start}]`:'return ans','return');
  indent=0;
  add(plain?`Show the result for (${start})`:tab?'print(solve())':`print(f(${start}))`);
  return {lines,lineMap}
}

const formats=['Java','Python','Pseudocode'];
let language='Java';
try{
  const saved=localStorage.getItem('dp-format');
  if(formats.includes(saved))language=saved
}catch{}
function javaPanel(g,onLanguage){
  const host=document.querySelector('main.play');
  if(!host)return ()=>{};
  const game=document.getElementById('game');
  const shell=document.createElement('div');
  shell.className='studio';game.before(shell);shell.append(game);
  const side=document.createElement('details');side.className='lab';shell.append(side);
  side.open=window.matchMedia('(min-width: 1040px)').matches;
  side.innerHTML=`<summary>Code · follow the moves</summary>
    <div class="formats"></div>
    <div class="switches"></div>
    <div class="delta"></div>
    <div class="watch" aria-live="polite"></div>
    <div class="transport"></div>
    <pre tabindex="0" aria-label="Code, highlighted step"></pre>
    <div class="labfoot">Current board · indices start at 0. Simulated trace of relevant calls and cells. <button>Copy Java</button></div>`;
  const get=q=>side.querySelector(q),pre=get('pre'),watch=get('.watch');
  const labels=['Recursion','Memoization','Tabulation'];
  const delta=['Ask the same question about a smaller board. Each call waits for its children.','Same choices. Check memo before doing work and save the answer before returning.','Same choices. Fill smaller states first. Each call becomes a read from dp.'];
  let model,graph,version,focus,returning,trace,at=0,source,follow=true;
  function btn(parent,label,fn){
    const el=document.createElement('button');el.textContent=label;el.onclick=fn;get(parent).append(el);return el
  }
  let lineMap;
  const choices=formats.map(name=>btn('.formats',name,()=>{
    language=name;
    try{localStorage.setItem('dp-format',language)}catch{}
    renderCode();
    show(at);
    onLanguage()
  }));
  const switches=labels.map((v,i)=>btn('.switches',v,()=>select(i,trace.frames[at].n)));
  const back=btn('.transport','← Back',()=>{follow=false;show(at-1)});
  const next=btn('.transport','Step →',()=>{follow=false;show(at+1)});
  btn('.transport','From start',()=>show(0));
  const pin=btn('.transport','Follow game',()=>select(auto(),focus,true));
  let stage=0,lastMove;
  const auto=()=>stage<=1?0:stage===2?1:2;
  function center(){
    const line=pre.querySelector('.running');
    if(side.open&&line)pre.scrollTop=Math.max(0,line.offsetTop-pre.clientHeight*.42)
  }
  side.ontoggle=()=>{shell.classList.toggle('folded',!side.open);center()};
  function show(index){
    at=index;
    const {n,line,note,depth}=trace.frames[at];
    watch.replaceChildren();
    const title=document.createElement('strong');
    const format=t=>language==='Java'?t:t.replaceAll('][',', ');
    title.textContent=`${format(trace.call(n))} · ${n.name}`;
    watch.append(title,document.createTextNode(format(note)));
    const status=document.createElement('small');
    status.textContent=`Step ${at+1} / ${trace.frames.length} · ${version===2?'table order':`${depth} calls waiting`} · ${follow?'following game':'manual'}`;
    watch.append(status);
    pre.querySelector('.running')?.classList.remove('running');
    pre.children[lineMap[line]].classList.add('running');
    back.disabled=at===0;next.disabled=at===trace.frames.length-1;
    pin.disabled=follow;
    center()
  }
  function select(i,n,autoFollow=false){
    follow=autoFollow;version=i;
    switches.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
    get('.delta').textContent=delta[i];
    renderCode();
    updateTrace(i,n,autoFollow)
  }
  function renderCode(){
    choices.forEach(b=>b.setAttribute('aria-pressed',b.textContent===language));
    get('.labfoot button').textContent='Copy '+language;
    const i=version,sourceInfo=boardSource(model,i,language);
    lineMap=sourceInfo.lineMap;
    source=sourceInfo.lines.join('\n');
    pre.replaceChildren();
    sourceInfo.lines.forEach((line,k)=>{
      const s=document.createElement('span');
      s.textContent=line+'\n';
      if(i&&(/memo|dp\[|for \(int .*; .*; .*[\+\-]{2}\)/.test(line)))s.className='changed';
      pre.append(s)
    });
  }
  function updateTrace(i,n,autoFollow){
    trace=javaTrace(model,graph,i,n,returning);
    if(autoFollow&&lastMove){
      const idx=trace.frames.findIndex(f=>f.n.k===lastMove.from.k&&f.edge===lastMove.edge);
      if(idx>=0){
        trace.pos=idx;
        trace.frames[idx].note=lastMove.edge.label+' → now '+trace.call(focus)+' ('+focus.name+').';
      }
    }
    show(trace.pos)
  }
  get('.labfoot button').onclick=async e=>{
    const b=e.currentTarget;
    try{await navigator.clipboard.writeText(source);b.textContent='Copied!'}
    catch{window.getSelection().selectAllChildren(pre);b.textContent='Select & copy'}
    setTimeout(()=>b.textContent='Copy '+language,1600)
  };
  return (m,solved,step,n,answer=false,move=null)=>{
    lastMove=move;
    const reset=m!==model||step!==stage;
    model=m;graph=solved;stage=step;focus=n||solved.root;returning=answer;
    if(follow||reset)select(auto(),focus,true)
  }
}
