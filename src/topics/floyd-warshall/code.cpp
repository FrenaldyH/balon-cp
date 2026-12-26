#include <bits/stdc++.h>
using namespace std;

const long long INF = 1e18;

// d[i][j] = weight of the edge i -> j, INF without an edge, 0 on the diagonal. // @start
// Afterwards d[i][j] is the shortest distance. O(n^3).
void floydWarshall(vector<vector<long long>> &d) {
    int n = d.size();
    for (int k = 0; k < n; k++) // from now on, paths may pass through k // @middle
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                if (d[i][k] < INF && d[k][j] < INF)
                    d[i][j] = min(d[i][j], d[i][k] + d[k][j]); // @relax
} // @end
