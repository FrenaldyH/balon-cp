#include <bits/stdc++.h>
using namespace std;

// Splits a into k groups of neighbours. A group costs (its sum)^2. Lowest total cost, O(k n log n).
struct SplitSquares {
    vector<long long> pre, before, now; // before[i]: best cost of the first i elements with one group less
    long long price(int j, int i) const { return (pre[i] - pre[j]) * (pre[i] - pre[j]); } // elements j+1..i

    // Fills now[lo..hi]. The last cut of each of them is somewhere in optLo..optHi.
    void solve(int lo, int hi, int optLo, int optHi) {
        if (lo > hi) return;
        int mid = (lo + hi) / 2, opt = optLo; // @mid
        now[mid] = LLONG_MAX;
        for (int j = optLo; j <= min(mid - 1, optHi); j++) {
            long long total = before[j] + price(j, mid); // @scan
            if (total < now[mid]) now[mid] = total, opt = j;
        }
        solve(lo, mid - 1, optLo, opt); // @split
        solve(mid + 1, hi, opt, optHi);
    }
    long long run(const vector<int> &a, int k) { // 1 <= k <= n
        int n = a.size();
        pre.assign(n + 1, 0);
        for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
        now.resize(n + 1);
        for (int i = 1; i <= n; i++) now[i] = price(0, i); // one group // @first
        for (int g = 2; g <= k; g++) {
            before = now;
            solve(g, n, g - 1, n - 1); // @layer
        }
        return now[n]; // @end
    }
};

// Knuth: merging neighbouring piles, each merge costs its sum. The best cut of l..r lies between
// the best cuts of l..r-1 and l+1..r, so all ranges of one length cost O(n) together. O(n^2).
long long mergePiles(const vector<int> &a) {
    int n = a.size();
    vector<long long> pre(n + 1);
    for (int i = 0; i < n; i++) pre[i + 1] = pre[i] + a[i];
    vector<vector<long long>> dp(n, vector<long long>(n));
    vector<vector<int>> opt(n, vector<int>(n));
    for (int l = n - 1; l >= 0; l--) {
        opt[l][l] = l;
        for (int r = l + 1; r < n; r++) {
            dp[l][r] = LLONG_MAX;
            for (int m = opt[l][r - 1]; m <= min(r - 1, opt[l + 1][r]); m++) {
                long long total = dp[l][m] + dp[m + 1][r] + pre[r + 1] - pre[l];
                if (total < dp[l][r]) dp[l][r] = total, opt[l][r] = m;
            }
        }
    }
    return dp[0][n - 1];
}
