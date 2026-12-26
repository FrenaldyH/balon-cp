#include <bits/stdc++.h>
using namespace std;

// Cheapest flow of at most `want` units from s to t. 0-indexed. O(flow * V * E), usually much faster.
// Costs may be negative, but there must be no cycle with a negative total.
struct MinCostFlow {
    struct Edge { int to; long long cap, cost; };
    vector<Edge> e; // edge i and i ^ 1 are a pair: forward and reverse
    vector<vector<int>> g;
    MinCostFlow(int n) : g(n) {}
    void addEdge(int u, int v, long long cap, long long cost) {
        g[u].push_back(e.size()), e.push_back({v, cap, cost});
        g[v].push_back(e.size()), e.push_back({u, 0, -cost}); // going back returns the money
    }
    pair<long long, long long> run(int s, int t, long long want = LLONG_MAX) { // {flow, cost}
        long long flow = 0, total = 0; // @start
        while (flow < want) {
            // Bellman-Ford with a queue, over edges with capacity left.
            vector<long long> d(g.size(), LLONG_MAX);
            vector<int> via(g.size(), -1);
            vector<char> waiting(g.size());
            queue<int> q({s});
            d[s] = 0;
            while (!q.empty()) {
                int u = q.front();
                q.pop(), waiting[u] = 0;
                for (int i : g[u]) {
                    auto [v, cap, cost] = e[i];
                    if (cap <= 0 || d[u] + cost >= d[v]) continue;
                    d[v] = d[u] + cost, via[v] = i;
                    if (!waiting[v]) waiting[v] = 1, q.push(v);
                }
            }
            if (d[t] == LLONG_MAX) break; // no way left
            long long got = want - flow;
            for (int v = t; v != s; v = e[via[v] ^ 1].to) got = min(got, e[via[v]].cap); // @find
            for (int v = t; v != s; v = e[via[v] ^ 1].to) e[via[v]].cap -= got, e[via[v] ^ 1].cap += got;
            flow += got, total += got * d[t]; // @push
        }
        return {flow, total}; // @end
    }
};
