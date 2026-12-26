#include <bits/stdc++.h>
using namespace std;

// Route that uses every edge exactly once (Hierholzer). Undirected, 0-indexed. O(n + m).
// Returns the nodes in order, or {} when there is no such route.
vector<int> eulerPath(int n, const vector<pair<int, int>> &edges) {
    vector<vector<pair<int, int>>> g(n); // {neighbour, edge number}
    for (int i = 0; i < (int)edges.size(); i++) {
        auto [u, v] = edges[i];
        g[u].push_back({v, i}), g[v].push_back({u, i});
    }
    int odd = 0, start = edges.empty() ? 0 : edges[0].first;
    for (int v = n - 1; v >= 0; v--) // loops are stored twice, so they count for two
        if (g[v].size() % 2) odd++, start = v; // @degree
    if (odd > 2) return {}; // @fail
    vector<char> used(edges.size());
    vector<size_t> next(n); // edges of u before next[u] are used up
    vector<int> stack = {start}, path;
    while (!stack.empty()) {
        int u = stack.back();
        while (next[u] < g[u].size() && used[g[u][next[u]].second]) next[u]++;
        if (next[u] == g[u].size()) { // stuck: u is the end of what is left
            path.push_back(u), stack.pop_back(); // @write
        } else {
            auto [v, i] = g[u][next[u]];
            used[i] = 1, stack.push_back(v); // @walk
        }
    }
    if (path.size() != edges.size() + 1) return {}; // some edges are in another component
    reverse(path.begin(), path.end());
    return path; // @end
}
