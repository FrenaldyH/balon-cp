#include <bits/stdc++.h>
using namespace std;

// Shrinks a tree to the chosen nodes plus the places where their paths meet. 0-indexed, root 0.
struct VirtualTree {
    int LOG;
    vector<int> enter, depth;
    vector<vector<int>> up;
    VirtualTree(const vector<vector<int>> &adj) : LOG(__lg(adj.size()) + 1), enter(adj.size()), depth(adj.size()), up(LOG, vector<int>(adj.size())) {
        int timer = 0;
        vector<int> todo = {0}; // a stack gives the order of a DFS without deep recursion
        while (!todo.empty()) {
            int u = todo.back();
            todo.pop_back();
            enter[u] = timer++;
            for (int k = 1; k < LOG; k++) up[k][u] = up[k - 1][up[k - 1][u]];
            for (int v : adj[u])
                if (v != up[0][u]) up[0][v] = u, depth[v] = depth[u] + 1, todo.push_back(v);
        }
    }
    int lca(int u, int v) const {
        if (depth[u] < depth[v]) swap(u, v);
        for (int k = LOG - 1; k >= 0; k--)
            if (depth[u] - depth[v] >= 1 << k) u = up[k][u];
        if (u == v) return u;
        for (int k = LOG - 1; k >= 0; k--)
            if (up[k][u] != up[k][v]) u = up[k][u], v = up[k][v];
        return up[0][u];
    }
    // Pairs (node, parent), parents first. The top node has parent -1. O(k log n) for k chosen nodes.
    vector<pair<int, int>> build(vector<int> nodes) const {
        auto earlier = [&](int a, int b) { return enter[a] < enter[b]; };
        sort(nodes.begin(), nodes.end(), earlier); // @sort
        int k = nodes.size();
        for (int i = 0; i + 1 < k; i++) nodes.push_back(lca(nodes[i], nodes[i + 1])); // @lca
        sort(nodes.begin(), nodes.end(), earlier);
        nodes.erase(unique(nodes.begin(), nodes.end()), nodes.end()); // @unique
        vector<pair<int, int>> tree;
        for (size_t i = 0; i < nodes.size(); i++)
            tree.push_back({nodes[i], i ? lca(nodes[i - 1], nodes[i]) : -1}); // @link
        return tree; // @end
    }
};
