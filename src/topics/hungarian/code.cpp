#include <bits/stdc++.h>
using namespace std;

// Assignment problem: every row gets its own column at the lowest total cost. O(n^2 m), needs n <= m.
// job[i] = column of row i. Rows and columns are 0-indexed outside, 1-indexed inside.
long long hungarian(const vector<vector<long long>> &cost, vector<int> &job) {
    int n = cost.size(), m = n ? cost[0].size() : 0;
    vector<long long> u(n + 1), v(m + 1); // cost[i][j] - u[i] - v[j] never becomes negative
    vector<int> owner(m + 1), way(m + 1); // owner[j] = row that holds column j, 0 = free
    for (int i = 1; i <= n; i++) {
        vector<long long> slack(m + 1, LLONG_MAX); // smallest left-over price of each column so far
        vector<char> used(m + 1);
        owner[0] = i; // row i starts at an imaginary column 0 // @row
        int j0 = 0;
        do {
            used[j0] = 1;
            int row = owner[j0], j1 = 0;
            long long delta = LLONG_MAX;
            for (int j = 1; j <= m; j++) {
                if (used[j]) continue;
                long long left = cost[row - 1][j - 1] - u[row] - v[j];
                if (left < slack[j]) slack[j] = left, way[j] = j0;
                if (slack[j] < delta) delta = slack[j], j1 = j; // @delta
            }
            for (int j = 0; j <= m; j++) { // shift prices until one more column costs nothing
                if (used[j]) u[owner[j]] += delta, v[j] -= delta;
                else if (slack[j] != LLONG_MAX) slack[j] -= delta;
            }
            j0 = j1; // @reach
        } while (owner[j0]);
        for (; j0; j0 = way[j0]) owner[j0] = owner[way[j0]]; // everyone on the way moves over // @flip
    }
    job.assign(n, -1);
    long long total = 0;
    for (int j = 1; j <= m; j++)
        if (owner[j]) job[owner[j] - 1] = j - 1, total += cost[owner[j] - 1][j - 1];
    return total; // @end
}
