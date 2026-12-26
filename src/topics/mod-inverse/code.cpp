#include <bits/stdc++.h>
using namespace std;

// Inverses of 1..n modulo a prime p > n. O(n).
vector<long long> inverses(int n, long long p) {
    vector<long long> inv(n + 1, 1); // inv[1] = 1 // @one
    for (int i = 2; i <= n; i++)
        inv[i] = (p - p / i) * inv[p % i] % p; // p % i is smaller, so already known // @fill
    return inv; // @end
}

// Inverse of a single number modulo any m, -1 if a and m share a divisor. O(log m).
long long inverse(long long a, long long m) {
    long long x = 1, y = 0, r = a % m, s = m; // always a*x = r and a*y = s (mod m)
    while (s) {
        long long q = r / s;
        r -= q * s, swap(r, s);
        x -= q * y, swap(x, y);
    }
    return r == 1 ? (x % m + m) % m : -1;
}
