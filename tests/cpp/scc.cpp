// Compares src/topics/scc/code.cpp with brute force on small random inputs.
#include "../../src/topics/scc/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 20000; it++) {
        int n = rnd(1, 8), m = rnd(0, 16);
        vector<vector<int>> g(n);
        vector<vector<char>> can(n, vector<char>(n));
        for (int i = 0; i < n; i++) can[i][i] = 1;
        while (m--) {
            int u = rnd(0, n - 1), v = rnd(0, n - 1);
            g[u].push_back(v), can[u][v] = 1;
        }
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++) can[i][j] |= can[i][k] && can[k][j];
        vector<int> comp;
        int count = scc(g, comp);
        CHECK(int(set<int>(comp.begin(), comp.end()).size()) == count);
        for (int u = 0; u < n; u++) {
            CHECK(comp[u] >= 0 && comp[u] < count);
            for (int v = 0; v < n; v++) CHECK((comp[u] == comp[v]) == (can[u][v] && can[v][u]));
            for (int v : g[u]) CHECK(comp[u] <= comp[v]); // topological order
        }
    }
    puts("20000 random directed graphs against reachability");
}
