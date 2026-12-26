#include <bits/stdc++.h>
using namespace std;

// Every time Kruskal joins two groups, a new node is created above them with the weight of that edge.
// Then "all nodes u can reach with edges <= w" is one subtree. O(m log m), and O(log n) per question.
struct KruskalTree {
    static const int LOG = 18;
    vector<int> weight, leaves; // leaves: how many of the nodes 1..n are below
    vector<vector<int>> up; // up[k][v]: ancestor 2^k above v, the root points at itself
    KruskalTree(int n, vector<array<int, 3>> edges) : weight(2 * n), leaves(2 * n, 1) { // edges: {w, a, b}, w >= 1
        sort(edges.begin(), edges.end()); // @sort
        vector<int> link(2 * n);
        iota(link.begin(), link.end(), 0);
        up.assign(LOG, link);
        auto find = [&](int v) {
            while (link[v] != v) v = link[v] = link[link[v]];
            return v;
        };
        int next = n + 1;
        for (auto [w, a, b] : edges) {
            int x = find(a), y = find(b);
            if (x == y) continue; // @skip
            weight[next] = w;
            leaves[next] = leaves[x] + leaves[y];
            link[x] = link[y] = up[0][x] = up[0][y] = next++; // @merge
        }
        for (int k = 1; k < LOG; k++)
            for (int v = 1; v < 2 * n; v++) up[k][v] = up[k - 1][up[k - 1][v]];
    }
    // How many nodes can u reach with edges of weight at most w?
    int reach(int u, int w) const {
        for (int k = LOG - 1; k >= 0; k--)
            if (weight[up[k][u]] <= w) u = up[k][u]; // weights never decrease on the way up // @climb
        return leaves[u]; // @count
    }
};
