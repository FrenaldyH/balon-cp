#include <bits/stdc++.h>
using namespace std;

// 2-SAT: every clause says "x is a, or y is b". O(variables + clauses).
// Node 2x stands for "x is true", node 2x + 1 for "x is false".
struct TwoSat {
    vector<vector<int>> g, rev;
    TwoSat(int n) : g(2 * n), rev(2 * n) {}
    void imply(int a, int b) { g[a].push_back(b), rev[b].push_back(a); }
    // Adds the clause (x == a) or (y == b).
    void either(int x, bool a, int y, bool b) {
        int p = 2 * x + !a, q = 2 * y + !b; // node ^ 1 is the opposite statement
        imply(p ^ 1, q); // the first one fails, so the second must hold // @clause
        imply(q ^ 1, p);
    }
    // Returns one value per variable, or {} when no choice works.
    vector<bool> solve() {
        int m = g.size(), count = 0;
        vector<int> order, comp(m, -1);
        vector<char> seen(m);
        function<void(int)> first = [&](int u) {
            seen[u] = 1;
            for (int v : g[u]) if (!seen[v]) first(v);
            order.push_back(u);
        };
        function<void(int)> second = [&](int u) {
            comp[u] = count;
            for (int v : rev[u]) if (comp[v] < 0) second(v);
        };
        for (int u = 0; u < m; u++) if (!seen[u]) first(u);
        for (int i = m - 1; i >= 0; i--)
            if (comp[order[i]] < 0) second(order[i]), count++; // @scc
        vector<bool> value(m / 2);
        for (int x = 0; x < m / 2; x++) {
            if (comp[2 * x] == comp[2 * x + 1]) return {}; // x forces its own opposite, both ways // @clash
            value[x] = comp[2 * x] > comp[2 * x + 1]; // the later statement cannot lead to the other // @assign
        }
        return value; // @end
    }
};
