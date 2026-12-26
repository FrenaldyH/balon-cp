// Compares src/topics/bfs/code.cpp with brute force on small random inputs.
#include "../../src/topics/bfs/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int unreachable = 0;
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 6), m = rnd(1, 6);
        vector<string> g(n, string(m, '.'));
        for (auto &r : g) for (char &c : r) if (rnd(0, 9) < 4) c = '#';
        g[rnd(0, n - 1)][rnd(0, m - 1)] = 'S';
        // Bellman-Ford style: relax neighbours until nothing changes.
        const int INF = 1e9;
        vector<vector<int>> d(n, vector<int>(m, INF));
        for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) if (g[i][j] == 'S') d[i][j] = 0;
        for (int k = 0; k < n * m; k++)
            for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) if (g[i][j] != '#') {
                if (i > 0) d[i][j] = min(d[i][j], d[i - 1][j] + 1);
                if (j > 0) d[i][j] = min(d[i][j], d[i][j - 1] + 1);
                if (i + 1 < n) d[i][j] = min(d[i][j], d[i + 1][j] + 1);
                if (j + 1 < m) d[i][j] = min(d[i][j], d[i][j + 1] + 1);
            }
        auto got = gridBfs(g);
        for (int i = 0; i < n; i++) for (int j = 0; j < m; j++) {
            int want = g[i][j] == '#' || d[i][j] >= INF ? -1 : d[i][j];
            CHECK(got[i][j] == want);
            unreachable += want == -1 && g[i][j] != '#';
        }
    }
    CHECK(unreachable > 0);
    puts("5000 random grids");
}
