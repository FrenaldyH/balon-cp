// Compares src/topics/hungarian/code.cpp with brute force on small random inputs.
#include "../../src/topics/hungarian/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 20000; it++) {
        int n = rnd(1, 6), m = rnd(n, 7);
        vector<vector<long long>> cost(n, vector<long long>(m));
        for (auto &row : cost) for (auto &x : row) x = rnd(-5, 20);
        // dp[mask] = lowest price when exactly the columns in mask are taken by the first rows.
        vector<long long> dp(1 << m, 1e9);
        dp[0] = 0;
        long long best = 1e9;
        for (int mask = 0; mask < 1 << m; mask++) {
            int i = __builtin_popcount(mask);
            if (i == n) best = min(best, dp[mask]);
            if (i >= n) continue;
            for (int j = 0; j < m; j++) if (!(mask >> j & 1)) dp[mask | 1 << j] = min(dp[mask | 1 << j], dp[mask] + cost[i][j]);
        }
        vector<int> job;
        CHECK(hungarian(cost, job) == best);
        CHECK(int(set<int>(job.begin(), job.end()).size()) == n);
        for (int i = 0; i < n; i++) best -= cost[i][job[i]];
        CHECK(best == 0);
    }
    vector<int> none;
    CHECK(hungarian({}, none) == 0);
    puts("20000 random price lists against bitmask DP");
}
