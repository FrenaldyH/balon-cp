#include <bits/stdc++.h>
using namespace std;

// Node farthest from `start` in a tree, with its distance. O(n).
pair<int, int> farthest(const vector<vector<int>> &adj, int start) {
    vector<int> dist(adj.size(), -1);
    queue<int> q{{start}};
    dist[start] = 0; // @begin
    int far = start;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        if (dist[u] > dist[far]) far = u;
        for (int v : adj[u])
            if (dist[v] < 0) dist[v] = dist[u] + 1, q.push(v); // @spread
    }
    return {far, dist[far]}; // @far
}

// Number of edges on the longest path of a tree.
int diameter(const vector<vector<int>> &adj) {
    int a = farthest(adj, 0).first; // always one end of a longest path // @first
    return farthest(adj, a).second; // @second
}
