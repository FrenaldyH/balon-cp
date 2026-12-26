#include <bits/stdc++.h>
using namespace std;

long long power(long long a, long long b, long long m) {
    long long r = 1;
    for (a %= m; b; b >>= 1, a = a * a % m)
        if (b & 1) r = r * a % m;
    return r;
}

// Choosing k out of n, modulo a prime p > n. Preparation O(n), then O(1).
struct Binomial {
    long long p;
    vector<long long> f, g; // f[i] = i!, g[i] = 1 / i!
    Binomial(int n, long long mod) : p(mod), f(n + 1, 1), g(n + 1, 1) { // @init
        for (int i = 1; i <= n; i++) f[i] = f[i - 1] * i % p; // @fact
        g[n] = power(f[n], p - 2, p); // the only slow division // @inverse
        for (int i = n; i > 0; i--) g[i - 1] = g[i] * i % p; // 1/(i-1)! = i / i! // @back
    }
    long long choose(int n, int k) { // @ask
        if (k < 0 || k > n) return 0;
        return f[n] * g[k] % p * g[n - k] % p; // @choose
    }
};
