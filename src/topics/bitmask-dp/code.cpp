#include <bits/stdc++.h>
using namespace std;

// Gives every worker one job at the lowest total cost. cost[i][j] = price of worker i doing job j. O(2^n n).
long long assignJobs(const vector<vector<int>> &cost) {
    int n = cost.size();
    vector<long long> dp(1 << n, LLONG_MAX); // dp[mask] = lowest price when the jobs in mask are taken
    dp[0] = 0; // @init
    for (int mask = 1; mask < 1 << n; mask++) {
        int i = __builtin_popcount(mask) - 1; // so many jobs taken means worker i was the last // @mask
        for (int j = 0; j < n; j++)
            if (mask >> j & 1) dp[mask] = min(dp[mask], dp[mask ^ (1 << j)] + cost[i][j]); // @best
    }
    return dp[(1 << n) - 1]; // @end
}
