// Compares src/topics/floyd-warshall/code.cpp with brute force on small random inputs.
#include "../../src/topics/floyd-warshall/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 7);
        vector<vector<long long>> d(n, vector<long long>(n, INF));
        for (int i = 0; i < n; i++) d[i][i] = 0;
        // Potentials make some edges negative, but no cycle.
        vector<int> h(n);
        for (int &x : h) x = rnd(0, 9);
        for (int e = rnd(0, 14); e--;) {
            int a = rnd(0, n - 1), b = rnd(0, n - 1);
            d[a][b] = min(d[a][b], (long long)rnd(0, 9) + h[a] - h[b]);
        }
        auto edge = d;
        floydWarshall(d);
        // From each start: improve along single edges until nothing changes.
        for (int s = 0; s < n; s++) {
            vector<long long> best(n, INF);
            best[s] = 0;
            for (int round = 0; round <= n; round++) for (int a = 0; a < n; a++) for (int b = 0; b < n; b++)
                if (best[a] < INF && edge[a][b] < INF) best[b] = min(best[b], best[a] + edge[a][b]);
            CHECK(best == d[s]);
        }
    }
    puts("3000 random graphs, some edges negative");
}
