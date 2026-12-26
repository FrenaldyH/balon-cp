// Compares src/topics/hld/code.cpp with brute force on small random inputs.
#include "../../src/topics/hld/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 25), reach = rnd(1, 25);
        vector<int> parent(n + 1);
        for (int v = 2; v <= n; v++) parent[v] = rnd(max(1, v - reach), v - 1);
        HLD t(parent);
        vector<long long> w(n + 1);
        for (int step = 0; step < 30; step++) {
            int u = rnd(1, n), v = rnd(1, n);
            if (rnd(0, 1)) t.update(u, w[u] = rnd(-30, 30));
            else {
                long long want = 0;
                int a = u, b = v;
                // The larger number is never an ancestor of the smaller one, so it can move up safely.
                while (a != b) { if (a < b) swap(a, b); want += w[a], a = parent[a]; }
                CHECK(t.path(u, v) == want + w[a]);
            }
        }
        // From any node, at most log2(n) chains lead to the root.
        for (int v = 1; v <= n; v++) {
            int chains = 0;
            for (int u = v; u; u = parent[t.head[u]]) chains++;
            CHECK(1 << (chains - 1) <= n);
        }
    }
    puts("3000 random trees with 30 mixed operations against walking the path");
}
