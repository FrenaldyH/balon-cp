#include <bits/stdc++.h>
using namespace std;

// Splits a tree at its centroid, then does the same with every piece. O(n log n).
struct CentroidTree {
    vector<vector<int>> adj; // nodes 1..n
    vector<int> size, up, level; // up: parent in the centroid tree, 0 for the first centroid
    vector<char> gone;
    CentroidTree(const vector<vector<int>> &adj_) : adj(adj_), size(adj.size()), up(adj.size()), level(adj.size()), gone(adj.size()) {
        split(1, 0);
    }

private:
    int measure(int v, int from) {
        size[v] = 1;
        for (int w : adj[v]) if (w != from && !gone[w]) size[v] += measure(w, v);
        return size[v];
    }
    // Walks towards the heavy side until no piece has more than half of the nodes.
    int find(int v, int from, int total) {
        for (int w : adj[v])
            if (w != from && !gone[w] && 2 * size[w] > total) return find(w, v, total); // @walk
        return v;
    }
    void split(int start, int above) {
        int total = measure(start, 0); // @size
        int c = find(start, 0, total);
        up[c] = above, level[c] = level[above] + 1;
        gone[c] = true; // @remove
        // Count the paths through c here. Every path of the tree is seen at exactly one centroid.
        for (int w : adj[c]) if (!gone[w]) split(w, c); // @split
    }
};
