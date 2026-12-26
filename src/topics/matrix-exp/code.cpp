#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1e9 + 7;
using Matrix = vector<vector<long long>>;

// Row of a times column of b. O(k^3) for k x k matrices.
Matrix multiply(const Matrix &a, const Matrix &b) {
    int k = a.size();
    Matrix c(k, vector<long long>(k));
    for (int i = 0; i < k; i++)
        for (int j = 0; j < k; j++)
            for (int x = 0; x < k; x++) c[i][j] = (c[i][j] + a[i][x] * b[x][j]) % MOD;
    return c;
}
// m to the power e. O(k^3 log e).
Matrix power(Matrix m, long long e) {
    int k = m.size();
    Matrix r(k, vector<long long>(k));
    for (int i = 0; i < k; i++) r[i][i] = 1; // m^0: changes nothing // @start
    for (; e; e >>= 1) {
        if (e & 1) r = multiply(r, m); // @take
        m = multiply(m, m); // @square
    }
    return r; // @end
}
// F(0) = 0, F(1) = 1. One step turns (F(k+1), F(k)) into (F(k+1) + F(k), F(k+1)).
long long fibonacci(long long n) { return power({{1, 1}, {1, 0}}, n)[0][1]; }
