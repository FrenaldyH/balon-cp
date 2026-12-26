#include <bits/stdc++.h>
using namespace std;

const int DI[] = {-1, 0, 1, 0}, DJ[] = {0, 1, 0, -1};

// Fills the room that contains (i, j) and returns its size. Filled cells become walls.
int flood(vector<string> &g, int i, int j) {
    if (i < 0 || j < 0 || i >= (int)g.size() || j >= (int)g[0].size()) return 0;
    if (g[i][j] != '.') return 0;
    g[i][j] = '#'; // @fill
    int size = 1;
    for (int k = 0; k < 4; k++) size += flood(g, i + DI[k], j + DJ[k]);
    return size;
}

// Sizes of all rooms: '.' cells that touch by a side. '#' is a wall. O(rows * cols).
vector<int> rooms(vector<string> g) {
    vector<int> sizes;
    for (int i = 0; i < (int)g.size(); i++)
        for (int j = 0; j < (int)g[0].size(); j++)
            if (g[i][j] == '.') // @found
                sizes.push_back(flood(g, i, j));
    return sizes; // @end
}
