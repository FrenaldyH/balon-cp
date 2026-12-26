#include <bits/stdc++.h>
using namespace std;

// Bridges and articulation points of an undirected graph. 0-indexed. O(n + m).
struct LowLink {
    vector<vector<pair<int, int>>> g; // g[u] = {neighbour, edge number}
    vector<int> tin, low; // visiting time; earliest time reachable from the subtree with one extra edge
    vector<int> bridges;  // edge numbers
    vector<bool> isCut;   // isCut[v]: removing v splits its component
    int timer = 0;
    LowLink(int n, const vector<pair<int, int>> &edges) : g(n), tin(n), low(n), isCut(n) {
        for (int i = 0; i < (int)edges.size(); i++) {
            auto [u, v] = edges[i];
            g[u].push_back({v, i}), g[v].push_back({u, i});
        }
        for (int u = 0; u < n; u++) if (!tin[u]) dfs(u, -1);
    }
    void dfs(int u, int via) { // via = edge used to enter u, so parallel edges are handled too
        tin[u] = low[u] = ++timer; // @enter
        int children = 0;
        for (auto [v, i] : g[u]) {
            if (i == via) continue;
            if (tin[v]) {
                low[u] = min(low[u], tin[v]); // a way back up // @back
                continue;
            }
            children++;
            dfs(v, i);
            low[u] = min(low[u], low[v]); // @up
            if (low[v] > tin[u]) bridges.push_back(i); // v's side cannot come back without edge i
            if (via != -1 && low[v] >= tin[u]) isCut[u] = true;
        }
        if (via == -1 && children > 1) isCut[u] = true; // the root needs two separate subtrees // @root
    }
}; // @end
