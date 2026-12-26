#include <bits/stdc++.h>
using namespace std;

// Fewest moves from 'S' to every cell of a grid, -1 if unreachable. '#' is a wall. O(rows * cols).
vector<vector<int>> gridBfs(const vector<string> &g) {
    int n = g.size(), m = g[0].size();
    vector<vector<int>> dist(n, vector<int>(m, -1));
    queue<pair<int, int>> q;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++)
            if (g[i][j] == 'S') dist[i][j] = 0, q.push({i, j}); // @start
    int di[] = {-1, 0, 1, 0}, dj[] = {0, 1, 0, -1};
    while (!q.empty()) {
        auto [i, j] = q.front(); // @pop
        q.pop();
        for (int k = 0; k < 4; k++) {
            int x = i + di[k], y = j + dj[k];
            if (x < 0 || y < 0 || x >= n || y >= m) continue;
            if (g[x][y] == '#' || dist[x][y] != -1) continue;
            dist[x][y] = dist[i][j] + 1; // @push
            q.push({x, y});
        }
    }
    return dist; // @end
}
