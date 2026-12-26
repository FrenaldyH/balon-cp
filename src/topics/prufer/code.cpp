#include <bits/stdc++.h>
using namespace std;

// Pruefer code of a tree with nodes 0..n-1, n >= 2. O(n log n).
vector<int> encode(const vector<vector<int>> &adj) {
    int n = adj.size();
    vector<int> degree(n), code;
    vector<bool> gone(n);
    set<int> leaves;
    for (int v = 0; v < n; v++)
        if ((degree[v] = adj[v].size()) == 1) leaves.insert(v); // @leaves
    while ((int)code.size() < n - 2) {
        int leaf = *leaves.begin(); // smallest leaf // @pick
        leaves.erase(leaf), gone[leaf] = true;
        for (int v : adj[leaf]) {
            if (gone[v]) continue;
            code.push_back(v); // write its only neighbour // @write
            if (--degree[v] == 1) leaves.insert(v);
        }
    }
    return code; // @end
}

// The only tree with this code, as a list of edges.
vector<pair<int, int>> decode(const vector<int> &code) {
    int n = code.size() + 2;
    vector<int> degree(n, 1); // a node appears degree - 1 times
    for (int v : code) degree[v]++;
    set<int> leaves;
    for (int v = 0; v < n; v++) if (degree[v] == 1) leaves.insert(v);
    vector<pair<int, int>> edges;
    for (int v : code) {
        int leaf = *leaves.begin();
        leaves.erase(leaf);
        edges.push_back({leaf, v});
        if (--degree[v] == 1) leaves.insert(v);
    }
    edges.push_back({*leaves.begin(), *leaves.rbegin()});
    return edges;
}

// Kirchhoff: spanning trees of any graph = determinant of (degrees - adjacency) without the last row and column.
// Integers only (Bareiss), exact while the numbers stay below 2^63. O(n^3).
long long spanningTrees(int n, const vector<pair<int, int>> &edges) {
    vector<vector<long long>> a(n, vector<long long>(n));
    for (auto [u, v] : edges) a[u][u]++, a[v][v]++, a[u][v]--, a[v][u]--;
    long long sign = 1, last = 1;
    for (int c = 0; c < n - 1; c++) {
        int r = c;
        while (r < n - 1 && a[r][c] == 0) r++;
        if (r == n - 1) return 0;
        if (r != c) swap(a[r], a[c]), sign = -sign;
        for (int i = c + 1; i < n - 1; i++)
            for (int j = c + 1; j < n - 1; j++) a[i][j] = (a[i][j] * a[c][c] - a[i][c] * a[c][j]) / last;
        last = a[c][c];
    }
    return sign * last;
}
