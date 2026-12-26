// Compares src/topics/bipartite/code.cpp with brute force on small random inputs.
#include "../../src/topics/bipartite/code.cpp"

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
    int good = 0;
    for (int it = 0; it < 10000; it++) {
        int n = rnd(1, 8);
        auto e = pairs(n, rnd(1, 6));
        auto adj = lists(n, e);
        bool want = false;
        for (int s = 0; s < 1 << n && !want; s++)
            want = all_of(e.begin(), e.end(), [&](auto x) { return (s >> (x.first - 1) & 1) != (s >> (x.second - 1) & 1); });
        TwoColors t(adj);
        CHECK(t.solve() == want);
        if (!want) continue;
        good++;
        for (int v = 1; v <= n; v++) CHECK(t.color[v] == 0 || t.color[v] == 1);
        for (auto [u, v] : e) CHECK(t.color[u] != t.color[v]);
    }
    CHECK(good > 1000 && good < 9000);
    puts("10000 random graphs against every colouring");
}
