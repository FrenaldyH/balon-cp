#include <bits/stdc++.h>
using namespace std;

// Strongly connected components with Kosaraju's algorithm. 0-indexed. O(n + m).
// comp[v] = component of v. Components are numbered in topological order: edges never go to a lower number.
int scc(const vector<vector<int>> &g, vector<int> &comp) {
    int n = g.size(), count = 0;
    vector<vector<int>> rev(n); // the same graph with every edge turned around
    for (int u = 0; u < n; u++)
        for (int v : g[u]) rev[v].push_back(u);
    vector<int> order;
    vector<char> seen(n);
    function<void(int)> first = [&](int u) {
        seen[u] = 1; // @enter
        for (int v : g[u])
            if (!seen[v]) first(v);
        order.push_back(u); // everything reachable from u is finished // @finish
    };
    for (int u = 0; u < n; u++)
        if (!seen[u]) first(u);
    comp.assign(n, -1);
    function<void(int)> second = [&](int u) {
        comp[u] = count;
        for (int v : rev[u])
            if (comp[v] < 0) second(v); // @collect
    };
    for (int i = n - 1; i >= 0; i--) // last finished first // @turn
        if (comp[order[i]] < 0) second(order[i]), count++; // @take
    return count; // @end
}
