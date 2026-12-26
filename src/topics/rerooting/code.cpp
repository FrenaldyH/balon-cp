#include <bits/stdc++.h>
using namespace std;

// For every node, the sum of its distances to all others. O(n).
struct AllRoots {
    vector<vector<int>> adj;
    vector<long long> size, sum;

    // Sizes of all subtrees, and distances counted inside each subtree.
    void gather(int u, int parent) {
        size[u] = 1;
        for (int v : adj[u]) {
            if (v == parent) continue;
            gather(v, u);
            size[u] += size[v];
            sum[u] += sum[v] + size[v]; // every node below v is one step farther // @gather
        }
    }

    // Moves the root over the edge from u to its child v.
    void shift(int u, int parent) {
        for (int v : adj[u]) {
            if (v == parent) continue;
            long long n = adj.size();
            sum[v] = sum[u] - size[v] + (n - size[v]); // @shift
            shift(v, u);
        }
    }

    vector<long long> solve() {
        size.assign(adj.size(), 0), sum = size; // @start
        gather(0, -1); // now only sum[0] is the real answer // @root
        shift(0, -1);
        return sum; // @end
    }
};
