#include <bits/stdc++.h>
using namespace std;

// Puts a tree in a row, so that every subtree becomes the block [in, out). O(n).
struct EulerTour {
    vector<vector<int>> adj;
    vector<long long> w; // value of each node
    vector<int> in, out;
    vector<long long> pre{0}; // prefix sums over the row

    void visit(int u, int parent) {
        in[u] = pre.size() - 1; // place of u in the row // @enter
        pre.push_back(pre.back() + w[u]);
        for (int v : adj[u])
            if (v != parent) visit(v, u);
        out[u] = pre.size() - 1; // everything since in[u] is below u // @leave
    }
    void build() {
        in.assign(adj.size(), 0), out = in;
        visit(0, -1); // @start
    }
    // Sum of all values in the subtree of v, O(1).
    long long sum(int v) { return pre[out[v]] - pre[in[v]]; } // @block
};
