// Compares src/topics/bridges/code.cpp with brute force on small random inputs.
#include "../../src/topics/bridges/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// Number of components when edge `skip` and node `gone` are left out.
int parts(int n, const vector<pair<int, int>> &edges, int skip, int gone) {
    vector<int> p(n);
    iota(p.begin(), p.end(), 0);
    function<int(int)> find = [&](int v) { return p[v] == v ? v : p[v] = find(p[v]); };
    int count = n - (gone >= 0);
    for (int i = 0; i < (int)edges.size(); i++) {
        auto [u, v] = edges[i];
        if (i == skip || u == gone || v == gone || find(u) == find(v)) continue;
        p[find(u)] = find(v), count--;
    }
    return count;
}

int main() {
    for (int it = 0; it < 20000; it++) {
        int n = rnd(1, 8), m = rnd(0, 12);
        vector<pair<int, int>> edges(m); // parallel edges and loops included
        for (auto &[u, v] : edges) u = rnd(0, n - 1), v = rnd(0, n - 1);
        LowLink g(n, edges);
        int whole = parts(n, edges, -1, -1);
        set<int> bridges(g.bridges.begin(), g.bridges.end());
        CHECK(bridges.size() == g.bridges.size());
        for (int i = 0; i < m; i++) CHECK((parts(n, edges, i, -1) > whole) == (bridges.count(i) > 0));
        for (int v = 0; v < n; v++) CHECK((parts(n, edges, -1, v) > whole) == g.isCut[v]);
    }
    puts("20000 random graphs, removing every edge and every node");
}
