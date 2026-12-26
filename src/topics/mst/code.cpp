#include <bits/stdc++.h>
using namespace std;

// Total weight of a minimum spanning tree, -1 if the graph is not connected. O(m log m).
long long kruskal(int n, vector<array<int, 3>> edges) { // each edge is {weight, u, v}
    sort(edges.begin(), edges.end()); // cheapest first // @sort
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    auto root = [&](int v) {
        while (parent[v] != v) v = parent[v] = parent[parent[v]];
        return v;
    };
    long long total = 0;
    int used = 0;
    for (auto [w, u, v] : edges) {
        int a = root(u), b = root(v); // @find
        if (a == b) continue; // already connected, this edge would close a cycle // @skip
        parent[a] = b; // @join
        total += w, used++;
    }
    return used == n - 1 ? total : -1; // @end
}
