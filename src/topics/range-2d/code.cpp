#include <bits/stdc++.h>
using namespace std;

// Add to one cell, sum over a rectangle. Rows and columns start at 1. O(log n * log m) each.
struct Fenwick2D {
    int n, m;
    vector<vector<long long>> t; // @start
    Fenwick2D(int rows, int cols) : n(rows), m(cols), t(n + 1, vector<long long>(m + 1)) {}

    void add(int r, int c, long long x) {
        for (int i = r; i <= n; i += i & -i)
            for (int j = c; j <= m; j += j & -j) t[i][j] += x; // @add
    }
    // Sum of rows 1..r and columns 1..c.
    long long prefix(int r, int c) const {
        long long s = 0;
        for (int i = r; i > 0; i -= i & -i)
            for (int j = c; j > 0; j -= j & -j) s += t[i][j]; // @prefix
        return s;
    }
    long long sum(int r1, int c1, int r2, int c2) const {
        return prefix(r2, c2) - prefix(r1 - 1, c2) - prefix(r2, c1 - 1) + prefix(r1 - 1, c1 - 1); // @corners
    }
};
