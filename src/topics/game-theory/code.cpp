#include <bits/stdc++.h>
using namespace std;

// Grundy number of every pile size up to n, when a move takes one of `moves` stones away. O(n * moves).
// It is the smallest number that no single move leads to. 0 = whoever has to move loses.
vector<int> grundy(int n, const vector<int> &moves) {
    vector<int> g(n + 1);
    for (int x = 0; x <= n; x++) {
        set<int> seen;
        for (int m : moves) if (m <= x) seen.insert(g[x - m]); // @seen
        while (seen.count(g[x])) g[x]++; // @mex
    }
    return g;
}

// Several piles, one move in one pile per turn, and whoever cannot move loses.
bool firstWins(const vector<int> &piles, const vector<int> &moves) {
    vector<int> g = grundy(*max_element(piles.begin(), piles.end()), moves);
    int all = 0;
    for (int p : piles) all ^= g[p]; // @xor
    return all != 0; // @end
}
