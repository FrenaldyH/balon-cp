// Compares src/topics/toposort/code.cpp with brute force on small random inputs.
#include "../../src/topics/toposort/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    int cycles = 0;
    for (int it = 0; it < 10000; it++) {
        int n = rnd(1, 7), m = rnd(0, 9);
        vector<vector<int>> adj(n);
        vector<vector<bool>> reach(n, vector<bool>(n));
        for (int e = 0; e < m; e++) {
            int a = rnd(0, n - 1), b = rnd(0, n - 1);
            adj[a].push_back(b), reach[a][b] = true;
        }
        for (int k = 0; k < n; k++) for (int i = 0; i < n; i++) for (int j = 0; j < n; j++)
            if (reach[i][k] && reach[k][j]) reach[i][j] = true;
        bool cycle = false;
        for (int i = 0; i < n; i++) cycle = cycle || reach[i][i];
        auto order = topoOrder(adj);
        cycles += cycle;
        if (cycle) { CHECK(order.empty()); continue; }
        CHECK((int)order.size() == n);
        vector<int> at(n, -1);
        for (int i = 0; i < n; i++) at[order[i]] = i;
        for (int u = 0; u < n; u++) {
            CHECK(at[u] >= 0);
            for (int v : adj[u]) CHECK(at[u] < at[v]);
        }
    }
    CHECK(cycles > 1000 && cycles < 9000);
    puts("10000 random graphs, with and without cycles");
}
