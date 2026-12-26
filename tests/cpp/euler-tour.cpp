// Compares src/topics/euler-tour/code.cpp with brute force on small random inputs.
#include "../../src/topics/euler-tour/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 15);
        EulerTour t{vector<vector<int>>(n), vector<long long>(n), {}, {}};
        vector<int> parent(n, -1);
        for (auto &x : t.w) x = rnd(-9, 9);
        for (int i = 1; i < n; i++) {
            parent[i] = rnd(0, i - 1);
            t.adj[i].push_back(parent[i]), t.adj[parent[i]].push_back(i);
        }
        t.build();
        for (int v = 0; v < n; v++) {
            long long sum = 0;
            int nodes = 0;
            for (int u = 0; u < n; u++) {
                int x = u;
                while (x != -1 && x != v) x = parent[x];
                if (x == v) sum += t.w[u], nodes++;
            }
            CHECK(t.sum(v) == sum);
            CHECK(t.out[v] - t.in[v] == nodes);
        }
    }
    puts("5000 random trees, every subtree");
}
