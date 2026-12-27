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
