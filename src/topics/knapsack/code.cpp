#include <bits/stdc++.h>
using namespace std;

// 0/1 knapsack: best total value with total weight at most W, each item used at most once. O(n W).
long long knapsack(const vector<int> &weight, const vector<int> &value, int W) {
    vector<long long> dp(W + 1, 0); // dp[c] = best value with capacity c // @init
    for (int i = 0; i < (int)weight.size(); i++) // @item
        for (int c = W; c >= weight[i]; c--) // downwards, so item i cannot be taken twice // @cap
            dp[c] = max(dp[c], dp[c - weight[i]] + value[i]); // @best
    return dp[W]; // @end
}
