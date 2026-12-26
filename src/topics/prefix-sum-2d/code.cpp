#include <bits/stdc++.h>
using namespace std;

// Sum of any rectangle in O(1), after O(rows * cols) preparation.
struct PrefixSum2D {
    vector<vector<long long>> p; // p[i][j] = sum of the first i rows and first j columns

    explicit PrefixSum2D(const vector<vector<int>> &a)
        : p(a.size() + 1, vector<long long>(a[0].size() + 1)) { // @zero
        for (size_t i = 0; i < a.size(); i++)
            for (size_t j = 0; j < a[0].size(); j++)
                p[i + 1][j + 1] = a[i][j] + p[i][j + 1] + p[i + 1][j] - p[i][j]; // @build
    }

    // Sum of rows r1..r2 and columns c1..c2, all included.
    long long sum(int r1, int c1, int r2, int c2) const {
        long long s = p[r2 + 1][c2 + 1]; // @whole
        s -= p[r1][c2 + 1]; // @top
        s -= p[r2 + 1][c1]; // @left
        s += p[r1][c1]; // @corner
        return s; // @end
    }
};
