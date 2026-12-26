// Compares src/topics/dijkstra/code.cpp with brute force on small random inputs.
#include "../../src/topics/dijkstra/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        int n = rnd(1, 7);
        vector<vector<pair<int, int>>> adj(n);
        vector<array<int, 3>> edges;
        for (int k = rnd(0, 14); k > 0; k--) {
            int u = rnd(0, n - 1), v = rnd(0, n - 1), w = rnd(0, 9);
            adj[u].push_back({v, w});
            edges.push_back({u, v, w});
        }
        vector<long long> d(n, LLONG_MAX);
        d[0] = 0;
        for (int k = 0; k < n; k++)
            for (auto [u, v, w] : edges) if (d[u] != LLONG_MAX) d[v] = min(d[v], d[u] + w);
        CHECK(dijkstra(adj, 0) == d);
    }
    // Distances beyond int.
    vector<vector<pair<int, int>>> line(6);
    for (int i = 0; i < 5; i++) line[i].push_back({i + 1, 1000000000});
    CHECK(dijkstra(line, 0)[5] == 5000000000LL);
    puts("10000 random graphs against Bellman-Ford");
}
