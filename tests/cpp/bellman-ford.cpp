// Compares src/topics/bellman-ford/code.cpp with brute force on small random inputs.
#include "../../src/topics/bellman-ford/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int cycles = 0;
    for (int it = 0; it < 20000; it++) {
        int n = rnd(1, 7), m = rnd(0, 14);
        vector<Edge> edges(m);
        for (auto &[u, v, w] : edges) u = rnd(0, n - 1), v = rnd(0, n - 1), w = rnd(-3, 9);
        vector<long long> d;
        vector<int> cycle = bellmanFord(n, edges, 0, d);
        // Floyd-Warshall as the reference. A negative d[k][k] marks a negative cycle through k.
        const long long far = 1e15;
        vector<vector<long long>> f(n, vector<long long>(n, far));
        for (int i = 0; i < n; i++) f[i][i] = 0;
        for (auto [u, v, w] : edges) f[u][v] = min(f[u][v], w);
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (f[i][k] < far && f[k][j] < far) f[i][j] = min(f[i][j], f[i][k] + f[k][j]);
        bool bad = false;
        for (int k = 0; k < n; k++) bad |= f[0][k] < far && f[k][k] < 0;
        CHECK(bad == !cycle.empty());
        if (!bad) {
            for (int v = 0; v < n; v++) CHECK(d[v] == (f[0][v] < far ? f[0][v] : INF));
            continue;
        }
        // The cycle must use real edges, and its cheapest version must be negative.
        cycles++;
        long long total = 0;
        for (size_t i = 0; i < cycle.size(); i++) {
            long long best = far;
            for (auto [u, v, w] : edges) if (u == cycle[i] && v == cycle[(i + 1) % cycle.size()]) best = min(best, w);
            CHECK(best < far);
            total += best;
        }
        CHECK(total < 0 && f[0][cycle[0]] < far);
    }
    CHECK(cycles > 1000);
    puts("20000 random graphs against Floyd-Warshall, with every negative cycle checked");
}
