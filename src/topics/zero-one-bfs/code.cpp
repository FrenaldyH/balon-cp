#include <bits/stdc++.h>
using namespace std;

// Fewest walls '#' to break on the way from the top left to the bottom right. O(n * m).
int fewestWalls(const vector<string> &g) {
    int n = g.size(), m = g[0].size();
    vector<vector<int>> dist(n, vector<int>(m, INT_MAX));
    deque<pair<int, int>> dq{{0, 0}}; // distances never decrease from front to back
    dist[0][0] = g[0][0] == '#'; // @start
    while (!dq.empty()) {
        auto [i, j] = dq.front();
        dq.pop_front(); // @take
        for (auto [r, c] : {pair{i, j + 1}, {i + 1, j}, {i, j - 1}, {i - 1, j}}) {
            if (r < 0 || c < 0 || r >= n || c >= m) continue;
            int w = g[r][c] == '#';
            if (dist[i][j] + w >= dist[r][c]) continue;
            dist[r][c] = dist[i][j] + w;
            if (w) dq.push_back({r, c}); // one more, so behind all equal ones // @back
            else dq.push_front({r, c}); // same distance, so it may go first // @front
        }
    }
    return dist[n - 1][m - 1]; // @end
}
