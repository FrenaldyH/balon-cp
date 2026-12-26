#include <bits/stdc++.h>
using namespace std;

// Largest matching between two groups (Kuhn's algorithm). 0-indexed. O(V E).
// can[u] = partners that u of the first group accepts. owner[v] = who holds v at the end, or -1.
int matching(const vector<vector<int>> &can, int right, vector<int> &owner) {
    int left = can.size(), pairs = 0;
    owner.assign(right, -1);
    vector<int> asked(right, -1); // asked[v] = the last round in which v was tried
    function<bool(int, int)> place = [&](int u, int round) {
        for (int v : can[u]) { // @try
            if (asked[v] == round) continue;
            asked[v] = round;
            if (owner[v] < 0 || place(owner[v], round)) { // free, or its owner can move // @move
                owner[v] = u;
                return true;
            }
        }
        return false; // @fail
    };
    for (int u = 0; u < left; u++) pairs += place(u, u); // @gain
    return pairs; // @end
}
