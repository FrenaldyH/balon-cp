// Compares src/topics/max-flow/code.cpp with brute force on small random inputs.
#include "../../src/topics/max-flow/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        // Cancelling flow is rare in small random networks, so half of them start from a shape that needs it.
        int n = it % 2 ? 7 : rnd(2, 7);
        Dinic d(n);
        vector<array<int, 3>> edges;
        if (it % 2)
            for (auto [u, v] : vector<pair<int, int>>{{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 6}, {1, 4}, {4, 5}, {5, 6}}) {
                int c = rnd(1, 9);
                d.addEdge(u, v, c);
                edges.push_back({u, v, c});
            }
        for (int k = rnd(0, 14); k > 0; k--) {
            int u = rnd(0, n - 1), v = rnd(0, n - 1), c = rnd(0, 9);
            d.addEdge(u, v, c);
            edges.push_back({u, v, c});
        }
        // Minimum cut over all subsets that hold s and not t.
        long long best = LLONG_MAX;
        for (int set = 0; set < 1 << n; set++) {
            if (!(set & 1) || set >> (n - 1) & 1) continue;
            long long cut = 0;
            for (auto [u, v, c] : edges) if (set >> u & 1 && !(set >> v & 1)) cut += c;
            best = min(best, cut);
        }
        CHECK(d.maxFlow(0, n - 1) == best);
    }
    puts("10000 random networks against all cuts");
}
