#include <bits/stdc++.h>
using namespace std;

// Prime factors of n with their exponents, smallest first. O(sqrt n).
vector<pair<long long, int>> factorize(long long n) {
    vector<pair<long long, int>> f; // @init
    for (long long p = 2; p * p <= n; p++) { // @try
        if (n % p) continue;
        f.push_back({p, 0});
        while (n % p == 0) n /= p, f.back().second++; // take out every p // @divide
    }
    if (n > 1) f.push_back({n, 1}); // no divisor up to its root: prime // @rest
    return f; // @end
}

// Number of divisors: every exponent can be chosen from 0 to e.
long long divisors(long long n) {
    long long count = 1;
    for (auto [p, e] : factorize(n)) count *= e + 1; // @count
    return count;
}

// spf[x] = smallest prime factor of x. Then x is factorized in O(log x) by dividing again and again.
vector<int> smallestFactor(int n) {
    vector<int> spf(n + 1);
    iota(spf.begin(), spf.end(), 0);
    for (int p = 2; (long long)p * p <= n; p++) {
        if (spf[p] != p) continue;
        for (int m = p * p; m <= n; m += p)
            if (spf[m] == m) spf[m] = p;
    }
    return spf;
}
