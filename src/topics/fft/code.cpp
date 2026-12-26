#include <bits/stdc++.h>
using namespace std;

const long long MOD = 998244353, ROOT = 3; // MOD - 1 = 119 * 2^23, so sizes up to 2^23 work

long long power(long long b, long long e) {
    long long r = 1;
    for (b %= MOD; e; e /= 2, b = b * b % MOD)
        if (e & 1) r = r * b % MOD;
    return r;
}

// Number theoretic transform: FFT with integers. The size must be a power of two. O(n log n)
void ntt(vector<long long>& a, bool inverse) {
    int n = a.size();
    for (int i = 1, j = 0; i < n; i++) { // even positions first, at every level // @order
        int bit = n / 2;
        for (; j & bit; bit /= 2) j ^= bit;
        j ^= bit;
        if (i < j) swap(a[i], a[j]);
    }
    for (int len = 2; len <= n; len *= 2) {
        long long w = power(ROOT, (MOD - 1) / len); // its powers repeat after len steps
        if (inverse) w = power(w, MOD - 2);
        for (int i = 0; i < n; i += len) {
            long long z = 1;
            for (int j = i; j < i + len / 2; j++) {
                long long u = a[j], v = a[j + len / 2] * z % MOD; // @butterfly
                a[j] = (u + v) % MOD, a[j + len / 2] = (u - v + MOD) % MOD;
                z = z * w % MOD;
            }
        }
    }
    if (!inverse) return;
    long long share = power(n, MOD - 2);
    for (long long& x : a) x = x * share % MOD; // @divide
}

// Coefficients of the product: c[k] is the sum of a[i] * b[k - i], modulo MOD.
vector<long long> multiply(vector<long long> a, vector<long long> b) {
    if (a.empty() || b.empty()) return {};
    int need = a.size() + b.size() - 1, n = 1;
    while (n < need) n *= 2;
    a.resize(n), b.resize(n); // @pad
    ntt(a, false), ntt(b, false); // @both
    for (int i = 0; i < n; i++) a[i] = a[i] * b[i] % MOD; // @pointwise
    ntt(a, true); // @back
    a.resize(need); // @end
    return a;
}
