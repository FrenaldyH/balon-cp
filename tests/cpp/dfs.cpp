// Compares src/topics/dfs/code.cpp with brute force on small random inputs.
#include "../../src/topics/dfs/code.cpp"

mt19937 rng(12345);
int rnd(int lo, int hi) { return uniform_int_distribution<int>(lo, hi)(rng); }
// Stops at the first difference. assert() would vanish under -DNDEBUG.
#define CHECK(ok) do { if (!(ok)) { fprintf(stderr, "failed: %s, line %d\\n", #ok, __LINE__); exit(1); } } while (0)
// Random simple graph with nodes 1..n; every pair is joined with probability p / 10.
vector<pair<int, int>> pairs(int n, int p) {
    vector<pair<int, int>> e;
    for (int i = 1; i <= n; i++) for (int j = i + 1; j <= n; j++) if (rnd(1, 10) <= p) e.push_back({i, j});
    shuffle(e.begin(), e.end(), rng);
    return e;
}
vector<vector<int>> lists(int n, const vector<pair<int, int>> &e) {
    vector<vector<int>> adj(n + 1);
    for (auto [u, v] : e) adj[u].push_back(v), adj[v].push_back(u);
    return adj;
}

int main() {
    for (int it = 0; it < 10000; it++) {
        int n = rnd(1, 8);
        auto adj = lists(n, pairs(n, rnd(1, 6)));
        Dfs search(adj);
        search.visit(1);
        // Reachability by relaxing until nothing changes.
        vector<vector<bool>> r(n + 1, vector<bool>(n + 1));
        for (int u = 1; u <= n; u++) { r[u][u] = true; for (int v : adj[u]) r[u][v] = true; }
        for (int k = 1; k <= n; k++) for (int i = 1; i <= n; i++) for (int j = 1; j <= n; j++) if (r[i][k] && r[k][j]) r[i][j] = true;
        for (int v = 1; v <= n; v++) CHECK(search.seen[v] == r[1][v]);
        CHECK(search.order.size() == (size_t)count(search.seen.begin(), search.seen.end(), true));
        CHECK(set<int>(search.order.begin(), search.order.end()).size() == search.order.size());
        // Depth first: each new node hangs on the latest visited node that still had an unvisited neighbour.
        for (size_t i = 1; i < search.order.size(); i++) {
            set<int> before(search.order.begin(), search.order.begin() + i);
            int from = 0;
            for (size_t j = 0; j < i; j++) for (int v : adj[search.order[j]]) if (!before.count(v)) from = search.order[j];
            CHECK(count(adj[from].begin(), adj[from].end(), search.order[i]) == 1);
        }
    }
    puts("10000 random graphs");
}
