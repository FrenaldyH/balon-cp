#include <bits/stdc++.h>
using namespace std;

// Visits every node that can be reached, going as deep as possible first. O(n + m).
struct Dfs {
    const vector<vector<int>> &adj;
    vector<bool> seen;
    vector<int> order; // nodes in the order they were first visited

    explicit Dfs(const vector<vector<int>> &graph) : adj(graph), seen(graph.size()) {}

    void visit(int u) {
        seen[u] = true;
        order.push_back(u); // @enter
        for (int v : adj[u]) {
            if (seen[v]) continue; // @skip
            visit(v);
        }
    } // @back
};
