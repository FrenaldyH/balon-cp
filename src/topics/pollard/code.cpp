#include <bits/stdc++.h>
using namespace std;
using ull = unsigned long long;

ull mul(ull a, ull b, ull n) { return (unsigned __int128)a * b % n; }
ull power(ull a, ull e, ull n) {
    ull r = 1;
    for (a %= n; e; e /= 2, a = mul(a, a, n))
        if (e & 1) r = mul(r, a, n);
    return r;
}

// Miller-Rabin. These twelve bases make it exact for every n below 2^64.
bool isPrime(ull n) {
    if (n < 2) return false;
    const ull bases[] = {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37};
    for (ull p : bases)
        if (n % p == 0) return n == p;
    int twos = __builtin_ctzll(n - 1); // n - 1 = d * 2^twos // @twos
    ull d = (n - 1) >> twos;
    for (ull a : bases) {
        ull x = power(a, d, n); // @first
        bool ok = x == 1 || x == n - 1;
        for (int i = 1; i < twos && !ok; i++) {
            x = mul(x, x, n); // @square
            ok = x == n - 1;
        }
        if (!ok) return false; // @composite
    }
    return true; // @prime
}

// Pollard rho: a divisor of a composite n, other than 1 and n. Expected O(n^(1/4)) steps.
ull divisor(ull n) {
    if (n % 2 == 0) return 2; // the loop below never ends for n = 4 // @even
    for (ull c = 1;; c++) { // @rho
        ull x = 2, y = 2, d = 1;
        auto next = [&](ull v) { return (mul(v, v, n) + c) % n; };
        while (d == 1) {
            x = next(x), y = next(next(y)); // one step, two steps // @walk
            d = gcd(x > y ? x - y : y - x, n); // @gcd
        }
        if (d != n) return d; // otherwise all primes met at once: try another c // @found
    }
}

void factor(ull n, vector<ull>& primes) {
    if (n == 1) return;
    if (isPrime(n)) return primes.push_back(n);
    ull d = divisor(n);
    factor(d, primes), factor(n / d, primes); // @both
}
