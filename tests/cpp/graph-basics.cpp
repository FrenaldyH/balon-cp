// Compares src/topics/graph-basics/code.cpp with brute force on small random inputs.
#include "../../src/topics/graph-basics/code.cpp"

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
        auto e = pairs(n, rnd(0, 10));
        auto adj = buildGraph(n, e);
        CHECK((int)adj.size() == n + 1 && adj[0].empty());
        set<pair<int, int>> want, got;
        for (auto [u, v] : e) want.insert({u, v}), want.insert({v, u});
        size_t entries = 0;
        for (int u = 1; u <= n; u++) for (int v : adj[u]) got.insert({u, v}), entries++;
        CHECK(got == want && entries == 2 * e.size());
    }
    puts("10000 random graphs");
}
