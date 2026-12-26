// Compares src/topics/centroid/code.cpp with brute force on small random inputs.
#include "../../src/topics/centroid/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\n", #ok, __LINE__); exit(1); } } while (0)

int main() {
    for (int it = 0; it < 5000; it++) {
        int n = rnd(1, 30), reach = rnd(1, 30);
        vector<vector<int>> adj(n + 1);
        for (int v = 2; v <= n; v++) {
            int p = rnd(max(1, v - reach), v - 1);
            adj[p].push_back(v), adj[v].push_back(p);
        }
        CentroidTree t(adj);
        for (int v = 1; v <= n; v++) CHECK(1 << (t.level[v] - 1) <= n);
        // The lowest common ancestor in the centroid tree lies on the path between the two nodes.
        for (int a = 1; a <= n; a++) {
            vector<int> dist(n + 1, -1), order{a};
            dist[a] = 0;
            vector<int> from(n + 1);
            for (size_t i = 0; i < order.size(); i++)
                for (int w : adj[order[i]]) if (dist[w] < 0) dist[w] = dist[order[i]] + 1, from[w] = order[i], order.push_back(w);
            for (int b = 1; b <= n; b++) {
                int x = a, y = b;
                while (x != y) t.level[x] > t.level[y] ? x = t.up[x] : y = t.up[y];
                bool on = false;
                for (int v = b; v; v = from[v]) on |= v == x;
                CHECK(on);
            }
        }
    }
    puts("5000 random trees: depth at most log2(n), and every path contains its centroid");
}
