// Compares src/topics/tree-dp/code.cpp with brute force on small random inputs.
#include "../../src/topics/tree-dp/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 3000; it++) {
        int n = rnd(1, 11);
        Party t{vector<vector<int>>(n), vector<int>(n)};
        vector<pair<int, int>> edges;
        for (int i = 0; i < n; i++) t.w[i] = rnd(1, 20);
        for (int i = 1; i < n; i++) {
            int p = rnd(0, i - 1);
            t.adj[i].push_back(p), t.adj[p].push_back(i), edges.push_back({p, i});
        }
        long long best = 0;
        for (int set = 0; set < 1 << n; set++) {
            bool ok = true;
            for (auto [a, b] : edges) ok = ok && !((set >> a & 1) && (set >> b & 1));
            long long sum = 0;
            for (int i = 0; i < n; i++) if (set >> i & 1) sum += t.w[i];
            if (ok) best = max(best, sum);
        }
        CHECK(t.best() == best);
    }
    puts("3000 random trees against all choices");
}
