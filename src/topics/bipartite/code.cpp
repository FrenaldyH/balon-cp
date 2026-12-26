#include <bits/stdc++.h>
using namespace std;

// Tries to give every node colour 0 or 1 so that each edge joins two different colours. O(n + m).
struct TwoColors {
    const vector<vector<int>> &adj;
    vector<int> color; // -1 = not painted yet

    explicit TwoColors(const vector<vector<int>> &graph) : adj(graph), color(graph.size(), -1) {}

    // Paints u and everything reachable from it. False if two neighbours clash.
    bool paint(int u, int c) {
        color[u] = c; // @paint
        for (int v : adj[u]) {
            if (color[v] == -1) {
                if (!paint(v, 1 - c)) return false;
            } else if (color[v] == c) { // @check
                return false; // @clash
            }
        }
        return true;
    }

    bool solve() {
        for (int s = 1; s < (int)adj.size(); s++)
            if (color[s] == -1 && !paint(s, 0)) return false; // @start
        return true; // @end
    }
};
