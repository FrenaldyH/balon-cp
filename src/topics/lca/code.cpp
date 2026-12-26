#include <bits/stdc++.h>
using namespace std;

// Lowest common ancestor by binary lifting. 0-indexed, root 0. Build O(n log n), query O(log n).
struct LCA {
    int LOG;
    vector<int> depth;
    vector<vector<int>> up; // up[k][v] = ancestor 2^k above v, the root is its own ancestor
    LCA(const vector<vector<int>> &adj) : LOG(__lg(adj.size()) + 1), depth(adj.size()), up(LOG, vector<int>(adj.size(), 0)) {
        vector<int> order = {0}; // BFS order: parents come before children, and no deep recursion
        for (int i = 0; i < (int)order.size(); i++)
            for (int v : adj[order[i]])
                if (v != up[0][order[i]]) {
                    up[0][v] = order[i], depth[v] = depth[order[i]] + 1;
                    order.push_back(v);
                }
        for (int k = 1; k < LOG; k++)
            for (int v = 0; v < (int)adj.size(); v++) up[k][v] = up[k - 1][up[k - 1][v]]; // @table
    }
    int query(int u, int v) const {
        if (depth[u] < depth[v]) swap(u, v); // @swap
        for (int k = 0; k < LOG; k++)
            if ((depth[u] - depth[v]) >> k & 1) u = up[k][u]; // @level
        if (u == v) return u; // @same
        for (int k = LOG - 1; k >= 0; k--)
            if (up[k][u] != up[k][v]) u = up[k][u], v = up[k][v]; // @jump
        return up[0][u]; // @end
    }
};
