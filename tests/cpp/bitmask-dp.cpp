// Compares src/topics/bitmask-dp/code.cpp with brute force on small random inputs.
#include "../../src/topics/bitmask-dp/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 6);
        vector<vector<int>> cost(n, vector<int>(n));
        for (auto &r : cost) for (int &x : r) x = rnd(-5, 30);
        vector<int> p(n);
        iota(p.begin(), p.end(), 0);
        long long best = LLONG_MAX;
        do {
            long long sum = 0;
            for (int i = 0; i < n; i++) sum += cost[i][p[i]];
            best = min(best, sum);
        } while (next_permutation(p.begin(), p.end()));
        CHECK(assignJobs(cost) == best);
    }
    puts("3000 random price tables against all permutations");
}
