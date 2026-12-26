#include <bits/stdc++.h>
using namespace std;

// Lowest cost to merge all piles into one. Merging two neighbours costs their total. O(n^3).
long long mergeCost(const vector<int> &a) {
    int n = a.size();
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
    vector<vector<long long>> dp(n, vector<long long>(n, 0)); // dp[l][r] = cost to merge piles l..r // @init
    for (int len = 2; len <= n; len++) // short ranges first
        for (int l = 0; l + len <= n; l++) {
            int r = l + len - 1;
            dp[l][r] = LLONG_MAX; // @range
            for (int k = l; k < r; k++) // the last merge joins l..k with k+1..r
                dp[l][r] = min(dp[l][r], dp[l][k] + dp[k + 1][r]); // @split
            dp[l][r] += pre[r + 1] - pre[l]; // @sum
        }
    return dp[0][n - 1]; // @end
}
