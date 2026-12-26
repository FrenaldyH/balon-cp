// Compares src/topics/virtual-tree/code.cpp with brute force on small random inputs.
#include "../../src/topics/virtual-tree/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 4000; it++) {
        int n = rnd(1, 20);
        vector<int> parent(n, -1);
        vector<vector<int>> adj(n);
        for (int v = 1; v < n; v++) parent[v] = rnd(max(0, v - 4), v - 1), adj[v].push_back(parent[v]), adj[parent[v]].push_back(v);
        auto above = [&](int v) { // v and all its ancestors
            vector<int> path;
            for (; v >= 0; v = parent[v]) path.push_back(v);
            return path;
        };
        auto lca = [&](int a, int b) {
            vector<int> path = above(b);
            for (int v : above(a)) if (count(path.begin(), path.end(), v)) return v;
            return -1;
        };
        VirtualTree t(adj);
        for (int q = 0; q < 5; q++) {
            vector<int> nodes(n);
            iota(nodes.begin(), nodes.end(), 0);
            shuffle(nodes.begin(), nodes.end(), rng);
            nodes.resize(rnd(1, n));
            set<int> want; // chosen nodes and the LCA of every pair
            for (int a : nodes) for (int b : nodes) want.insert(lca(a, b));
            auto tree = t.build(nodes);
            set<int> got;
            for (auto [v, p] : tree) {
                int nearest = -1; // closest ancestor that is also in the tree
                for (int u : above(v)) if (u != v && want.count(u)) { nearest = u; break; }
                CHECK(p == nearest && (p < 0 || got.count(p)));
                CHECK(got.insert(v).second);
            }
            CHECK(got == want && tree.size() < 2 * nodes.size());
        }
    }
    puts("4000 random trees, 5 choices each, against the LCA of every pair");
}
