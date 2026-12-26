#include <bits/stdc++.h>
using namespace std;

// Cheapest set of edges whose removal leaves no way from s to t. 0-indexed. Dinic, O(V^2 E).
struct MinCut {
    struct Edge { int to; long long cap; };
    vector<Edge> e; // edge number i is e[2i], and e[2i + 1] is its reverse
    vector<vector<int>> g;
    vector<int> level, it;
    MinCut(int n) : g(n) {}
    void addEdge(int u, int v, long long cap) { // for a two-way road, call it once per direction
        g[u].push_back(e.size()), e.push_back({v, cap});
        g[v].push_back(e.size()), e.push_back({u, 0});
    }
    bool bfs(int s, int t) { // level[v] >= 0: s can still reach v
        level.assign(g.size(), -1), level[s] = 0;
        queue<int> q({s});
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int i : g[u])
                if (e[i].cap > 0 && level[e[i].to] < 0) level[e[i].to] = level[u] + 1, q.push(e[i].to); // @reach
        }
        return level[t] >= 0;
    }
    long long dfs(int u, int t, long long f) {
        if (u == t) return f;
        for (int &k = it[u]; k < (int)g[u].size(); k++) {
            int i = g[u][k];
            if (e[i].cap <= 0 || level[e[i].to] != level[u] + 1) continue;
            if (long long got = dfs(e[i].to, t, min(f, e[i].cap))) return e[i].cap -= got, e[i ^ 1].cap += got, got;
        }
        return 0;
    }
    // Returns the numbers of the edges to cut, and their total in `cost`.
    vector<int> cut(int s, int t, long long &cost) {
        cost = 0; // @start
        while (bfs(s, t)) {
            it.assign(g.size(), 0);
            while (long long f = dfs(s, t, LLONG_MAX)) cost += f; // @push
        }
        vector<int> edges; // the last bfs left the s side in level // @side
        for (int i = 0; i < (int)e.size(); i += 2)
            if (level[e[i ^ 1].to] >= 0 && level[e[i].to] < 0) edges.push_back(i / 2); // from the s side to the t side
        return edges; // @end
    }
};
