#include <bits/stdc++.h>
using namespace std;

// Change one node, or sum the path between two nodes. Path: O(log^2 n), change: O(log n).
// Nodes 1..n, parent[1] = 0, and parent[v] < v for the others.
struct HLD {
    int n;
    vector<int> parent, depth, heavy, head, pos; // head: top of the chain, pos: place in the array
    vector<long long> t; // segment tree over pos
    HLD(const vector<int> &parent_) : n(parent_.size() - 1), parent(parent_), depth(n + 1), heavy(n + 1), head(n + 1), pos(n + 1), t(2 * n) {
        vector<int> size(n + 1, 1); // @size
        for (int v = n; v > 1; v--) {
            int p = parent[v];
            size[p] += size[v];
            if (!heavy[p] || size[v] >= size[heavy[p]]) heavy[p] = v; // the child with the largest subtree // @heavy
        }
        int next = 0;
        for (int v = 1; v <= n; v++) {
            depth[v] = depth[parent[v]] + 1;
            if (v == heavy[parent[v]]) continue; // already in the chain of its parent
            for (int u = v; u; u = heavy[u]) head[u] = v, pos[u] = next++; // @chain
        }
    }
    void update(int v, long long x) {
        int i = pos[v] + n;
        for (t[i] = x, i /= 2; i; i /= 2) t[i] = t[2 * i] + t[2 * i + 1];
    }
    long long range(int l, int r) const { // l and r are included
        long long s = 0;
        for (l += n, r += n + 1; l < r; l /= 2, r /= 2) {
            if (l & 1) s += t[l++];
            if (r & 1) s += t[--r];
        }
        return s;
    }
    long long path(int u, int v) const {
        long long s = 0;
        while (head[u] != head[v]) {
            if (depth[head[u]] < depth[head[v]]) swap(u, v); // move the one whose chain starts deeper // @choose
            s += range(pos[head[u]], pos[u]); // @climb
            u = parent[head[u]];
        }
        if (depth[u] > depth[v]) swap(u, v);
        return s + range(pos[u], pos[v]); // @last
    }
};
