#include <bits/stdc++.h>
using namespace std;

// Cheapest way from the first stone to the last. A jump moves 1 or 2 stones and costs the height difference. O(n).
long long frog(const vector<int> &h) {
    int n = h.size();
    vector<long long> dp(n); // dp[i] = lowest cost to reach stone i // @init
    for (int i = 1; i < n; i++) {
        dp[i] = dp[i - 1] + abs(h[i] - h[i - 1]); // @look
        if (i >= 2) dp[i] = min(dp[i], dp[i - 2] + abs(h[i] - h[i - 2])); // @best
    }
    return dp[n - 1]; // @end
}
