#include <bits/stdc++.h>
using namespace std;

// Maximum flow where every edge must carry at least lo and at most hi. 0-indexed. Dinic, O(V^2 E).
struct BoundedFlow {
    struct Edge { int to; long long cap; };
    int n;
    vector<Edge> e; // edge number i is e[2i], and e[2i + 1] is its reverse
    vector<vector<int>> g;
    vector<int> level, it;
    vector<long long> low, extra; // extra[v] = forced flow into v minus forced flow out of v
    BoundedFlow(int nodes) : n(nodes), g(n + 2), extra(n) {}
    void link(int u, int v, long long cap) {
        g[u].push_back(e.size()), e.push_back({v, cap});
        g[v].push_back(e.size()), e.push_back({u, 0});
    }
    void addEdge(int u, int v, long long lo, long long hi) {
        link(u, v, hi - lo), low.push_back(lo); // the forced part is sent right away // @force
        extra[v] += lo, extra[u] -= lo;
    }
    bool bfs(int s, int t) {
        level.assign(g.size(), -1), level[s] = 0;
        queue<int> q({s});
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int i : g[u])
                if (e[i].cap > 0 && level[e[i].to] < 0) level[e[i].to] = level[u] + 1, q.push(e[i].to);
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
    long long dinic(int s, int t) {
        long long flow = 0;
        while (bfs(s, t)) {
            it.assign(g.size(), 0);
            while (long long f = dfs(s, t, LLONG_MAX)) flow += f;
        }
        return flow;
    }
    // Largest flow from s to t within all bounds, or -1 when no flow fits. Call it once.
    long long maxFlow(int s, int t) {
        int S = n, T = n + 1, back = e.size();
        long long need = 0;
        link(t, s, 1e18); // what arrives at t may return to s // @loop
        for (int v = 0; v < n; v++) {
            if (extra[v] > 0) link(S, v, extra[v]), need += extra[v]; // too much came in: send it on // @balance
            if (extra[v] < 0) link(v, T, -extra[v]);
        }
        if (dinic(S, T) != need) return -1; // @fix
        long long flow = e[back ^ 1].cap; // a valid flow of this size exists // @valid
        e[back].cap = e[back ^ 1].cap = 0;
        return flow + dinic(s, t); // use the room that is left // @more
    }
    long long on(int i) { return low[i] + e[2 * i + 1].cap; } // flow on edge i // @end
};
