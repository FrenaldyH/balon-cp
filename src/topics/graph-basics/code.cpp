#include <bits/stdc++.h>
using namespace std;

// Neighbour lists of an undirected graph with nodes 1..n. O(n + m) time and memory.
vector<vector<int>> buildGraph(int n, const vector<pair<int, int>> &edges) {
    vector<vector<int>> adj(n + 1); // @init
    for (auto [u, v] : edges) {
        adj[u].push_back(v); // @there
        adj[v].push_back(u); // @back
    }
    return adj; // @end
}
