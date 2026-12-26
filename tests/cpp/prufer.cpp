// Compares src/topics/prufer/code.cpp with brute force on small random inputs.
#include "../../src/topics/prufer/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    // Every code of length n - 2 gives a different tree, and encoding brings it back.
    for (int n = 2; n <= 6; n++) {
        int total = 1;
        for (int i = 2; i < n; i++) total *= n;
        set<vector<pair<int, int>>> trees;
        vector<pair<int, int>> all;
        for (int x = 0; x < total; x++) {
            vector<int> code;
            for (int i = 2, c = x; i < n; i++, c /= n) code.push_back(c % n);
            auto edges = decode(code);
            vector<vector<int>> adj(n);
            for (auto &[a, b] : edges) {
                if (a > b) swap(a, b);
                adj[a].push_back(b), adj[b].push_back(a);
            }
            CHECK((int)edges.size() == n - 1 && encode(adj) == code);
            sort(edges.begin(), edges.end());
            trees.insert(edges);
        }
        CHECK((int)trees.size() == total);
        for (int a = 0; a < n; a++) for (int b = a + 1; b < n; b++) all.push_back({a, b});
        CHECK(spanningTrees(n, all) == total);
        // Kirchhoff on random graphs: count the trees whose edges are all present.
        for (int it = 0; it < 200; it++) {
            vector<pair<int, int>> some;
            for (auto e : all) if (rnd(0, 2)) some.push_back(e);
            long long want = 0;
            for (auto &t : trees) want += includes(some.begin(), some.end(), t.begin(), t.end());
            CHECK(spanningTrees(n, some) == want);
        }
    }
    puts("all trees with up to 6 nodes, and 1000 random graphs");
}
