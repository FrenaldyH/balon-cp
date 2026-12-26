// Compares src/topics/lca/code.cpp with brute force on small random inputs.
#include "../../src/topics/lca/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 1500; it++) {
        int n = rnd(1, 18);
        vector<vector<int>> adj(n);
        vector<int> name(n), par(n, 0);
        iota(name.begin(), name.end(), 0);
        shuffle(name.begin() + 1, name.end(), rng); // node numbers do not follow depth
        for (int i = 1; i < n; i++) {
            int p = name[it % 3 ? rnd(0, i - 1) : i - 1];
            par[name[i]] = p;
            adj[p].push_back(name[i]);
            adj[name[i]].push_back(p);
        }
        LCA t(adj);
        for (int u = 0; u < n; u++) for (int v = 0; v < n; v++) {
            set<int> above;
            for (int x = u;; x = par[x]) { above.insert(x); if (x == 0) break; }
            int x = v;
            while (!above.count(x)) x = par[x];
            CHECK(t.query(u, v) == x);
        }
    }
    // A chain this deep would overflow the stack of a recursive version.
    int n = 200000;
    vector<vector<int>> chain(n);
    for (int i = 1; i < n; i++) chain[i - 1].push_back(i), chain[i].push_back(i - 1);
    CHECK(LCA(chain).query(n - 1, n / 2) == n / 2);
    puts("1500 random trees, all pairs, and a chain of 200000 nodes");
}
