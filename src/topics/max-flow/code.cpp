#include <bits/stdc++.h>
using namespace std;

// Maximum flow with Dinic's algorithm. 0-indexed. O(V^2 E), O(E sqrt V) for bipartite matching.
struct Dinic {
    struct Edge { int to; long long cap; };
    vector<Edge> e; // edge i and i ^ 1 are a pair: forward and reverse
    vector<vector<int>> g;
    vector<int> level, it;
    Dinic(int n) : g(n) {}
    void addEdge(int u, int v, long long cap) {
        g[u].push_back(e.size()), e.push_back({v, cap});
        g[v].push_back(e.size()), e.push_back({u, 0}); // the reverse edge starts empty
    }
    bool bfs(int s, int t) { // level = distance from s over edges with capacity left
        level.assign(g.size(), -1);
        level[s] = 0;
        queue<int> q({s});
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int i : g[u])
                if (e[i].cap > 0 && level[e[i].to] < 0)
                    level[e[i].to] = level[u] + 1, q.push(e[i].to); // @level
        }
        return level[t] >= 0; // @blocked
    }
    long long dfs(int u, int t, long long f) {
        if (u == t) return f;
        for (int &k = it[u]; k < (int)g[u].size(); k++) { // it[u] skips edges already used up
            int i = g[u][k];
            if (e[i].cap <= 0 || level[e[i].to] != level[u] + 1) continue;
            if (long long got = dfs(e[i].to, t, min(f, e[i].cap))) { // @find
                e[i].cap -= got; // @push
                e[i ^ 1].cap += got; // lets a later path cancel this flow
                return got;
            }
        }
        return 0;
    }
    long long maxFlow(int s, int t) {
        long long flow = 0;
        while (bfs(s, t)) { // @phase
            it.assign(g.size(), 0);
            while (long long f = dfs(s, t, LLONG_MAX)) flow += f;
        }
        return flow; // @end
    }
};
