// Compares src/topics/tree-diameter/code.cpp with brute force on small random inputs.
#include "../../src/topics/tree-diameter/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 10000; it++) {
        int n = rnd(1, 12);
        vector<vector<int>> adj(n), d(n, vector<int>(n, 99));
        for (int i = 0; i < n; i++) d[i][i] = 0;
        for (int i = 1; i < n; i++) {
            int p = rnd(0, i - 1);
            adj[i].push_back(p), adj[p].push_back(i), d[i][p] = d[p][i] = 1;
        }
        int best = 0;
        for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) d[i][j] = min(d[i][j], d[i][k] + d[k][j]);
        for (auto &row : d) best = max(best, *max_element(row.begin(), row.end()));
        CHECK(diameter(adj) == best);
    }
    puts("10000 random trees against all pairs");
}
