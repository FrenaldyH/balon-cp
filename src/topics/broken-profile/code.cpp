#include <bits/stdc++.h>
using namespace std;

const int MOD = 1e9 + 7;

// Ways to cover an n x m board with dominoes. O(n m 2^m), so m should be the short side.
// Bit j of mask = "the next cell in column j is already covered by an earlier domino".
int countTilings(int n, int m) {
    vector<int> dp(1 << m);
    dp[0] = 1; // @init
    auto add = [](int &a, int b) { a = (a + b) % MOD; };
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            vector<int> next(1 << m);
            for (int mask = 0; mask < 1 << m; mask++) {
                if (!dp[mask]) continue; // @state
                if (mask >> j & 1) {
                    add(next[mask ^ 1 << j], dp[mask]); // covered already: only move on // @skip
                    continue;
                }
                add(next[mask | 1 << j], dp[mask]); // standing domino, also covers the cell below
                if (j + 1 < m && !(mask >> (j + 1) & 1)) add(next[mask | 1 << (j + 1)], dp[mask]); // lying domino // @place
            }
            dp = next; // @next
        }
    return dp[0]; // nothing may stick out below the board // @end
}
