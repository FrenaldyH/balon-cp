#include <bits/stdc++.h>
using namespace std;

const int MOD = 1e9 + 7;

// Number of ways from the top left to the bottom right, moving only right or down, around '#'. O(rows * cols).
int countPaths(const vector<string> &g) {
    int n = g.size(), m = g[0].size();
    vector<vector<int>> dp(n, vector<int>(m, 0));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            if (g[i][j] == '#') continue; // no path through a wall // @wall
            if (i == 0 && j == 0) { dp[i][j] = 1; continue; } // @init
            int up = i ? dp[i - 1][j] : 0, left = j ? dp[i][j - 1] : 0;
            dp[i][j] = (up + left) % MOD; // @sum
        }
    return dp[n - 1][m - 1]; // @end
}
