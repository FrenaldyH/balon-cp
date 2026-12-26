#include <bits/stdc++.h>
using namespace std;

// Shortest distance from s to every node, LLONG_MAX if unreachable. Weights must be >= 0.
// adj[u] = list of {neighbour, weight}. O((n + m) log m).
vector<long long> dijkstra(const vector<vector<pair<int, int>>> &adj, int s) {
    vector<long long> dist(adj.size(), LLONG_MAX);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    dist[s] = 0;
    pq.push({0, s}); // @start
    while (!pq.empty()) {
        auto [d, u] = pq.top(); // @pop
        pq.pop();
        if (d > dist[u]) continue; // @stale
        for (auto [v, w] : adj[u])
            if (d + w < dist[v]) { // @check
                dist[v] = d + w; // @relax
                pq.push({dist[v], v});
            }
    }
    return dist; // @end
}
