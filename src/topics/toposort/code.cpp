#include <bits/stdc++.h>
using namespace std;

// Order in which every edge points forward, empty if there is a cycle. O(n + m).
vector<int> topoOrder(const vector<vector<int>> &adj) {
    int n = adj.size();
    vector<int> need(n), order; // need[v] = edges that still point at v
    for (auto &out : adj)
        for (int v : out) need[v]++; // @count
    queue<int> q;
    for (int v = 0; v < n; v++)
        if (need[v] == 0) q.push(v); // @start
    while (!q.empty()) {
        int u = q.front();
        q.pop(); // @take
        order.push_back(u);
        for (int v : adj[u])
            if (--need[v] == 0) q.push(v); // nothing left to wait for // @drop
    }
    if ((int)order.size() < n) order.clear(); // the rest waits on a cycle // @end
    return order;
}
