// Compares src/topics/rerooting/code.cpp with brute force on small random inputs.
#include "../../src/topics/rerooting/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 12);
        AllRoots t{vector<vector<int>>(n), {}, {}};
        vector<vector<int>> d(n, vector<int>(n, 99));
        for (int i = 0; i < n; i++) d[i][i] = 0;
        for (int i = 1; i < n; i++) {
            int p = rnd(0, i - 1);
            t.adj[i].push_back(p), t.adj[p].push_back(i), d[i][p] = d[p][i] = 1;
        }
        for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
        auto sum = t.solve();
        for (int i = 0; i < n; i++) CHECK(sum[i] == accumulate(d[i].begin(), d[i].end(), 0));
    }
    puts("5000 random trees against all distances");
}
