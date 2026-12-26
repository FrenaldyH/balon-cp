// Compares src/topics/min-cut/code.cpp with brute force on small random inputs.
#include "../../src/topics/min-cut/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 20000; it++) {
        int n = rnd(2, 7), m = rnd(0, 14);
        MinCut d(n);
        vector<array<int, 3>> edges(m);
        for (auto &[u, v, c] : edges) {
            u = rnd(0, n - 1), v = rnd(0, n - 1), c = rnd(0, 9);
            d.addEdge(u, v, c);
        }
        // Tries every set that holds s and not t.
        long long best = LLONG_MAX;
        for (int mask = 1; mask < 1 << (n - 1); mask += 2) {
            long long sum = 0;
            for (auto [u, v, c] : edges) if (mask >> u & 1 && !(mask >> v & 1)) sum += c;
            best = min(best, sum);
        }
        long long cost;
        vector<int> cut = d.cut(0, n - 1, cost);
        CHECK(cost == best);
        // Without the chosen edges, t must be out of reach, and their prices must add up.
        vector<char> gone(m), seen(n);
        for (int i : cut) gone[i] = 1, best -= edges[i][2];
        CHECK(best == 0);
        seen[0] = 1;
        for (int round = 0; round < n; round++)
            for (int i = 0; i < m; i++) if (!gone[i] && edges[i][2] > 0 && seen[edges[i][0]]) seen[edges[i][1]] = 1;
        CHECK(!seen[n - 1]);
    }
    puts("20000 random networks against every split of the nodes");
}
