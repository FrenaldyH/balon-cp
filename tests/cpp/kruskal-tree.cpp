// Compares src/topics/kruskal-tree/code.cpp with brute force on small random inputs.
#include "../../src/topics/kruskal-tree/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 12), m = n > 1 ? rnd(0, 20) : 0;
        vector<array<int, 3>> edges(m);
        for (auto &[w, a, b] : edges) w = rnd(1, 10), a = rnd(1, n), b = rnd(1, n);
        KruskalTree t(n, edges);
        for (int u = 1; u <= n; u++)
            for (int limit = 0; limit <= 11; limit++) {
                vector<char> seen(n + 1);
                seen[u] = 1;
                for (int round = 0; round < n; round++)
                    for (auto [w, a, b] : edges) if (w <= limit && (seen[a] || seen[b])) seen[a] = seen[b] = 1;
                CHECK(t.reach(u, limit) == int(count(seen.begin(), seen.end(), 1)));
            }
    }
    puts("3000 random graphs, every start and limit, against flooding");
}
