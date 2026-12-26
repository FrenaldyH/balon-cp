#include <bits/stdc++.h>
using namespace std;

// Every node u has exactly one outgoing edge, to go[u]. Finds the nodes that lie on a cycle. O(n).
vector<bool> onCycle(const vector<int> &go) {
    int n = go.size();
    vector<int> walk(n, -1); // the walk that first reached each node
    vector<bool> cycle(n);
    for (int s = 0; s < n; s++) {
        int u = s;
        while (walk[u] == -1) {
            walk[u] = s; // @walk
            u = go[u];
        }
        if (walk[u] != s) continue; // @old
        for (int v = u; !cycle[v]; v = go[v]) cycle[v] = true; // @cycle
    }
    return cycle; // @end
}
