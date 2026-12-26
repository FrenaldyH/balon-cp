// Compares src/topics/mst/code.cpp with brute force on small random inputs.
#include "../../src/topics/mst/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int apart = 0;
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 6), m = rnd(0, 9);
        vector<array<int, 3>> e(m);
        for (auto &x : e) x = {rnd(1, 20), rnd(0, n - 1), rnd(0, n - 1)};
        long long best = -1;
        for (int set = 0; set < 1 << m; set++) {
            if (__builtin_popcount(set) != n - 1) continue;
            vector<int> group(n);
            iota(group.begin(), group.end(), 0);
            long long sum = 0;
            for (int i = 0; i < m; i++) if (set >> i & 1) {
                int a = group[e[i][1]], b = group[e[i][2]];
                for (int &g : group) if (g == a) g = b;
                sum += e[i][0];
            }
            if (count(group.begin(), group.end(), group[0]) == n && (best < 0 || sum < best)) best = sum;
        }
        apart += best < 0;
        CHECK(kruskal(n, e) == best);
    }
    CHECK(apart > 100);
    puts("5000 random graphs against every set of n - 1 edges");
}
