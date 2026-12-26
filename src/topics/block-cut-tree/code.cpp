#include <bits/stdc++.h>
using namespace std;

// Block-cut tree of an undirected graph without loops. 0-indexed. O(n + m).
// Nodes 0..n-1 of the tree are the vertices, nodes n, n + 1, ... are the blocks.
struct BlockCutTree {
    vector<vector<int>> g, tree;
    vector<int> tin, low, st; // st = vertices whose block is not closed yet
    int timer = 0;
    BlockCutTree(int n, const vector<pair<int, int>> &edges) : g(n), tree(n), tin(n), low(n) {
        for (auto [u, v] : edges) g[u].push_back(v), g[v].push_back(u);
        for (int u = 0; u < n; u++) if (!tin[u]) dfs(u), st.clear();
    }
    void dfs(int u) {
        tin[u] = low[u] = ++timer;
        st.push_back(u); // @enter
        for (int v : g[u]) {
            if (tin[v]) {
                low[u] = min(low[u], tin[v]); // @back
                continue;
            }
            dfs(v);
            low[u] = min(low[u], low[v]);
            if (low[v] < tin[u]) continue; // v's side can still climb above u // @open
            int block = tree.size(); // everything above v on the stack, plus u // @close
            tree.push_back({u}), tree[u].push_back(block);
            for (int w = -1; w != v;) {
                w = st.back(), st.pop_back();
                tree[block].push_back(w), tree[w].push_back(block);
            }
        }
    }
    // Vertices that every route from a to b must visit, without a and b. They must be connected.
    vector<int> mustPass(int a, int b) {
        vector<int> path;
        function<bool(int, int)> walk = [&](int u, int from) {
            path.push_back(u);
            if (u == b) return true;
            for (int v : tree[u]) if (v != from && walk(v, u)) return true;
            path.pop_back();
            return false;
        };
        walk(a, -1); // @walk
        vector<int> cities;
        for (int v : path) if (v < (int)g.size() && v != a && v != b) cities.push_back(v);
        return cities; // @end
    }
};
