#include <bits/stdc++.h>
using namespace std;

long long power(long long a, long long b, long long m) {
    long long r = 1;
    for (a %= m; b; b >>= 1, a = a * a % m)
        if (b & 1) r = r * a % m;
    return r;
}

// Solves n equations modulo a prime p. Row i holds n coefficients and the right side, all in 0..p-1.
// Empty if there is no single solution. O(n^3).
vector<long long> solve(vector<vector<long long>> a, long long p) {
    int n = a.size(); // @start
    for (int c = 0; c < n; c++) {
        int r = c;
        while (r < n && a[r][c] == 0) r++; // a row that contains x_c // @find
        if (r == n) return {}; // @none
        swap(a[r], a[c]); // @swap
        long long inv = power(a[c][c], p - 2, p);
        for (auto &x : a[c]) x = x * inv % p; // now x_c has coefficient 1 // @scale
        for (int i = 0; i < n; i++) {
            long long k = a[i][c];
            if (i == c || k == 0) continue;
            for (int j = c; j <= n; j++) a[i][j] = (a[i][j] + (p - k) * a[c][j]) % p; // @clear
        }
    }
    vector<long long> x;
    for (auto &row : a) x.push_back(row[n]); // @end
    return x;
}
