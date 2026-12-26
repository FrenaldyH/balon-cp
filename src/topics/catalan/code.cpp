#include <bits/stdc++.h>
using namespace std;

const long long MOD = 1e9 + 7;

long long power(long long a, long long e) {
    long long r = 1;
    for (a %= MOD; e; e /= 2, a = a * a % MOD) if (e & 1) r = r * a % MOD;
    return r;
}
// n choose k. For many questions, prepare the factorials once instead. O(k).
long long choose(long long n, long long k) {
    if (k < 0 || k > n) return 0;
    long long up = 1, down = 1;
    for (int i = 1; i <= k; i++) up = up * ((n - k + i) % MOD) % MOD, down = down * i % MOD;
    return up * power(down, MOD - 2) % MOD;
}

// Stars and bars: ways to share n equal candies among k >= 1 children, zero allowed.
// Of the n + k - 1 symbols, choose which k - 1 are bars.
long long share(long long n, long long k) { return choose(n + k - 1, k - 1); }

// Correct rows of n pairs of brackets: 1, 1, 2, 5, 14, 42, ...
long long catalan(long long n) {
    long long all = choose(2 * n, n); // @all
    long long bad = choose(2 * n, n + 1); // see reflect // @bad
    return (all - bad + MOD) % MOD; // @end
}

// Why `bad` is right: flip everything after the first dip below zero. Every bad row turns into
// a different row with n - 1 '(' and n + 1 ')', and every such row is reached.
string reflect(string s) {
    int height = 0;
    size_t i = 0;
    while (i < s.size() && height >= 0) height += s[i++] == '(' ? 1 : -1; // @walk
    for (; i < s.size(); i++) s[i] = s[i] == '(' ? ')' : '('; // @flip
    return s;
}
