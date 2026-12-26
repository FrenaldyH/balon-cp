// Compares src/topics/euler-path/code.cpp with brute force on small random inputs.
#include "../../src/topics/euler-path/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int found = 0;
    for (int it = 0; it < 30000; it++) {
        int n = rnd(1, 5), m = rnd(0, 7);
        vector<pair<int, int>> edges(m); // parallel edges and loops included
        for (auto &[u, v] : edges) u = rnd(0, n - 1), v = rnd(0, n - 1);
        // Tries every walk: can[u] with the set of used edges.
        vector<char> seen(n << m);
        function<bool(int, int)> walk = [&](int u, int used) {
            if (used == (1 << m) - 1) return true;
            if (seen[u << m | used]) return false;
            seen[u << m | used] = 1;
            for (int i = 0; i < m; i++) {
                if (used >> i & 1) continue;
                auto [a, b] = edges[i];
                if (a == u && walk(b, used | 1 << i)) return true;
                if (b == u && walk(a, used | 1 << i)) return true;
            }
            return false;
        };
        bool any = false;
        for (int s = 0; s < n && !any; s++) any = walk(s, 0);
        vector<int> path = eulerPath(n, edges);
        CHECK(any == !path.empty());
        if (!any) continue;
        found++;
        // The route must use exactly the given edges.
        CHECK(int(path.size()) == m + 1);
        multiset<pair<int, int>> want, got;
        for (auto [u, v] : edges) want.insert(minmax({u, v}));
        for (int i = 0; i < m; i++) got.insert(minmax({path[i], path[i + 1]}));
        CHECK(want == got);
    }
    CHECK(found > 3000);
    puts("30000 random graphs against every possible walk");
}
