#include <bits/stdc++.h>
using namespace std;

struct Edge { int u, v; long long w; };
const long long INF = LLONG_MAX;

// Shortest distances from s, negative weights allowed. 0-indexed. O(n m).
// Fills d (INF = unreachable). Returns a negative cycle that s can reach, or {} when there is none.
vector<int> bellmanFord(int n, const vector<Edge> &edges, int s, vector<long long> &d) {
    d.assign(n, INF);
    d[s] = 0; // @init
    vector<int> from(n, -1);
    int last = -1; // the node that was improved last in this round
    for (int round = 1; round <= n; round++) { // @round
        last = -1;
        for (auto [u, v, w] : edges)
            if (d[u] != INF && d[u] + w < d[v]) d[v] = d[u] + w, from[v] = u, last = v; // @relax
        if (last == -1) return {}; // nothing changed, so nothing ever will // @calm
    }
    // Round n still improved something. Walk back n times to be sure to stand on the cycle.
    for (int i = 0; i < n; i++) last = from[last];
    vector<int> cycle = {last}; // @cycle
    for (int v = from[last]; v != last; v = from[v]) cycle.push_back(v);
    reverse(cycle.begin(), cycle.end());
    return cycle;
}
