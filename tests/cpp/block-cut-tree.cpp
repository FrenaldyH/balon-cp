// Compares src/topics/block-cut-tree/code.cpp with brute force on small random inputs.
#include "../../src/topics/block-cut-tree/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

// Whether b can be reached from a when vertex `gone` is closed.
bool reaches(int n, const vector<pair<int, int>> &edges, int a, int b, int gone) {
    vector<char> seen(n);
    seen[a] = 1;
    for (int round = 0; round < n; round++)
        for (auto [u, v] : edges) if (u != gone && v != gone && (seen[u] || seen[v])) seen[u] = seen[v] = 1;
    return seen[b];
}

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 8), m = n > 1 ? rnd(0, 12) : 0;
        vector<pair<int, int>> edges(m); // parallel edges included, loops not
        for (auto &[u, v] : edges) u = rnd(0, n - 1), v = (u + rnd(1, n - 1)) % n;
        BlockCutTree t(n, edges);
        size_t links = 0;
        for (auto &list : t.tree) links += list.size();
        // A forest has one edge less than nodes in every component.
        int groups = 0;
        for (int v = 0; v < n; v++) {
            bool first = true;
            for (int u = 0; u < v; u++) first &= !reaches(n, edges, u, v, -1);
            groups += first;
        }
        CHECK(links / 2 == t.tree.size() - groups);
        for (int a = 0; a < n; a++)
            for (int b = 0; b < n; b++) {
                if (a == b || !reaches(n, edges, a, b, -1)) continue;
                vector<int> got = t.mustPass(a, b), want;
                for (int c = 0; c < n; c++) if (c != a && c != b && !reaches(n, edges, a, b, c)) want.push_back(c);
                sort(got.begin(), got.end());
                CHECK(got == want);
            }
    }
    puts("5000 random graphs, closing every vertex for every pair");
}
